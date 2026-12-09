package com.medikiosk.app.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.medikiosk.app.data.model.*
import com.medikiosk.app.data.repository.MediKioskRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class AuthUiState(
    val isLoading: Boolean = false,
    val errorMessage: String? = null
)

class AuthViewModel(private val repository: MediKioskRepository) : ViewModel() {
    private val _uiState = MutableStateFlow(AuthUiState())
    val uiState: StateFlow<AuthUiState> = _uiState.asStateFlow()

    val isSupabaseConfigured: Boolean
        get() = repository.isSupabaseConfigured

    fun signIn(email: String, password: String, onSuccess: (AuthSessionState) -> Unit) {
        viewModelScope.launch {
            _uiState.value = AuthUiState(isLoading = true)
            repository.signInWithEmail(email, password)
                .onSuccess { session ->
                    _uiState.value = AuthUiState(isLoading = false)
                    onSuccess(session)
                }
                .onFailure { err ->
                    _uiState.value = AuthUiState(
                        isLoading = false,
                        errorMessage = err.message ?: "Sign-in failed."
                    )
                }
        }
    }

    fun registerPatient(
        email: String,
        password: String,
        fullName: String,
        phone: String,
        language: String,
        onSuccess: (AuthSessionState) -> Unit
    ) {
        viewModelScope.launch {
            _uiState.value = AuthUiState(isLoading = true)
            repository.signUpPatient(email, password, fullName, phone, language)
                .onSuccess { session ->
                    _uiState.value = AuthUiState(isLoading = false)
                    onSuccess(session)
                }
                .onFailure { err ->
                    _uiState.value = AuthUiState(
                        isLoading = false,
                        errorMessage = err.message ?: "Registration failed."
                    )
                }
        }
    }

    fun signOut(onDone: () -> Unit) {
        viewModelScope.launch {
            repository.signOut()
            onDone()
        }
    }
}

data class DoctorUiState(
    val patients: List<PatientRecord> = emptyList(),
    val selectedPatient: PatientRecord? = null,
    val searchQuery: String = "",
    val selectedDepartment: String = "All",
    val selectedStatus: String = "All",
    val isLoading: Boolean = false,
    val isActionRunning: Boolean = false,
    val actionFeedback: String? = null,
    val errorMessage: String? = null
)

class DoctorViewModel(private val repository: MediKioskRepository) : ViewModel() {
    private val _uiState = MutableStateFlow(DoctorUiState())
    val uiState: StateFlow<DoctorUiState> = _uiState.asStateFlow()

