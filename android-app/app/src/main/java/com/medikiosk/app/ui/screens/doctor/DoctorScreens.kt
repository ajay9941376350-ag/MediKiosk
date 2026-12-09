package com.medikiosk.app.ui.screens.doctor

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.medikiosk.app.data.model.PatientRecord
import com.medikiosk.app.ui.components.AiDraftDisclaimerBanner
import com.medikiosk.app.ui.components.RedFlagAlertBanner
import com.medikiosk.app.ui.screens.patient.PatientStoryScreen
import com.medikiosk.app.ui.theme.*
import com.medikiosk.app.ui.viewmodel.DoctorViewModel

@Composable
fun DoctorDashboardScreen(
    doctorName: String,
    viewModel: DoctorViewModel
) {
    val uiState by viewModel.uiState.collectAsState()

    LaunchedEffect(Unit) {
        viewModel.loadQueue()
    }

    val selected = uiState.selectedPatient
    if (selected != null) {
        PatientDetailScreen(
            patient = selected,
            doctorName = doctorName,
            isActionRunning = uiState.isActionRunning,
            feedback = uiState.actionFeedback,
            onClose = viewModel::closePatient,
            onSummaryChanged = viewModel::updateSummaryDraft,
            onRegenerateSummary = { viewModel.regenerateSummary(selected) },
            onConfirmHistory = { viewModel.confirmHistory(selected.id) },
            onCompleteConsultation = { viewModel.completeConsultation(selected.id) },
            onAddNote = { note, rx, advice -> viewModel.addNote(selected.id, note, rx, advice, doctorName) },
            onAcknowledgeAlert = { alertId -> viewModel.acknowledgeAlert(selected.id, alertId) }
        )
        return
    }

    val waitingCount = uiState.patients.count { it.status == "Waiting" }
    val completedHistoryCount = uiState.patients.count { it.status == "History Completed" }
    val urgentCount = uiState.patients.count { it.status == "Urgent" || it.alerts.any { a -> a.status == "Active" } }
    val completedConsultCount = uiState.patients.count { it.status == "Consultation Completed" }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text("Doctor Queue & Triage", fontSize = 22.sp, fontWeight = FontWeight.Black)
                Text("Physician: $doctorName", fontSize = 12.sp, color = TextSecondary)
            }
            IconButton(onClick = viewModel::loadQueue) {
                Icon(Icons.Default.Refresh, contentDescription = "Refresh Queue", tint = TealPrimary)
            }
        }

        // KPI Chips Row
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
            DoctorMetricBox("Waiting", "$waitingCount", BlueAccent, Modifier.weight(1f))
            DoctorMetricBox("Histories", "$completedHistoryCount", TealPrimary, Modifier.weight(1f))
            DoctorMetricBox("Urgent", "$urgentCount", UrgentRed, Modifier.weight(1f))
            DoctorMetricBox("Done", "$completedConsultCount", SuccessGreen, Modifier.weight(1f))
        }

        // Global Patient Search
        OutlinedTextField(
            value = uiState.searchQuery,
            onValueChange = viewModel::setSearch,
            leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) },
            placeholder = { Text("Search name, token, patient ID, or phone...") },
            singleLine = true,
            modifier = Modifier.fillMaxWidth()
        )

        // Status Filter Chips
        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            items(listOf("All", "Urgent", "Waiting", "History Completed", "Needs Review", "Consultation Completed")) { st ->
                FilterChip(
                    selected = uiState.selectedStatus == st,
                    onClick = { viewModel.setStatus(st) },
                    label = { Text(st) }
                )
            }
        }

        if (uiState.isLoading) {
            LinearProgressIndicator(modifier = Modifier.fillMaxWidth(), color = TealPrimary)
        }

        if (!uiState.errorMessage.isNullOrBlank()) {
            Surface(
                shape = RoundedCornerShape(12.dp),
                color = UrgentRedBg,
                border = BorderStroke(1.dp, UrgentRed),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(uiState.errorMessage!!, color = UrgentRed, fontSize = 12.sp, modifier = Modifier.weight(1f))
                    TextButton(onClick = viewModel::loadQueue) { Text("Retry") }
                }
            }
        }

        if (uiState.patients.isEmpty() && !uiState.isLoading) {
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = WhiteSurface,
                border = BorderStroke(1.dp, SlateBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    "No patients found matching current search or filter.",
                    modifier = Modifier.padding(24.dp),
                    fontSize = 13.sp,
                    color = TextSecondary
                )
            }
        } else {
            LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.weight(1f)) {
                items(uiState.patients, key = { it.id }) { p ->
                    PatientQueueCard(patient = p, onClick = { viewModel.openPatient(p) })
                }
            }
        }
    }
}

@Composable
private fun DoctorMetricBox(label: String, count: String, color: Color, modifier: Modifier = Modifier) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(14.dp),
        color = WhiteSurface,
        border = BorderStroke(1.dp, SlateBorder)
    ) {
        Column(modifier = Modifier.padding(10.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Text(count, fontSize = 18.sp, fontWeight = FontWeight.Black, color = color)
            Text(label, fontSize = 10.sp, color = TextSecondary, fontWeight = FontWeight.Bold)
        }
    }
}

