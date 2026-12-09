package com.medikiosk.app.ui.screens.patient

import android.Manifest
import android.content.pm.PackageManager
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import com.medikiosk.app.data.model.AyushHistory
import com.medikiosk.app.data.model.MedicalDocument
import com.medikiosk.app.data.model.MedicalTimelineEvent
import com.medikiosk.app.data.model.PatientRecord
import com.medikiosk.app.ui.components.AiDraftDisclaimerBanner
import com.medikiosk.app.ui.theme.*
import com.medikiosk.app.ui.viewmodel.IntakeStep
import com.medikiosk.app.ui.viewmodel.PatientUiState
import com.medikiosk.app.ui.viewmodel.PatientViewModel
import com.medikiosk.app.util.ClinicalCompletenessCalculator
import java.io.File

@Composable
fun AyushStepScreen(
    patient: PatientRecord,
    onUpdate: ((PatientRecord) -> PatientRecord) -> Unit,
    onNext: () -> Unit,
    onBack: () -> Unit
) {
    val ayush = patient.ayushHistory ?: AyushHistory(isAyushMode = true)
    fun updateAyush(transform: (AyushHistory) -> AyushHistory) {
        onUpdate { it.copy(ayushHistory = transform(ayush)) }
    }

    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("AYUSH / Ayurveda Clinical Assessment", fontSize = 20.sp, fontWeight = FontWeight.Black)
        Text("Dasha-vidha Pariksha & Lifestyle Evaluation (Non-diagnostic)", fontSize = 12.sp, color = TextSecondary)

        ChipSelectorRow(
            label = "Prakriti (Constitution)",
            options = listOf("Vata", "Pitta", "Kapha", "Vata-Pitta", "Pitta-Kapha", "Tridosha"),
            selected = ayush.prakriti,
            onSelect = { v -> updateAyush { it.copy(prakriti = v) } }
        )
        ChipSelectorRow(
            label = "Agni (Digestive Fire)",
            options = listOf("Sama", "Vishama", "Tikshna", "Manda"),
            selected = ayush.agni,
            onSelect = { v -> updateAyush { it.copy(agni = v) } }
        )
        ChipSelectorRow(
            label = "Koshtha (Bowel Habit)",
            options = listOf("Mridu", "Madhyama", "Krura"),
            selected = ayush.koshtha,
            onSelect = { v -> updateAyush { it.copy(koshtha = v) } }
        )
        ChipSelectorRow(
            label = "Sara / Samhanana / Pramana / Satmya / Sattva",
            options = listOf("Pravara", "Madhyama", "Avara"),
            selected = ayush.sara,
            onSelect = { v ->
                updateAyush {
                    it.copy(sara = v, samhanana = v, pramana = v, satmya = v, sattva = v)
                }
            }
        )

        OutlinedTextField(
            value = ayush.vikriti,
            onValueChange = { v -> updateAyush { it.copy(vikriti = v) } },
            label = { Text("Vikriti (Current Imbalance)") },
            modifier = Modifier.fillMaxWidth()
        )
        OutlinedTextField(
            value = ayush.aharaHabits,
            onValueChange = { v -> updateAyush { it.copy(aharaHabits = v) } },
            label = { Text("Ahara (Dietary Pattern)") },
            modifier = Modifier.fillMaxWidth()
        )
        OutlinedTextField(
            value = ayush.viharaHabits,
            onValueChange = { v -> updateAyush { it.copy(viharaHabits = v) } },
            label = { Text("Vihara / Sleep / Exercise") },
            modifier = Modifier.fillMaxWidth()
        )
        OutlinedTextField(
            value = ayush.nidana,
            onValueChange = { v -> updateAyush { it.copy(nidana = v) } },
            label = { Text("Nidana (Causative Factors)") },
            modifier = Modifier.fillMaxWidth()
        )
        OutlinedTextField(
            value = ayush.sampraptiNotes,
            onValueChange = { v -> updateAyush { it.copy(sampraptiNotes = v) } },
            label = { Text("Samprapti Notes") },
            modifier = Modifier.fillMaxWidth()
        )

        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
            OutlinedButton(onClick = onBack, modifier = Modifier.weight(1f).height(50.dp)) { Text("Back") }
            Button(onClick = onNext, modifier = Modifier.weight(1f).height(50.dp)) { Text("Continue", fontWeight = FontWeight.Bold) }
        }
    }
}