    fun loadQueue() {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, errorMessage = null) }
            val st = _uiState.value
            repository.fetchPatients(
                department = st.selectedDepartment,
                status = st.selectedStatus,
                search = st.searchQuery
            ).onSuccess { list ->
                _uiState.update { it.copy(isLoading = false, patients = list) }
            }.onFailure { err ->
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        errorMessage = err.message ?: "Unable to load patient queue."
                    )
                }
            }
        }
    }

    fun setSearch(q: String) {
        _uiState.update { it.copy(searchQuery = q) }
        loadQueue()
    }

    fun setDepartment(dept: String) {
        _uiState.update { it.copy(selectedDepartment = dept) }
        loadQueue()
    }

    fun setStatus(status: String) {
        _uiState.update { it.copy(selectedStatus = status) }
        loadQueue()
    }

    fun openPatient(patient: PatientRecord) {
        _uiState.update { it.copy(selectedPatient = patient, actionFeedback = null) }
    }

    fun closePatient() {
        _uiState.update { it.copy(selectedPatient = null) }
    }

    fun updateSummaryDraft(summary: String) {
        _uiState.update { st ->
            st.copy(selectedPatient = st.selectedPatient?.copy(aiGeneratedSummary = summary))
        }
    }

    fun regenerateSummary(patient: PatientRecord) {
        viewModelScope.launch {
            _uiState.update { it.copy(isActionRunning = true, errorMessage = null) }
            repository.generateSummary(patient)
                .onSuccess { summary ->
                    _uiState.update { st ->
                        st.copy(
                            isActionRunning = false,
                            selectedPatient = st.selectedPatient?.copy(aiGeneratedSummary = summary),
                            actionFeedback = "AI summary draft refreshed — physician verification required."
                        )
                    }
                }
                .onFailure { err ->
                    _uiState.update { it.copy(isActionRunning = false, errorMessage = err.message) }
                }
        }
    }

    fun addNote(patientId: String, note: String, rx: String, advice: String, doctorName: String) {
        if (note.isBlank()) return
        viewModelScope.launch {
            _uiState.update { it.copy(isActionRunning = true) }
            repository.addDoctorNote(
                patientId,
                DoctorNoteRequest(note = note, prescriptionsPrescribed = rx, advice = advice, doctorName = doctorName)
            ).onSuccess { created ->
                _uiState.update { st ->
                    val updatedPatient = st.selectedPatient?.let {
                        it.copy(doctorNotes = listOf(created) + it.doctorNotes)
                    }
                    st.copy(
                        isActionRunning = false,
                        selectedPatient = updatedPatient,
                        actionFeedback = "Clinical note saved."
                    )
                }
                loadQueue()
            }.onFailure { err ->
                _uiState.update { it.copy(isActionRunning = false, errorMessage = err.message) }
            }
        }
    }

    fun confirmHistory(patientId: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(isActionRunning = true) }
            repository.confirmPatientHistory(patientId)
                .onSuccess {
                    _uiState.update { st ->
                        st.copy(
                            isActionRunning = false,
                            selectedPatient = st.selectedPatient?.copy(
                                physicianConfirmedHistory = true,
                                status = "History Completed"
                            ),
                            actionFeedback = "History confirmed by physician."
                        )
                    }
                    loadQueue()
                }
                .onFailure { err ->
                    _uiState.update { it.copy(isActionRunning = false, errorMessage = err.message) }
                }
        }
    }

    fun completeConsultation(patientId: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(isActionRunning = true) }
            repository.completeConsultation(patientId)
                .onSuccess {
                    _uiState.update { st ->
                        st.copy(
                            isActionRunning = false,
                            selectedPatient = st.selectedPatient?.copy(status = "Consultation Completed"),
                            actionFeedback = "Consultation marked completed."
                        )
                    }
                    loadQueue()
                }
                .onFailure { err ->
                    _uiState.update { it.copy(isActionRunning = false, errorMessage = err.message) }
                }
        }
    }

    fun acknowledgeAlert(patientId: String, alertId: String) {
        viewModelScope.launch {
            repository.acknowledgeAlert(patientId, alertId).onSuccess {
                _uiState.update { st ->
                    val updatedAlerts = st.selectedPatient?.alerts?.map {
                        if (it.id == alertId) it.copy(status = "Acknowledged") else it
                    }.orEmpty()
                    st.copy(
                        selectedPatient = st.selectedPatient?.copy(alerts = updatedAlerts),
                        actionFeedback = "Alert acknowledged."
                    )
                }
                loadQueue()
            }
        }
    }
}

data class AdminUiState(
    val stats: AdminStats = AdminStats(),
    val users: List<UserProfile> = emptyList(),
    val auditLogs: List<AuditLogEntry> = emptyList(),
    val health: HealthResponse = HealthResponse(),
    val isLoading: Boolean = false,
    val errorMessage: String? = null
)

class AdminViewModel(private val repository: MediKioskRepository) : ViewModel() {
    private val _uiState = MutableStateFlow(AdminUiState())
    val uiState: StateFlow<AdminUiState> = _uiState.asStateFlow()

    fun loadAll() {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, errorMessage = null) }
            val statsRes = repository.fetchAdminStats()
            val usersRes = repository.fetchUsers()
            val logsRes = repository.fetchAuditLogs()
            val healthRes = repository.getBackendHealth()

            _uiState.update { st ->
                st.copy(
                    isLoading = false,
                    stats = statsRes.getOrDefault(st.stats),
                    users = usersRes.getOrDefault(st.users),
                    auditLogs = logsRes.getOrDefault(st.auditLogs),
                    health = healthRes.getOrDefault(st.health),
                    errorMessage = statsRes.exceptionOrNull()?.message
                )
            }
        }
    }

    fun updateUserRole(userId: String, newRole: String?, isActive: Boolean?) {
        viewModelScope.launch {
            repository.updateUserRole(userId, newRole, isActive).onSuccess {
                loadAll()
            }
        }
    }
}
