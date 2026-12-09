package com.medikiosk.app.data.model

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class PatientDemographics(
    val name: String = "",
    val age: Int = 30,
    val dob: String = "1995-01-01",
    val gender: String = "Other",
    val phone: String = "",
    val address: String = "",
    val abhaDemoId: String = "",
    val patientId: String = "",
    val patientCode: String = "",
    val isExistingPatient: Boolean = false,
    val department: String = "General Medicine"
)

@Serializable
data class ChiefComplaintData(
    val primaryComplaint: String = "",
    val duration: String = "1 day",
    val severity: Int = 5,
    val onset: String = "Gradual",
    val location: String = "",
    val painCharacter: String = "",
    val radiation: String = "",
    val aggravatingFactors: String = "",
    val relievingFactors: String = "",
    val associatedSymptoms: List<String> = emptyList(),
    val previousEpisodes: Boolean = false
)

@Serializable
data class MedicalConditionItem(
    val condition: String = "",
    val durationYears: Int = 1,
    val status: String = "Ongoing"
)

@Serializable
data class SurgicalHistoryItem(
    val procedure: String = "",
    val year: String = "",
    val hospital: String = ""
)

@Serializable
data class MedicationItem(
    val medicineName: String = "",
    val dosage: String = "",
    val frequency: String = "",
    val duration: String = ""
)

@Serializable
data class AllergyItem(
    val allergen: String = "",
    val allergyType: String = "Drug",
    val reaction: String = "",
    val severity: String = "Moderate"
)

@Serializable
data class FamilyHistoryItem(
    val relation: String = "",
    val condition: String = ""
)

@Serializable
data class PersonalHistoryData(
    val diet: String = "Mixed",
    val sleepHours: Int = 7,
    val sleepQuality: String = "Normal",
    val smoking: Boolean = false,
    val alcohol: Boolean = false,
    val occupation: String = "",
    val physicalActivity: String = "Moderate"
)

@Serializable
data class AyushHistory(
    val isAyushMode: Boolean = false,
    val prakriti: String = "Pitta-Vata",
    val vikriti: String = "",
    val agni: String = "Sama",
    val koshtha: String = "Madhyama",
    val sara: String = "Madhyama",
    val samhanana: String = "Madhyama",
    val pramana: String = "Madhyama",
    val satmya: String = "Madhyama",
    val sattva: String = "Madhyama",
    val aharaShakti: String = "Madhyama",
    val vyayamaShakti: String = "Madhyama",
    val aharaHabits: String = "",
    val viharaHabits: String = "",
    val sleepPattern: String = "Sound",
    val exerciseRoutine: String = "Moderate walking",
    val nidana: String = "",
    val sampraptiNotes: String = ""
)

@Serializable
data class InvestigationItem(
    val id: String = "",
    val testName: String = "",
    val result: String = "",
    val referenceRange: String = "",
    val status: String = "Normal"
)

@Serializable
data class MedicalDocument(
    val id: String = "",
    val patientId: String = "",
    val documentType: String = "Prescription",
    val fileName: String = "",
    val documentDate: String = "",
    val hospitalOrClinic: String = "",
    val doctorName: String = "",
    val extractedText: String = "",
    val ocrText: String = "",
    val extractedDiagnoses: List<String> = emptyList(),
    val extractedMedications: List<MedicationItem> = emptyList(),
    val extractedInvestigations: List<InvestigationItem> = emptyList(),
    val extractedProcedures: List<String> = emptyList(),
    val confidenceScore: Int = 0,
    val uploadedAt: String = "",
    val processingState: String = "Completed",
    val verificationStatus: String = "Pending Doctor Verification"
)

@Serializable
data class MedicalTimelineEvent(
    val id: String = "",
    val date: String = "",
    val title: String = "",
    val category: String = "Consultation",
    val facility: String = "",
    val summary: String = ""
)

@Serializable
data class RedFlagAlert(
    val id: String = "",
    val patientId: String = "",
    val alertType: String = "",
    val description: String = "",
    val triggeredRule: String = "",
    val priority: String = "Urgent",
    val status: String = "Active",
    val detectedAt: String = "",
    val acknowledgedAt: String? = null
)

@Serializable
data class DoctorNote(
    val id: String = "",
    val patientId: String = "",
    val doctorId: String = "",
    val doctorName: String = "",
    val note: String = "",
    val prescriptionsPrescribed: String = "",
    val advice: String = "",
    val createdAt: String = ""
)