@Composable
private fun ChipSelectorRow(
    label: String,
    options: List<String>,
    selected: String,
    onSelect: (String) -> Unit
) {
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(label, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = TextSecondary)
        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            items(options) { item ->
                FilterChip(selected = selected == item, onClick = { onSelect(item) }, label = { Text(item) })
            }
        }
    }
}

@Composable
fun DocumentsStepScreen(
    uiState: PatientUiState,
    viewModel: PatientViewModel,
    onNext: () -> Unit,
    onBack: () -> Unit
) {
    val context = LocalContext.current
    var selectedDocType by remember { mutableStateOf("Prescription") }
    var pendingCaptureUri by remember { mutableStateOf<Uri?>(null) }

    val filePickerLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.GetContent()
    ) { uri ->
        if (uri != null) {
            val bytes = context.contentResolver.openInputStream(uri)?.use { it.readBytes() }
            val name = uri.lastPathSegment?.substringAfterLast("/") ?: "document_${System.currentTimeMillis()}.jpg"
            viewModel.uploadDocument(selectedDocType, name, bytes)
        }
    }

    val cameraLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.TakePicture()
    ) { success ->
        val uri = pendingCaptureUri
        if (success && uri != null) {
            val bytes = context.contentResolver.openInputStream(uri)?.use { it.readBytes() }
            viewModel.uploadDocument(selectedDocType, "scan_${System.currentTimeMillis()}.jpg", bytes)
        }
    }

    val launchCamera = {
        val dir = File(context.cacheDir, "captures").apply { mkdirs() }
        val file = File(dir, "doc_${System.currentTimeMillis()}.jpg")
        val uri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)
        pendingCaptureUri = uri
        cameraLauncher.launch(uri)
    }

    val cameraPermissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) launchCamera()
    }

    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Text("OCR Document Digitizer", fontSize = 20.sp, fontWeight = FontWeight.Black)
        Text("Upload prescriptions, lab reports, discharge summaries, or imaging reports.", fontSize = 13.sp, color = TextSecondary)

        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            items(listOf("Prescription", "Lab Report", "Discharge Summary", "Imaging Report")) { dtype ->
                FilterChip(
                    selected = selectedDocType == dtype,
                    onClick = { selectedDocType = dtype },
                    label = { Text(dtype) }
                )
            }
        }

        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
            Button(
                onClick = {
                    val perm = ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA)
                    if (perm == PackageManager.PERMISSION_GRANTED) launchCamera()
                    else cameraPermissionLauncher.launch(Manifest.permission.CAMERA)
                },
                modifier = Modifier.weight(1f).height(50.dp)
            ) {
                Icon(Icons.Default.CameraAlt, contentDescription = null)
                Spacer(Modifier.width(6.dp))
                Text("Scan Camera")
            }
            OutlinedButton(
                onClick = { filePickerLauncher.launch("*/*") },
                modifier = Modifier.weight(1f).height(50.dp)
            ) {
                Icon(Icons.Default.AttachFile, contentDescription = null)
                Spacer(Modifier.width(6.dp))
                Text("Pick File")
            }
        }

        if (uiState.isUploadingDoc) {
            LinearProgressIndicator(modifier = Modifier.fillMaxWidth())
        }
        if (!uiState.docStatusMessage.isNullOrBlank()) {
            Text(uiState.docStatusMessage, fontSize = 12.sp, color = TealDark, fontWeight = FontWeight.Bold)
        }

        if (uiState.patient.documents.isEmpty()) {
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = SlateBackground,
                border = BorderStroke(1.dp, SlateBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    "No medical documents uploaded yet. You may scan/pick a file or continue without documents.",
                    modifier = Modifier.padding(16.dp),
                    fontSize = 13.sp,
                    color = TextSecondary
                )
            }
        } else {
            uiState.patient.documents.forEach { doc ->
                DocumentSummaryCard(doc)
            }
        }

        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
            OutlinedButton(onClick = onBack, modifier = Modifier.weight(1f).height(50.dp)) { Text("Back") }
            Button(onClick = onNext, modifier = Modifier.weight(1f).height(50.dp)) { Text("Continue", fontWeight = FontWeight.Bold) }
        }
    }
}

