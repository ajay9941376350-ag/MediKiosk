package com.medikiosk.app.data.repository

import android.util.Base64
import com.medikiosk.app.data.local.SecureSessionManager
import com.medikiosk.app.data.model.*
import com.medikiosk.app.data.remote.MediKioskApiService
import io.github.jan.supabase.SupabaseClient
import io.github.jan.supabase.auth.auth
import io.github.jan.supabase.auth.providers.builtin.Email
import io.github.jan.supabase.postgrest.postgrest
import io.github.jan.supabase.storage.storage
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

class MediKioskRepository(
    private val api: MediKioskApiService,
    private val supabase: SupabaseClient?,
    private val sessionManager: SecureSessionManager
) {
    val isSupabaseConfigured: Boolean
        get() = supabase != null

    suspend fun signInWithEmail(email: String, password: String): Result<AuthSessionState> =
        withContext(Dispatchers.IO) {
            try {
                val client = supabase ?: return@withContext Result.failure(
                    IllegalStateException("Supabase URL and Anon Key are not configured in BuildConfig.")
                )
                client.auth.signInWith(Email) {
                    this.email = email.trim()
                    this.password = password
                }
                val session = client.auth.currentSessionOrNull()
                    ?: return@withContext Result.failure(IllegalStateException("Unable to retrieve auth session."))
                val user = session.user
                    ?: return@withContext Result.failure(IllegalStateException("User metadata missing."))

                val profile = runCatching {
                    client.postgrest["profiles"]
                        .select { filter { eq("user_id", user.id) } }
                        .decodeSingleOrNull<UserProfile>()
                }.getOrNull()

                val state = AuthSessionState(
                    accessToken = session.accessToken,
                    userId = user.id,
                    email = user.email,
                    role = profile?.role ?: "patient",
                    fullName = profile?.fullName ?: email.substringBefore("@")
                )
                sessionManager.saveSession(state)
                Result.success(state)
            } catch (e: Exception) {
                Result.failure(e)
            }
        }

    suspend fun signUpPatient(
        email: String,
        password: String,
        fullName: String,
        phone: String,
        language: String
    ): Result<AuthSessionState> = withContext(Dispatchers.IO) {
        try {
            val client = supabase ?: return@withContext Result.failure(
                IllegalStateException("Supabase URL and Anon Key are not configured in BuildConfig.")
            )
            client.auth.signUpWith(Email) {
                this.email = email.trim()
                this.password = password
                data = buildJsonObject {
                    put("full_name", fullName)
                    put("role", "patient")
                }
            }
            val session = client.auth.currentSessionOrNull()
                ?: return@withContext Result.failure(
                    IllegalStateException("Check your email to confirm registration, then sign in.")
                )
            val user = session.user
                ?: return@withContext Result.failure(IllegalStateException("User created; please sign in."))

            runCatching {
                client.postgrest["profiles"].insert(
                    mapOf(
                        "user_id" to user.id,
                        "full_name" to fullName,
                        "role" to "patient",
                        "phone" to phone,
                        "language" to language
                    )
                )
            }

            val state = AuthSessionState(
                accessToken = session.accessToken,
                userId = user.id,
                email = user.email,
                role = "patient",
                fullName = fullName
            )
            sessionManager.saveSession(state)
            Result.success(state)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun signOut() = withContext(Dispatchers.IO) {
        runCatching { supabase?.auth?.signOut() }
        sessionManager.clearSession()
    }

    suspend fun getBackendHealth(): Result<HealthResponse> = withContext(Dispatchers.IO) {
        runCatching { api.getHealth() }
    }

    suspend fun fetchPatients(
        department: String? = null,
        status: String? = null,
        search: String? = null
    ): Result<List<PatientRecord>> = withContext(Dispatchers.IO) {
        runCatching {
            api.getPatients(
                department = department?.takeIf { it != "All" },
                status = status?.takeIf { it != "All" },
                search = search?.takeIf { it.isNotBlank() }
            )
        }
    }

    suspend fun fetchPatientById(id: String): Result<PatientRecord> = withContext(Dispatchers.IO) {
        runCatching { api.getPatientById(id) }
    }

    suspend fun submitPatientIntake(record: PatientRecord): Result<PatientRecord> =
        withContext(Dispatchers.IO) {
            runCatching {
                if (record.id.isBlank()) {
                    val created = api.registerPatient(record)
                    api.updatePatientIntake(created.id, record.copy(id = created.id, patientCode = created.patientCode, tokenNumber = created.tokenNumber))
                } else {
                    api.updatePatientIntake(record.id, record)
                }
            }
        }

    suspend fun requestFollowup(request: AiFollowupRequest): Result<AiFollowupResponse> =
        withContext(Dispatchers.IO) {
            runCatching { api.requestAiFollowup(request) }
        }

    suspend fun checkRedFlags(request: RedFlagCheckRequest): Result<RedFlagCheckResponse> =
        withContext(Dispatchers.IO) {
            runCatching { api.checkRedFlags(request) }
        }

    suspend fun extractAndSaveDocument(
        patientId: String,
        documentType: String,
        fileName: String,
        fileBytes: ByteArray?
    ): Result<MedicalDocument> = withContext(Dispatchers.IO) {
        runCatching {
            val base64 = fileBytes?.let { Base64.encodeToString(it, Base64.NO_WRAP) }
            val extraction = runCatching {
                api.extractDocument(
                    ExtractDocumentRequest(
                        documentType = documentType,
                        fileName = fileName,
                        imageBase64 = base64
                    )
                )
            }.getOrElse {
                ExtractDocumentResponse(
                    hospitalOrClinic = "Manual Clinical Upload",
                    summaryNotes = "OCR unavailable; uploaded for direct physician review.",
                    ocrUnavailable = true
                )
            }

            // Upload binary file to private Supabase Storage bucket if configured
            if (supabase != null && fileBytes != null && patientId.isNotBlank()) {
                val userId = sessionManager.session.value.userId ?: patientId
                val storagePath = "$userId/$fileName"
                runCatching {
                    supabase.storage.from("medical-documents").upload(storagePath, fileBytes) {
                        upsert = true
                    }
                }
            }

            val doc = MedicalDocument(
                patientId = patientId,
                documentType = documentType,
                fileName = fileName,
                documentDate = extraction.documentDate,
                hospitalOrClinic = extraction.hospitalOrClinic,
                doctorName = extraction.doctorName,
                extractedText = extraction.summaryNotes,
                extractedDiagnoses = extraction.extractedDiagnoses,
                extractedMedications = extraction.extractedMedications,
                extractedInvestigations = extraction.extractedInvestigations,
                extractedProcedures = extraction.extractedProcedures,
                confidenceScore = extraction.confidenceScore,
                processingState = if (extraction.ocrUnavailable) "OCR Unavailable — Saved for Review" else "Completed"
            )

            if (patientId.isNotBlank()) {
                api.saveDocument(patientId, doc)
            } else {
                doc
            }
        }
    }

    suspend fun generateSummary(patient: PatientRecord): Result<String> = withContext(Dispatchers.IO) {
        runCatching { api.generateSummary(patient).summary }
    }

    suspend fun addDoctorNote(patientId: String, request: DoctorNoteRequest): Result<DoctorNote> =
        withContext(Dispatchers.IO) {
            runCatching { api.addDoctorNote(patientId, request) }
        }

    suspend fun confirmPatientHistory(patientId: String): Result<Boolean> =
        withContext(Dispatchers.IO) {
            runCatching { api.confirmHistory(patientId).success }
        }

    suspend fun completeConsultation(patientId: String): Result<Boolean> =
        withContext(Dispatchers.IO) {
            runCatching { api.completeConsultation(patientId).success }
        }

    suspend fun acknowledgeAlert(patientId: String, alertId: String): Result<Boolean> =
        withContext(Dispatchers.IO) {
            runCatching { api.acknowledgeAlert(patientId, alertId)["success"] ?: true }
        }

    suspend fun fetchAdminStats(): Result<AdminStats> = withContext(Dispatchers.IO) {
        runCatching { api.getAdminStats() }
    }

    suspend fun fetchUsers(): Result<List<UserProfile>> = withContext(Dispatchers.IO) {
        runCatching { api.getUsers() }
    }

    suspend fun updateUserRole(userId: String, role: String?, isActive: Boolean?): Result<UserProfile> =
        withContext(Dispatchers.IO) {
            runCatching { api.updateUserRole(userId, RoleUpdateRequest(role = role, isActive = isActive)) }
        }

    suspend fun fetchAuditLogs(): Result<List<AuditLogEntry>> = withContext(Dispatchers.IO) {
        runCatching { api.getAuditLogs() }
    }
}