@Composable
private fun PatientQueueCard(patient: PatientRecord, onClick: () -> Unit) {
    val hasActiveAlert = patient.status == "Urgent" || patient.alerts.any { it.status == "Active" }
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(18.dp),
        color = WhiteSurface,
        border = BorderStroke(if (hasActiveAlert) 2.dp else 1.dp, if (hasActiveAlert) UrgentRed else SlateBorder),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Surface(shape = RoundedCornerShape(8.dp), color = TealSurface) {
                        Text(
                            "#${patient.tokenNumber}",
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                            fontWeight = FontWeight.Black,
                            fontSize = 12.sp,
                            color = TealDark
                        )
                    }
                    Text(patient.demographics.name, fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                }
                Text(
                    patient.status,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = if (hasActiveAlert) UrgentRed else TealPrimary
                )
            }
            Text(
                "${patient.demographics.age}Y • ${patient.demographics.gender} • ${patient.department}",
                fontSize = 12.sp,
                color = TextSecondary
            )
            Text(
                "Complaint: ${patient.chiefComplaint.primaryComplaint.ifBlank { "Routine evaluation" }} (Severity ${patient.chiefComplaint.severity}/10)",
                fontSize = 13.sp,
                fontWeight = FontWeight.Medium
            )
            if (hasActiveAlert) {
                Text(
                    "URGENT TRIAGE ALERT ACTIVE — Tap to review",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Black,
                    color = UrgentRed
                )
            }
        }
    }
}