@Composable
private fun DocumentSummaryCard(doc: MedicalDocument) {
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = WhiteSurface,
        border = BorderStroke(1.dp, SlateBorder),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text(doc.fileName, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                Text(doc.documentType, fontSize = 11.sp, color = TealPrimary, fontWeight = FontWeight.Bold)
            }
            if (doc.extractedText.isNotBlank()) {
                Text(doc.extractedText, fontSize = 12.sp, color = TextSecondary)
            }
            Text("Status: ${doc.processingState} • ${doc.verificationStatus}", fontSize = 11.sp, color = AyushAmber)
        }
    }
}

@Composable
fun TimelineStepScreen(
    patient: PatientRecord,
    onNext: () -> Unit,
    onBack: () -> Unit
) {
    var selectedEvent by remember { mutableStateOf<MedicalTimelineEvent?>(patient.timeline.firstOrNull()) }

    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Text("Patient Story → Clinical Timeline", fontSize = 20.sp, fontWeight = FontWeight.Black)
        Text("Tap any milestone to inspect its clinical details.", fontSize = 13.sp, color = TextSecondary)

        if (patient.timeline.isEmpty()) {
            Text("Current intake will establish your initial clinical timeline event.", fontSize = 13.sp, color = TextSecondary)
        } else {
            patient.timeline.forEach { event ->
                Surface(
                    onClick = { selectedEvent = event },
                    shape = RoundedCornerShape(16.dp),
                    color = if (selectedEvent?.id == event.id) TealSurface else WhiteSurface,
                    border = BorderStroke(1.dp, if (selectedEvent?.id == event.id) TealPrimary else SlateBorder),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(event.title, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                            Text(event.date, fontSize = 12.sp, color = TealDark, fontWeight = FontWeight.Bold)
                        }
                        Text("${event.category} • ${event.facility}", fontSize = 11.sp, color = TextSecondary)
                        if (selectedEvent?.id == event.id) {
                            Spacer(Modifier.height(6.dp))
                            Text(event.summary, fontSize = 13.sp, color = TextPrimary)
                        }
                    }
                }
            }
        }

        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
            OutlinedButton(onClick = onBack, modifier = Modifier.weight(1f).height(50.dp)) { Text("Back") }
            Button(onClick = onNext, modifier = Modifier.weight(1f).height(50.dp)) { Text("Review & Submit", fontWeight = FontWeight.Bold) }
        }
    }
}

