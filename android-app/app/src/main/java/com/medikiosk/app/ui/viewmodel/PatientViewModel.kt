package com.medikiosk.app.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.medikiosk.app.data.local.SecureSessionManager
import com.medikiosk.app.data.model.*
import com.medikiosk.app.data.repository.MediKioskRepository
import com.medikiosk.app.util.RedFlagEngine
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

enum class IntakeStep(val label: String) {
    IDENTIFY("Identify"),
    CONSENT("Consent"),
    LANGUAGE("Language"),
    HISTORY("AI / Touch History"),
    AYUSH("AYUSH"),
    DOCUMENTS("Documents"),
    TIMELINE("Timeline"),
    REVIEW("Review"),
    COMPLETE("Complete")
}

data class PatientUiState(
    val currentStep: IntakeStep = IntakeStep.IDENTIFY,
    val patient: PatientRecord = PatientRecord(),
    val messages: List<ConversationMessage> = listOf(
        ConversationMessage("ai", "What brings you to the hospital today?")
    ),
    val touchOptions: List<String> = listOf(
        "Chest pain",
        "Fever",
        "Headache",
        "Cough / Breathing difficulty",
        "Abdominal pain",
        "Joint / Back pain"
    ),
    val isVoiceMode: Boolean = false,
    val isListening: Boolean = false,
    val micStatusMessage: String? = null,
    val isAiLoading: Boolean = false,
    val isSubmitting: Boolean = false,
    val isUploadingDoc: Boolean = false,
    val docStatusMessage: String? = null,
    val draftSavedNotice: String? = null,
    val errorMessage: String? = null,
    val activeRedFlag: RedFlagEngine.SafetyEvaluation? = null,
    val myRecords: List<PatientRecord> = emptyList(),
    val isLoadingDashboard: Boolean = false
)