@Serializable
data class PatientRecord(
    val id: String = "",
    val patientCode: String = "",
    val tokenNumber: String = "",
    val department: String = "General Medicine",
    val preferredLanguage: String = "en",
    val consentGiven: Boolean = false,
    val consentTimestamp: String? = null,
    val status: String = "Waiting",
    val createdAt: String = "",
    val updatedAt: String = "",
    val assignedDoctorId: String? = null,
    val physicianConfirmedHistory: Boolean = false,
    val aiGeneratedSummary: String = "",
    val demographics: PatientDemographics = PatientDemographics(),
    val chiefComplaint: ChiefComplaintData = ChiefComplaintData(),
    val pastMedicalHistory: List<MedicalConditionItem> = emptyList(),
    val pastSurgicalHistory: List<SurgicalHistoryItem> = emptyList(),
    val currentMedications: List<MedicationItem> = emptyList(),
    val allergies: List<AllergyItem> = emptyList(),
    val familyHistory: List<FamilyHistoryItem> = emptyList(),
    val personalHistory: PersonalHistoryData = PersonalHistoryData(),
    val reviewOfSystems: Map<String, String> = emptyMap(),
    val ayushHistory: AyushHistory? = null,
    val documents: List<MedicalDocument> = emptyList(),
    val investigations: List<InvestigationItem> = emptyList(),
    val timeline: List<MedicalTimelineEvent> = emptyList(),
    val alerts: List<RedFlagAlert> = emptyList(),
    val doctorNotes: List<DoctorNote> = emptyList()
)

@Serializable
data class ConversationMessage(
    val sender: String,
    val text: String
)

@Serializable
data class AiFollowupRequest(
    val chiefComplaint: String,
    val currentUtterance: String = "",
    val conversationHistory: List<ConversationMessage> = emptyList(),
    val language: String = "English"
)

@Serializable
data class AiFollowupResponse(
    val question: String = "",
    val touchOptions: List<String> = emptyList(),
    val redFlagDetected: Boolean = false,
    val redFlagReason: String = ""
)

@Serializable
data class ExtractDocumentRequest(
    val documentType: String,
    val ocrText: String = "",
    val fileName: String = "",
    val imageBase64: String? = null
)

@Serializable
data class ExtractDocumentResponse(
    val hospitalOrClinic: String = "",
    val documentDate: String = "",
    val doctorName: String = "",
    val extractedDiagnoses: List<String> = emptyList(),
    val extractedMedications: List<MedicationItem> = emptyList(),
    val extractedInvestigations: List<InvestigationItem> = emptyList(),
    val extractedProcedures: List<String> = emptyList(),
    val confidenceScore: Int = 0,
    val summaryNotes: String = "",
    val ocrUnavailable: Boolean = false
)

@Serializable
data class SummarizeResponse(
    val summary: String = ""
)

@Serializable
data class RedFlagCheckRequest(
    val complaint: String,
    val symptoms: List<String> = emptyList(),
    val severity: Int = 5
)

@Serializable
data class RedFlagCheckResponse(
    val hasRedFlag: Boolean = false,
    val triggeredRule: String = "",
    val reason: String = "",
    val priority: String = "Moderate",
    val disclaimer: String = ""
)

@Serializable
data class PatientActionResponse(
    val success: Boolean = false,
    val patient: PatientRecord? = null
)

@Serializable
data class DoctorNoteRequest(
    val note: String,
    val prescriptionsPrescribed: String = "",
    val advice: String = "",
    val doctorName: String = "Attending Physician"
)

@Serializable
data class DepartmentBreakdownItem(
    val department: String,
    val count: Int
)

@Serializable
data class LanguageBreakdownItem(
    val language: String,
    val count: Int
)

@Serializable
data class AdminStats(
    val totalPatients: Int = 0,
    val todayPatients: Int = 0,
    val completedIntakes: Int = 0,
    val pendingConsultations: Int = 0,
    val urgentAlerts: Int = 0,
    val activeDoctors: Int = 0,
    val averageIntakeMinutes: Double = 0.0,
    val departmentBreakdown: List<DepartmentBreakdownItem> = emptyList(),
    val languageDistribution: List<LanguageBreakdownItem> = emptyList()
)

@Serializable
data class UserProfile(
    val id: String = "",
    @SerialName("user_id") val userId: String? = null,
    @SerialName("full_name") val fullName: String = "",
    val role: String = "patient",
    val department: String = "General Medicine",
    val phone: String? = null,
    val language: String = "en",
    @SerialName("is_active") val isActive: Boolean = true,
    @SerialName("created_at") val createdAt: String = ""
)

@Serializable
data class RoleUpdateRequest(
    val role: String? = null,
    @SerialName("is_active") val isActive: Boolean? = null
)

@Serializable
data class AuditLogEntry(
    val id: String = "",
    @SerialName("user_id") val userId: String? = null,
    val action: String = "",
    @SerialName("entity_type") val entityType: String = "",
    @SerialName("entity_id") val entityId: String = "",
    @SerialName("created_at") val createdAt: String = ""
)

@Serializable
data class HealthResponse(
    val status: String = "",
    val service: String = "",
    val hasGeminiKey: Boolean = false,
    val supabaseConfigured: Boolean = false,
    val patientsCount: Int = 0
)

@Serializable
data class AccessibilitySettings(
    val largeText: Boolean = false,
    val highContrast: Boolean = false,
    val reducedMotion: Boolean = false,
    val largeTouchTargets: Boolean = false
)

@Serializable
data class AuthSessionState(
    val accessToken: String? = null,
    val userId: String? = null,
    val email: String? = null,
    val role: String = "patient",
    val fullName: String = ""
)