@Composable
fun ReviewSummaryStepScreen(
    uiState: PatientUiState,
    viewModel: PatientViewModel,
    onBack: () -> Unit
) {
    val patient = uiState.patient
    val completeness = ClinicalCompletenessCalculator.calculate(patient)

    LaunchedEffect(Unit) {
        if (patient.aiGeneratedSummary.isBlank()) {
            viewModel.generateSummary()
        }
    }

    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Text("Clinical History Review & Submit", fontSize = 20.sp, fontWeight = FontWeight.Black)

        // Completeness Indicator
        Surface(
            shape = RoundedCornerShape(16.dp),
            color = WhiteSurface,
            border = BorderStroke(1.dp, SlateBorder),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Clinical History Completeness", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                    Text("${completeness.percentage}% Complete", fontWeight = FontWeight.Black, color = TealPrimary)
                }
                LinearProgressIndicator(progress = { completeness.percentage / 100f }, modifier = Modifier.fillMaxWidth())
                if (completeness.missingFields.isNotEmpty()) {
                    Text("Missing: ${completeness.missingFields.joinToString(", ")}", fontSize = 11.sp, color = TextSecondary)
                }
            }
        }

        AiDraftDisclaimerBanner()

        if (uiState.isAiLoading) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                CircularProgressIndicator(modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(8.dp))
                Text("Generating structured physician-ready draft...")
            }
        }

        OutlinedTextField(
            value = patient.aiGeneratedSummary,
            onValueChange = { txt -> viewModel.updatePatient { it.copy(aiGeneratedSummary = txt) } },
            label = { Text("Structured Clinical Summary (Editable Draft)") },
            minLines = 6,
            modifier = Modifier.fillMaxWidth()
        )

        if (!uiState.errorMessage.isNullOrBlank()) {
            Text(uiState.errorMessage, color = UrgentRed, fontSize = 12.sp, fontWeight = FontWeight.Bold)
        }

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
            OutlinedButton(onClick = { viewModel.goToStep(IntakeStep.HISTORY) }, modifier = Modifier.weight(1f)) {
                Text("Edit")
            }
            OutlinedButton(onClick = { viewModel.persistDraft() }, modifier = Modifier.weight(1f)) {
                Text("Save Draft")
            }
        }

        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
            OutlinedButton(onClick = onBack, modifier = Modifier.weight(1f).height(50.dp)) { Text("Back") }
            Button(
                onClick = { viewModel.submitFinalIntake() },
                enabled = !uiState.isSubmitting,
                modifier = Modifier.weight(1f).height(50.dp)
            ) {
                if (uiState.isSubmitting) {
                    CircularProgressIndicator(modifier = Modifier.size(18.dp), color = Color.White)
                } else {
                    Text("Submit Intake", fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

@Composable
fun CompleteStepScreen(
    patient: PatientRecord,
    onReturnDashboard: () -> Unit,
    onOpenStory: () -> Unit
) {
    Column(
        modifier = Modifier.fillMaxWidth().padding(vertical = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Icon(Icons.Default.CheckCircle, contentDescription = null, tint = SuccessGreen, modifier = Modifier.size(64.dp))
        Text("Intake Completed Successfully!", fontSize = 22.sp, fontWeight = FontWeight.Black)
        Text(
            "Your medical history has been prepared for your doctor.",
            fontSize = 14.sp,
            color = TextSecondary
        )

        Surface(
            shape = RoundedCornerShape(24.dp),
            color = TealSurface,
            border = BorderStroke(2.dp, TealPrimary),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                modifier = Modifier.padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text("OPD QUEUE TOKEN", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = TealDark)
                Text(
                    "#${patient.tokenNumber.ifBlank { "K-101" }}",
                    fontSize = 42.sp,
                    fontWeight = FontWeight.Black,
                    color = TealDark
                )
                Text("${patient.department} • Status: ${patient.status}", fontSize = 13.sp, fontWeight = FontWeight.Bold)
            }
        }

        OutlinedButton(
            onClick = onOpenStory,
            modifier = Modifier.fillMaxWidth().height(48.dp)
        ) {
            Icon(Icons.Default.Timeline, contentDescription = null)
            Spacer(Modifier.width(8.dp))
            Text("View My Patient Story")
        }

        Button(
            onClick = onReturnDashboard,
            modifier = Modifier.fillMaxWidth().height(52.dp),
            shape = RoundedCornerShape(14.dp)
        ) {
            Text("Return to Patient Dashboard", fontWeight = FontWeight.Bold)
        }
    }
}