@Composable
fun PatientDetailScreen(
    patient: PatientRecord,
    doctorName: String,
    isActionRunning: Boolean,
    feedback: String?,
    onClose: () -> Unit,
    onSummaryChanged: (String) -> Unit,
    onRegenerateSummary: () -> Unit,
    onConfirmHistory: () -> Unit,
    onCompleteConsultation: () -> Unit,
    onAddNote: (String, String, String) -> Unit,
    onAcknowledgeAlert: (String) -> Unit
) {
    val tabs = listOf("Overview", "Story", "History", "Documents", "Alerts", "Notes", "AI Summary")
    var selectedTab by remember { mutableIntStateOf(0) }
    var noteText by remember { mutableStateOf("") }
    var rxText by remember { mutableStateOf("") }
    var adviceText by remember { mutableStateOf("") }

    Column(modifier = Modifier.fillMaxSize()) {
        // Patient Header Bar
        Surface(color = WhiteSurface, border = BorderStroke(1.dp, SlateBorder)) {
            Row(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = onClose) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "Back to Queue")
                    }
                    Column {
                        Text(patient.demographics.name, fontWeight = FontWeight.Black, fontSize = 16.sp)
                        Text(
                            "#${patient.tokenNumber} • ${patient.demographics.age}Y • ${patient.department}",
                            fontSize = 11.sp,
                            color = TextSecondary
                        )
                    }
                }
                Text(
                    if (patient.physicianConfirmedHistory) "Confirmed" else patient.status,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = TealDark
                )
            }
        }

        ScrollableTabRow(selectedTabIndex = selectedTab) {
            tabs.forEachIndexed { idx, label ->
                Tab(
                    selected = selectedTab == idx,
                    onClick = { selectedTab = idx },
                    text = { Text(label, fontSize = 12.sp) }
                )
            }
        }

        if (!feedback.isNullOrBlank()) {
            Surface(color = TealSurface, modifier = Modifier.fillMaxWidth()) {
                Text(
                    feedback,
                    color = TealDark,
                    fontWeight = FontWeight.Bold,
                    fontSize = 12.sp,
                    modifier = Modifier.padding(10.dp)
                )
            }
        }

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            when (selectedTab) {
                0 -> {
                    AiDraftDisclaimerBanner()
                    Text("Chief Complaint: ${patient.chiefComplaint.primaryComplaint}", fontWeight = FontWeight.Bold)
                    Text("Duration: ${patient.chiefComplaint.duration} • Severity: ${patient.chiefComplaint.severity}/10")
                    Text("Medications: ${patient.currentMedications.joinToString { "${it.medicineName} ${it.dosage}" }.ifBlank { "None" }}")
                    Text("Allergies: ${patient.allergies.joinToString { it.allergen }.ifBlank { "None reported" }}")
                    if (patient.alerts.isNotEmpty()) {
                        RedFlagAlertBanner(reason = patient.alerts.first().description)
                    }
                }
                1 -> {
                    PatientStoryScreen(patient = patient, onBack = { selectedTab = 0 })
                }
                2 -> {
                    Text("Clinical History Details", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)
                    Text("Past Medical History: ${patient.pastMedicalHistory.joinToString { it.condition }.ifBlank { "None" }}")
                    Text("Past Surgical History: ${patient.pastSurgicalHistory.joinToString { it.procedure }.ifBlank { "None" }}")
                    Text("Family History: ${patient.familyHistory.joinToString { "${it.relation}: ${it.condition}" }.ifBlank { "None" }}")
                    Text("Diet: ${patient.personalHistory.diet} • Sleep: ${patient.personalHistory.sleepHours} hrs")
                    if (patient.ayushHistory?.isAyushMode == true) {
                        HorizontalDivider()
                        Text("AYUSH Dossier", fontWeight = FontWeight.Bold)
                        Text("Prakriti: ${patient.ayushHistory.prakriti} • Agni: ${patient.ayushHistory.agni} • Koshtha: ${patient.ayushHistory.koshtha}")
                        Text("Nidana: ${patient.ayushHistory.nidana}")
                    }
                }
                3 -> {
                    Text("Uploaded Documents (${patient.documents.size})", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)
                    if (patient.documents.isEmpty()) {
                        Text("No documents uploaded.", color = TextSecondary)
                    } else {
                        patient.documents.forEach { doc ->
                            Surface(
                                shape = RoundedCornerShape(14.dp),
                                color = WhiteSurface,
                                border = BorderStroke(1.dp, SlateBorder),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Column(modifier = Modifier.padding(12.dp)) {
                                    Text("${doc.documentType}: ${doc.fileName}", fontWeight = FontWeight.Bold)
                                    Text(doc.extractedText.ifBlank { "Pending physician visual review" }, fontSize = 12.sp, color = TextSecondary)
                                }
                            }
                        }
                    }
                }
                4 -> {
                    Text("Safety & Triage Alerts", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)
                    if (patient.alerts.isEmpty()) {
                        Text("No active alerts.", color = TextSecondary)
                    } else {
                        patient.alerts.forEach { alt ->
                            Surface(
                                shape = RoundedCornerShape(14.dp),
                                color = UrgentRedBg,
                                border = BorderStroke(1.dp, UrgentRed),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Text("[${alt.priority}] ${alt.alertType} • ${alt.status}", fontWeight = FontWeight.Black, color = UrgentRed)
                                    Text(alt.description, fontSize = 13.sp)
                                    if (alt.status == "Active") {
                                        Button(
                                            onClick = { onAcknowledgeAlert(alt.id) },
                                            colors = ButtonDefaults.buttonColors(containerColor = UrgentRed)
                                        ) {
                                            Text("Acknowledge Alert")
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
                5 -> {
                    Text("Physician Clinical Notes", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)
                    OutlinedTextField(
                        value = noteText,
                        onValueChange = { noteText = it },
                        label = { Text("Clinical Note *") },
                        minLines = 3,
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = rxText,
                        onValueChange = { rxText = it },
                        label = { Text("Prescription (Physician Order)") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = adviceText,
                        onValueChange = { adviceText = it },
                        label = { Text("Follow-up Advice") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    Button(
                        onClick = {
                            onAddNote(noteText, rxText, adviceText)
                            noteText = ""
                            rxText = ""
                            adviceText = ""
                        },
                        enabled = !isActionRunning && noteText.isNotBlank(),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text("Save Doctor Note as $doctorName")
                    }
                    HorizontalDivider()
                    patient.doctorNotes.forEach { n ->
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = WhiteSurface,
                            border = BorderStroke(1.dp, SlateBorder),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(modifier = Modifier.padding(12.dp)) {
                                Text(n.doctorName, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                Text(n.note, fontSize = 13.sp)
                                if (n.prescriptionsPrescribed.isNotBlank()) {
                                    Text("Rx: ${n.prescriptionsPrescribed}", fontSize = 12.sp, color = TealDark)
                                }
                            }
                        }
                    }
                }
                6 -> {
                    AiDraftDisclaimerBanner()
                    OutlinedButton(
                        onClick = onRegenerateSummary,
                        enabled = !isActionRunning,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Icon(Icons.Default.AutoAwesome, contentDescription = null)
                        Spacer(Modifier.width(8.dp))
                        Text("Generate / Refresh AI Summary Draft")
                    }
                    OutlinedTextField(
                        value = patient.aiGeneratedSummary,
                        onValueChange = onSummaryChanged,
                        label = { Text("Editable Clinical Summary Draft") },
                        minLines = 8,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }
        }

        // Bottom Doctor Action Bar
        Surface(color = WhiteSurface, border = BorderStroke(1.dp, SlateBorder)) {
            Row(
                modifier = Modifier.fillMaxWidth().padding(12.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                OutlinedButton(
                    onClick = onConfirmHistory,
                    enabled = !isActionRunning && !patient.physicianConfirmedHistory,
                    modifier = Modifier.weight(1f)
                ) {
                    Text("Confirm History", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
                Button(
                    onClick = onCompleteConsultation,
                    enabled = !isActionRunning && patient.status != "Consultation Completed",
                    modifier = Modifier.weight(1f)
                ) {
                    Text("Complete Consult", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}