class PatientViewModel(
    private val repository: MediKioskRepository,
    private val sessionManager: SecureSessionManager
) : ViewModel() {

    private val _uiState = MutableStateFlow(
        PatientUiState(
            patient = sessionManager.loadIntakeDraft() ?: PatientRecord(
                preferredLanguage = sessionManager.language.value
            )
        )
    )
    val uiState: StateFlow<PatientUiState> = _uiState.asStateFlow()

    fun loadDashboardRecords() {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoadingDashboard = true, errorMessage = null) }
            repository.fetchPatients()
                .onSuccess { list ->
                    _uiState.update {
                        it.copy(
                            isLoadingDashboard = false,
                            myRecords = list,
                            patient = list.firstOrNull() ?: it.patient
                        )
                    }
                }
                .onFailure { err ->
                    _uiState.update {
                        it.copy(
                            isLoadingDashboard = false,
                            errorMessage = err.message ?: "Unable to fetch patient records."
                        )
                    }
                }
        }
    }

    fun startNewIntake() {
        val fresh = PatientRecord(preferredLanguage = sessionManager.language.value)
        sessionManager.clearIntakeDraft()
        _uiState.value = PatientUiState(patient = fresh)
    }

    fun resumeDraftOrOpenStep(step: IntakeStep) {
        _uiState.update { it.copy(currentStep = step) }
    }

    fun goToStep(step: IntakeStep) {
        persistDraft()
        _uiState.update { it.copy(currentStep = step, errorMessage = null) }
    }

    fun nextStep() {
        persistDraft()
        val current = _uiState.value.currentStep
        val isAyush = _uiState.value.patient.department.contains("AYUSH", ignoreCase = true) ||
            (_uiState.value.patient.ayushHistory?.isAyushMode == true)
        val next = when (current) {
            IntakeStep.IDENTIFY -> IntakeStep.CONSENT
            IntakeStep.CONSENT -> IntakeStep.LANGUAGE
            IntakeStep.LANGUAGE -> IntakeStep.HISTORY
            IntakeStep.HISTORY -> if (isAyush) IntakeStep.AYUSH else IntakeStep.DOCUMENTS
            IntakeStep.AYUSH -> IntakeStep.DOCUMENTS
            IntakeStep.DOCUMENTS -> IntakeStep.TIMELINE
            IntakeStep.TIMELINE -> IntakeStep.REVIEW
            IntakeStep.REVIEW -> IntakeStep.COMPLETE
            IntakeStep.COMPLETE -> IntakeStep.COMPLETE
        }
        _uiState.update { it.copy(currentStep = next, errorMessage = null) }
    }

    fun previousStep() {
        persistDraft()
        val current = _uiState.value.currentStep
        val isAyush = _uiState.value.patient.department.contains("AYUSH", ignoreCase = true) ||
            (_uiState.value.patient.ayushHistory?.isAyushMode == true)
        val prev = when (current) {
            IntakeStep.IDENTIFY -> IntakeStep.IDENTIFY
            IntakeStep.CONSENT -> IntakeStep.IDENTIFY
            IntakeStep.LANGUAGE -> IntakeStep.CONSENT
            IntakeStep.HISTORY -> IntakeStep.LANGUAGE
            IntakeStep.AYUSH -> IntakeStep.HISTORY
            IntakeStep.DOCUMENTS -> if (isAyush) IntakeStep.AYUSH else IntakeStep.HISTORY
            IntakeStep.TIMELINE -> IntakeStep.DOCUMENTS
            IntakeStep.REVIEW -> IntakeStep.TIMELINE
            IntakeStep.COMPLETE -> IntakeStep.REVIEW
        }
        _uiState.update { it.copy(currentStep = prev, errorMessage = null) }
    }

    fun updatePatient(transform: (PatientRecord) -> PatientRecord) {
        _uiState.update { state ->
            val updated = transform(state.patient)
            sessionManager.saveIntakeDraft(updated)
            state.copy(patient = updated)
        }
    }

    fun persistDraft() {
        sessionManager.saveIntakeDraft(_uiState.value.patient)
        _uiState.update { it.copy(draftSavedNotice = "Draft saved locally") }
    }

    fun clearDraftNotice() {
        _uiState.update { it.copy(draftSavedNotice = null) }
    }

    fun setVoiceMode(enabled: Boolean) {
        _uiState.update { it.copy(isVoiceMode = enabled, micStatusMessage = null) }
    }

    fun setListening(listening: Boolean) {
        _uiState.update { it.copy(isListening = listening) }
    }

    fun setMicError(message: String) {
        _uiState.update { it.copy(micStatusMessage = message, isVoiceMode = false, isListening = false) }
    }

    fun sendPatientMessage(text: String) {
        if (text.isBlank()) return
        val currentPatient = _uiState.value.patient
        val primaryComplaint = currentPatient.chiefComplaint.primaryComplaint.ifBlank { text }
        val updatedComplaint = currentPatient.chiefComplaint.copy(primaryComplaint = primaryComplaint)
        val updatedMessages = _uiState.value.messages + ConversationMessage("patient", text)

        // Immediate deterministic red-flag safety screening
        val eval = RedFlagEngine.evaluate(
            complaint = primaryComplaint,
            symptoms = updatedComplaint.associatedSymptoms + text,
            severity = updatedComplaint.severity
        )

        val updatedAlerts = if (eval.hasRedFlag) {
            val alert = RedFlagEngine.toAlert(currentPatient.id, eval)
            currentPatient.alerts + alert
        } else {
            currentPatient.alerts
        }

        val updatedPatient = currentPatient.copy(
            chiefComplaint = updatedComplaint,
            alerts = updatedAlerts,
            status = if (eval.hasRedFlag) "Urgent" else currentPatient.status
        )
        sessionManager.saveIntakeDraft(updatedPatient)

        _uiState.update {
            it.copy(
                patient = updatedPatient,
                messages = updatedMessages,
                isAiLoading = true,
                activeRedFlag = if (eval.hasRedFlag) eval else it.activeRedFlag
            )
        }

        viewModelScope.launch {
            val languageName = when (updatedPatient.preferredLanguage) {
                "ta" -> "Tamil"
                "hi" -> "Hindi"
                "te" -> "Telugu"
                "kn" -> "Kannada"
                "ml" -> "Malayalam"
                else -> "English"
            }

            // Also run backend red-flag verification
            repository.checkRedFlags(
                RedFlagCheckRequest(
                    complaint = primaryComplaint,
                    symptoms = updatedComplaint.associatedSymptoms + text,
                    severity = updatedComplaint.severity
                )
            ).onSuccess { serverFlag ->
                if (serverFlag.hasRedFlag && _uiState.value.activeRedFlag == null) {
                    val serverEval = RedFlagEngine.SafetyEvaluation(
                        hasRedFlag = true,
                        triggeredRule = serverFlag.triggeredRule,
                        reason = serverFlag.reason,
                        priority = serverFlag.priority
                    )
                    _uiState.update { st ->
                        val alert = RedFlagEngine.toAlert(st.patient.id, serverEval)
                        st.copy(
                            activeRedFlag = serverEval,
                            patient = st.patient.copy(
                                status = "Urgent",
                                alerts = st.patient.alerts + alert
                            )
                        )
                    }
                }
            }

            repository.requestFollowup(
                AiFollowupRequest(
                    chiefComplaint = primaryComplaint,
                    currentUtterance = text,
                    conversationHistory = updatedMessages,
                    language = languageName
                )
            ).onSuccess { resp ->
                _uiState.update { state ->
                    val nextRedFlag = if (resp.redFlagDetected && state.activeRedFlag == null) {
                        RedFlagEngine.SafetyEvaluation(
                            hasRedFlag = true,
                            triggeredRule = "AI_FOLLOWUP_SCREENING",
                            reason = resp.redFlagReason.ifBlank {
                                "Your responses may indicate symptoms requiring prompt medical attention. Please wait for hospital staff assistance."
                            },
                            priority = "Urgent"
                        )
                    } else state.activeRedFlag

                    state.copy(
                        isAiLoading = false,
                        messages = state.messages + ConversationMessage("ai", resp.question),
                        touchOptions = resp.touchOptions.ifEmpty { state.touchOptions },
                        activeRedFlag = nextRedFlag
                    )
                }
            }.onFailure {
                _uiState.update { state ->
                    state.copy(
                        isAiLoading = false,
                        messages = state.messages + ConversationMessage(
                            "ai",
                            "How long have you had these symptoms, and does anything make them better or worse?"
                        )
                    )
                }
            }
        }
    }

    fun uploadDocument(documentType: String, fileName: String, bytes: ByteArray?) {
        viewModelScope.launch {
            _uiState.update {
                it.copy(
                    isUploadingDoc = true,
                    docStatusMessage = "Uploading and scanning $fileName..."
                )
            }
            repository.extractAndSaveDocument(
                patientId = _uiState.value.patient.id,
                documentType = documentType,
                fileName = fileName,
                fileBytes = bytes
            ).onSuccess { doc ->
                val timelineItem = MedicalTimelineEvent(
                    id = "tl-${System.currentTimeMillis()}",
                    date = doc.documentDate.ifBlank { java.time.LocalDate.now().toString() },
                    title = "${doc.documentType}: ${doc.fileName}",
                    category = if (doc.documentType.contains("Lab", true)) "Investigation" else "Consultation",
                    facility = doc.hospitalOrClinic,
                    summary = doc.extractedText.ifBlank { "Uploaded medical document." }
                )
                updatePatient { p ->
                    p.copy(
                        documents = listOf(doc) + p.documents,
                        timeline = p.timeline + timelineItem,
                        reviewOfSystems = p.reviewOfSystems + ("documentsReviewed" to "yes")
                    )
                }
                _uiState.update {
                    it.copy(
                        isUploadingDoc = false,
                        docStatusMessage = doc.processingState
                    )
                }
            }.onFailure { err ->
                _uiState.update {
                    it.copy(
                        isUploadingDoc = false,
                        docStatusMessage = "Document upload failed: ${err.message ?: "Unknown error"}"
                    )
                }
            }
        }
    }

    fun generateSummary() {
        viewModelScope.launch {
            _uiState.update { it.copy(isAiLoading = true, errorMessage = null) }
            repository.generateSummary(_uiState.value.patient)
                .onSuccess { summary ->
                    updatePatient { it.copy(aiGeneratedSummary = summary) }
                    _uiState.update { it.copy(isAiLoading = false) }
                }
                .onFailure { err ->
                    _uiState.update {
                        it.copy(
                            isAiLoading = false,
                            errorMessage = err.message ?: "AI summary unavailable; please retry."
                        )
                    }
                }
        }
    }

    fun submitFinalIntake() {
        viewModelScope.launch {
            _uiState.update { it.copy(isSubmitting = true, errorMessage = null) }
            val current = _uiState.value.patient
            val targetStatus = if (current.alerts.any { it.priority == "Urgent" }) "Urgent" else "History Completed"
            val payload = current.copy(status = targetStatus)

            repository.submitPatientIntake(payload)
                .onSuccess { saved ->
                    sessionManager.clearIntakeDraft()
                    _uiState.update {
                        it.copy(
                            isSubmitting = false,
                            patient = saved,
                            currentStep = IntakeStep.COMPLETE
                        )
                    }
                }
                .onFailure { err ->
                    _uiState.update {
                        it.copy(
                            isSubmitting = false,
                            errorMessage = err.message ?: "Submission failed. Please check connection and retry."
                        )
                    }
                }
        }
    }
}
