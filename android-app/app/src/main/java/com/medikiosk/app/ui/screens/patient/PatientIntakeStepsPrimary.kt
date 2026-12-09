package com.medikiosk.app.ui.screens.patient

import android.Manifest
import android.content.pm.PackageManager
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
import com.medikiosk.app.data.model.*
import com.medikiosk.app.ui.components.AiDraftDisclaimerBanner
import com.medikiosk.app.ui.theme.*
import com.medikiosk.app.ui.viewmodel.PatientUiState
import com.medikiosk.app.ui.viewmodel.PatientViewModel
import com.medikiosk.app.util.LocalizationHelper
import com.medikiosk.app.util.SpeechHelper
import kotlin.math.roundToInt

@Composable
fun IdentifyStepScreen(
    patient: PatientRecord,
    onUpdate: ((PatientRecord) -> PatientRecord) -> Unit,
    onNext: () -> Unit
) {
    val departments = listOf(
        "General Medicine",
        "Cardiology",
        "AYUSH / Ayurveda",
        "Pulmonology",
        "Orthopedics",
        "Pediatrics"
    )
    var nameError by remember { mutableStateOf(false) }

    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Text("Patient Registration & Identification", fontSize = 20.sp, fontWeight = FontWeight.Black)
        Text(
            "Enter patient details to start clinical history collection.",
            fontSize = 13.sp,
            color = TextSecondary
        )

        OutlinedTextField(
            value = patient.demographics.name,
            onValueChange = { valTxt ->
                nameError = false
                onUpdate { it.copy(demographics = it.demographics.copy(name = valTxt)) }
            },
            label = { Text("Full Name *") },
            isError = nameError,
            modifier = Modifier.fillMaxWidth()
        )

        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
            OutlinedTextField(
                value = patient.demographics.age.toString(),
                onValueChange = { v ->
                    val parsed = v.toIntOrNull() ?: 30
                    onUpdate { it.copy(demographics = it.demographics.copy(age = parsed)) }
                },
                label = { Text("Age") },
                modifier = Modifier.weight(1f)
            )
            OutlinedTextField(
                value = patient.demographics.phone,
                onValueChange = { v ->
                    onUpdate { it.copy(demographics = it.demographics.copy(phone = v)) }
                },
                label = { Text("Phone Number") },
                modifier = Modifier.weight(2f)
            )
        }

        Text("Gender", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = TextSecondary)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("Male", "Female", "Other").forEach { g ->
                FilterChip(
                    selected = patient.demographics.gender == g,
                    onClick = { onUpdate { it.copy(demographics = it.demographics.copy(gender = g)) } },
                    label = { Text(g) }
                )
            }
        }

        Text("Department", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = TextSecondary)
        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            items(departments) { dept ->
                FilterChip(
                    selected = patient.department == dept,
                    onClick = {
                        onUpdate {
                            it.copy(
                                department = dept,
                                demographics = it.demographics.copy(department = dept),
                                ayushHistory = if (dept.contains("AYUSH")) {
                                    (it.ayushHistory ?: AyushHistory()).copy(isAyushMode = true)
                                } else it.ayushHistory
                            )
                        }
                    },
                    label = { Text(dept) }
                )
            }
        }

        OutlinedTextField(
            value = patient.demographics.abhaDemoId,
            onValueChange = { v ->
                onUpdate { it.copy(demographics = it.demographics.copy(abhaDemoId = v)) }
            },
            label = { Text("ABHA / Hospital ID (Optional)") },
            modifier = Modifier.fillMaxWidth()
        )

        Button(
            onClick = {
                if (patient.demographics.name.isBlank()) {
                    nameError = true
                } else {
                    onNext()
                }
            },
            modifier = Modifier.fillMaxWidth().height(52.dp),
            shape = RoundedCornerShape(14.dp)
        ) {
            Text(LocalizationHelper.t(patient.preferredLanguage, "next"), fontWeight = FontWeight.Bold)
        }
    }
}

@Composable
fun ConsentStepScreen(
    patient: PatientRecord,
    speechHelper: SpeechHelper,
    onUpdate: ((PatientRecord) -> PatientRecord) -> Unit,
    onNext: () -> Unit,
    onBack: () -> Unit
) {
    val lang = patient.preferredLanguage
    val explanation = if (lang == "ta") {
        "உங்கள் மருத்துவருக்கு சுருக்கத்தை வழங்க முந்தைய ஆவணங்கள் மற்றும் மருத்துவ வரலாறு சேகரிக்கப்படும். இது தானாக நோய் கண்டறிதல் செய்யாது."
    } else {
        "ClinIQ (MediKiosk) collects your medical history and prior clinical documents to prepare a structured summary for your doctor. This system does not make autonomous diagnoses or prescribe medication."
    }

    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Text("Patient Consent & Privacy", fontSize = 20.sp, fontWeight = FontWeight.Black)

        Surface(
            shape = RoundedCornerShape(16.dp),
            color = TealSurface,
            border = BorderStroke(1.dp, TealPrimary.copy(alpha = 0.4f))
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(explanation, fontSize = 14.sp, lineHeight = 20.sp)
                OutlinedButton(onClick = { speechHelper.speak(explanation, lang) }) {
                    Icon(Icons.Default.VolumeUp, contentDescription = null)
                    Spacer(Modifier.width(8.dp))
                    Text("Listen to Audio Explanation")
                }
            }
        }

        Surface(
            onClick = { onUpdate { it.copy(consentGiven = !it.consentGiven) } },
            shape = RoundedCornerShape(16.dp),
            color = if (patient.consentGiven) TealSurface else WhiteSurface,
            border = BorderStroke(2.dp, if (patient.consentGiven) TealPrimary else SlateBorder)
        ) {
            Row(
                modifier = Modifier.padding(16.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Checkbox(
                    checked = patient.consentGiven,
                    onCheckedChange = { checked -> onUpdate { it.copy(consentGiven = checked) } }
                )
                Spacer(Modifier.width(8.dp))
                Text(
                    "I understand and provide my informed consent for pre-consultation history organization.",
                    fontWeight = FontWeight.Bold,
                    fontSize = 14.sp
                )
            }
        }

        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
            OutlinedButton(onClick = onBack, modifier = Modifier.weight(1f).height(50.dp)) {
                Text(LocalizationHelper.t(lang, "back"))
            }
            Button(
                onClick = onNext,
                enabled = patient.consentGiven,
                modifier = Modifier.weight(1f).height(50.dp)
            ) {
                Text(LocalizationHelper.t(lang, "next"), fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
fun LanguageStepScreen(
    currentLanguage: String,
    speechHelper: SpeechHelper,
    onSelectLanguage: (String) -> Unit,
    onNext: () -> Unit,
    onBack: () -> Unit
) {
    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Text("Select Preferred Language", fontSize = 20.sp, fontWeight = FontWeight.Black)
        Text("Choose Tamil, English, or another regional language.", fontSize = 13.sp, color = TextSecondary)

        LocalizationHelper.supportedLanguages.forEach { lang ->
            val selected = lang.code == currentLanguage
            Surface(
                onClick = {
                    onSelectLanguage(lang.code)
                    speechHelper.speak(lang.greeting, lang.code)
                },
                shape = RoundedCornerShape(16.dp),
                color = if (selected) TealSurface else WhiteSurface,
                border = BorderStroke(if (selected) 2.dp else 1.dp, if (selected) TealPrimary else SlateBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(lang.nativeName, fontSize = 18.sp, fontWeight = FontWeight.ExtraBold)
                        Text(lang.englishName, fontSize = 12.sp, color = TextSecondary)
                    }
                    if (selected) {
                        Icon(Icons.Default.CheckCircle, contentDescription = null, tint = TealPrimary)
                    } else {
                        Icon(Icons.Default.VolumeUp, contentDescription = null, tint = TextSecondary)
                    }
                }
            }
        }

        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
            OutlinedButton(onClick = onBack, modifier = Modifier.weight(1f).height(50.dp)) {
                Text(LocalizationHelper.t(currentLanguage, "back"))
            }
            Button(onClick = onNext, modifier = Modifier.weight(1f).height(50.dp)) {
                Text(LocalizationHelper.t(currentLanguage, "next"), fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
fun HistoryStepScreen(
    uiState: PatientUiState,
    viewModel: PatientViewModel,
    speechHelper: SpeechHelper,
    onNext: () -> Unit,
    onBack: () -> Unit
) {
    val context = LocalContext.current
    val patient = uiState.patient
    val lang = patient.preferredLanguage
    var textInput by remember { mutableStateOf("") }
    var activeSubTab by remember { mutableIntStateOf(0) } // 0: Interview, 1: Meds/Allergies, 2: Lifestyle/PMH
    var newMedName by remember { mutableStateOf("") }
    var newMedDose by remember { mutableStateOf("") }
    var newAllergen by remember { mutableStateOf("") }
    var newCondition by remember { mutableStateOf("") }
    var newSurgery by remember { mutableStateOf("") }
    var newSurgeryYear by remember { mutableStateOf("") }
    var newFamilyRelation by remember { mutableStateOf("") }
    var newFamilyCondition by remember { mutableStateOf("") }

    val micPermissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) {
            viewModel.setVoiceMode(true)
            speechHelper.startListening(
                langCode = lang,
                onResult = { spoken -> viewModel.sendPatientMessage(spoken) },
                onError = { err -> viewModel.setMicError(err) },
                onListeningChanged = { listening -> viewModel.setListening(listening) }
            )
        } else {
            viewModel.setMicError("Microphone unavailable. Continue with touch or text.")
        }
    }

    val startVoiceInput = {
        val perm = ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO)
        if (perm == PackageManager.PERMISSION_GRANTED) {
            viewModel.setVoiceMode(true)
            speechHelper.startListening(
                langCode = lang,
                onResult = { spoken -> viewModel.sendPatientMessage(spoken) },
                onError = { err -> viewModel.setMicError(err) },
                onListeningChanged = { listening -> viewModel.setListening(listening) }
            )
        } else {
            micPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
        }
    }

    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        // Mode switcher: Voice vs Touch
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
            FilterChip(
                selected = !uiState.isVoiceMode,
                onClick = { viewModel.setVoiceMode(false) },
                label = { Text(LocalizationHelper.t(lang, "touch_mode")) },
                leadingIcon = { Icon(Icons.Default.TouchApp, contentDescription = null) }
            )
            FilterChip(
                selected = uiState.isVoiceMode,
                onClick = startVoiceInput,
                label = { Text(LocalizationHelper.t(lang, "voice_mode")) },
                leadingIcon = { Icon(Icons.Default.Mic, contentDescription = null) }
            )
        }

        if (!uiState.micStatusMessage.isNullOrBlank()) {
            Surface(
                shape = RoundedCornerShape(12.dp),
                color = AyushAmberBg,
                border = BorderStroke(1.dp, AyushAmber),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    uiState.micStatusMessage,
                    modifier = Modifier.padding(12.dp),
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF92400E)
                )
            }
        }

        TabRow(selectedTabIndex = activeSubTab) {
            Tab(selected = activeSubTab == 0, onClick = { activeSubTab = 0 }, text = { Text("Interview") })
            Tab(selected = activeSubTab == 1, onClick = { activeSubTab = 1 }, text = { Text("Meds & Allergy") })
            Tab(selected = activeSubTab == 2, onClick = { activeSubTab = 2 }, text = { Text("PMH & Life") })
        }

        if (activeSubTab == 0) {
            // Conversational AI messages
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = WhiteSurface,
                border = BorderStroke(1.dp, SlateBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    uiState.messages.forEach { msg ->
                        val isPatient = msg.sender == "patient"
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = if (isPatient) TealPrimary else SlateBackground,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(
                                text = msg.text,
                                color = if (isPatient) Color.White else TextPrimary,
                                fontSize = 14.sp,
                                modifier = Modifier.padding(12.dp)
                            )
                        }
                    }
                    if (uiState.isAiLoading) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            CircularProgressIndicator(modifier = Modifier.size(16.dp), strokeWidth = 2.dp)
                            Spacer(Modifier.width(8.dp))
                            Text("Preparing follow-up question...", fontSize = 12.sp, color = TextSecondary)
                        }
                    }
                }
            }

            // Touch answer chips
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(uiState.touchOptions) { option ->
                    SuggestionChip(
                        onClick = { viewModel.sendPatientMessage(option) },
                        label = { Text(option, fontSize = 13.sp) }
                    )
                }
            }

            // Text / Voice input bar
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                OutlinedTextField(
                    value = textInput,
                    onValueChange = { textInput = it },
                    placeholder = { Text("Describe symptoms or tap a chip...") },
                    modifier = Modifier.weight(1f)
                )
                IconButton(onClick = startVoiceInput) {
                    Icon(
                        if (uiState.isListening) Icons.Default.GraphicEq else Icons.Default.Mic,
                        contentDescription = "Voice Input",
                        tint = if (uiState.isListening) UrgentRed else TealPrimary
                    )
                }
                Button(
                    onClick = {
                        if (textInput.isNotBlank()) {
                            viewModel.sendPatientMessage(textInput.trim())
                            textInput = ""
                        }
                    }
                ) {
                    Icon(Icons.Default.Send, contentDescription = "Send")
                }
            }

            // Pain Scale Slider & Body Location
            Text(
                "Severity / Pain Scale: ${patient.chiefComplaint.severity} / 10",
                fontWeight = FontWeight.Bold,
                fontSize = 13.sp
            )
            Slider(
                value = patient.chiefComplaint.severity.toFloat(),
                onValueChange = { valFloat ->
                    viewModel.updatePatient {
                        it.copy(chiefComplaint = it.chiefComplaint.copy(severity = valFloat.roundToInt()))
                    }
                },
                valueRange = 1f..10f,
                steps = 8
            )

            Text("Body Location & Duration", fontWeight = FontWeight.Bold, fontSize = 13.sp)
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(listOf("Chest", "Head", "Abdomen", "Back / Joints", "Throat / Lungs", "Whole Body")) { loc ->
                    FilterChip(
                        selected = patient.chiefComplaint.location == loc,
                        onClick = {
                            viewModel.updatePatient {
                                it.copy(chiefComplaint = it.chiefComplaint.copy(location = loc))
                            }
                        },
                        label = { Text(loc) }
                    )
                }
            }

            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(listOf("Today", "2-3 days", "1 week", "1 month", "> 3 months")) { dur ->
                    FilterChip(
                        selected = patient.chiefComplaint.duration == dur,
                        onClick = {
                            viewModel.updatePatient {
                                it.copy(chiefComplaint = it.chiefComplaint.copy(duration = dur))
                            }
                        },
                        label = { Text(dur) }
                    )
                }
            }

            Text("Pain Character & Radiation", fontWeight = FontWeight.Bold, fontSize = 13.sp)
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(listOf("Sharp", "Dull", "Burning", "Crushing", "Throbbing", "Aching")) { ch ->
                    FilterChip(
                        selected = patient.chiefComplaint.painCharacter == ch,
                        onClick = {
                            viewModel.updatePatient {
                                it.copy(chiefComplaint = it.chiefComplaint.copy(painCharacter = ch))
                            }
                        },
                        label = { Text(ch) }
                    )
                }
            }
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(listOf("No radiation", "Left arm", "Jaw / Neck", "Back", "Legs")) { rad ->
                    FilterChip(
                        selected = patient.chiefComplaint.radiation == rad,
                        onClick = {
                            viewModel.updatePatient {
                                it.copy(chiefComplaint = it.chiefComplaint.copy(radiation = rad))
                            }
                        },
                        label = { Text(rad) }
                    )
                }
            }
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("Similar episodes in the past?", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                Switch(
                    checked = patient.chiefComplaint.previousEpisodes,
                    onCheckedChange = { checked ->
                        viewModel.updatePatient {
                            it.copy(chiefComplaint = it.chiefComplaint.copy(previousEpisodes = checked))
                        }
                    }
                )
            }
        } else if (activeSubTab == 1) {
            Text("Current Medications", fontWeight = FontWeight.Bold)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = newMedName,
                    onValueChange = { newMedName = it },
                    label = { Text("Medicine") },
                    modifier = Modifier.weight(1f)
                )
                OutlinedTextField(
                    value = newMedDose,
                    onValueChange = { newMedDose = it },
                    label = { Text("Dosage") },
                    modifier = Modifier.weight(1f)
                )
                Button(onClick = {
                    if (newMedName.isNotBlank()) {
                        viewModel.updatePatient {
                            it.copy(
                                currentMedications = it.currentMedications + MedicationItem(newMedName.trim(), newMedDose.trim(), "Daily"),
                                reviewOfSystems = it.reviewOfSystems + ("medicationsReviewed" to "yes")
                            )
                        }
                        newMedName = ""
                        newMedDose = ""
                    }
                }) { Text("Add") }
            }
            patient.currentMedications.forEach { med ->
                Text("• ${med.medicineName} ${med.dosage}", fontSize = 13.sp)
            }

            HorizontalDivider()
            Text("Allergies", fontWeight = FontWeight.Bold)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = newAllergen,
                    onValueChange = { newAllergen = it },
                    label = { Text("Allergen (e.g. Penicillin, Peanuts)") },
                    modifier = Modifier.weight(1f)
                )
                Button(onClick = {
                    if (newAllergen.isNotBlank()) {
                        viewModel.updatePatient {
                            it.copy(
                                allergies = it.allergies + AllergyItem(newAllergen.trim(), "Drug", "Reported reaction", "Moderate"),
                                reviewOfSystems = it.reviewOfSystems + ("allergiesReviewed" to "yes")
                            )
                        }
                        newAllergen = ""
                    }
                }) { Text("Add") }
            }
            patient.allergies.forEach { al ->
                Text("• ${al.allergen} (${al.severity})", fontSize = 13.sp, color = UrgentRed)
            }
        } else {
            Text("Past Medical History", fontWeight = FontWeight.Bold)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = newCondition,
                    onValueChange = { newCondition = it },
                    label = { Text("Condition (e.g. Diabetes, Hypertension)") },
                    modifier = Modifier.weight(1f)
                )
                Button(onClick = {
                    if (newCondition.isNotBlank()) {
                        viewModel.updatePatient {
                            it.copy(pastMedicalHistory = it.pastMedicalHistory + MedicalConditionItem(newCondition.trim(), 2))
                        }
                        newCondition = ""
                    }
                }) { Text("Add") }
            }
            patient.pastMedicalHistory.forEach { c ->
                Text("• ${c.condition}", fontSize = 13.sp)
            }

            HorizontalDivider()
            Text("Past Surgical History", fontWeight = FontWeight.Bold)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = newSurgery,
                    onValueChange = { newSurgery = it },
                    label = { Text("Procedure") },
                    modifier = Modifier.weight(2f)
                )
                OutlinedTextField(
                    value = newSurgeryYear,
                    onValueChange = { newSurgeryYear = it },
                    label = { Text("Year") },
                    modifier = Modifier.weight(1f)
                )
                Button(onClick = {
                    if (newSurgery.isNotBlank()) {
                        viewModel.updatePatient {
                            it.copy(
                                pastSurgicalHistory = it.pastSurgicalHistory + SurgicalHistoryItem(
                                    procedure = newSurgery.trim(),
                                    year = newSurgeryYear.trim().ifBlank { "Unknown" }
                                )
                            )
                        }
                        newSurgery = ""
                        newSurgeryYear = ""
                    }
                }) { Text("Add") }
            }
            patient.pastSurgicalHistory.forEach { s ->
                Text("• ${s.procedure} (${s.year})", fontSize = 13.sp)
            }

            HorizontalDivider()
            Text("Family History", fontWeight = FontWeight.Bold)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = newFamilyRelation,
                    onValueChange = { newFamilyRelation = it },
                    label = { Text("Relation") },
                    modifier = Modifier.weight(1f)
                )
                OutlinedTextField(
                    value = newFamilyCondition,
                    onValueChange = { newFamilyCondition = it },
                    label = { Text("Condition") },
                    modifier = Modifier.weight(2f)
                )
                Button(onClick = {
                    if (newFamilyRelation.isNotBlank() && newFamilyCondition.isNotBlank()) {
                        viewModel.updatePatient {
                            it.copy(
                                familyHistory = it.familyHistory + FamilyHistoryItem(
                                    relation = newFamilyRelation.trim(),
                                    condition = newFamilyCondition.trim()
                                ),
                                reviewOfSystems = it.reviewOfSystems + ("familyReviewed" to "yes")
                            )
                        }
                        newFamilyRelation = ""
                        newFamilyCondition = ""
                    }
                }) { Text("Add") }
            }
            patient.familyHistory.forEach { f ->
                Text("• ${f.relation}: ${f.condition}", fontSize = 13.sp)
            }

            HorizontalDivider()
            Text("Lifestyle & Personal Habits", fontWeight = FontWeight.Bold)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("Vegetarian", "Mixed", "Vegan").forEach { diet ->
                    FilterChip(
                        selected = patient.personalHistory.diet == diet,
                        onClick = {
                            viewModel.updatePatient {
                                it.copy(
                                    personalHistory = it.personalHistory.copy(diet = diet),
                                    reviewOfSystems = it.reviewOfSystems + ("familyReviewed" to "yes")
                                )
                            }
                        },
                        label = { Text(diet) }
                    )
                }
            }
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("Smoking", fontSize = 13.sp)
                Switch(
                    checked = patient.personalHistory.smoking,
                    onCheckedChange = { checked ->
                        viewModel.updatePatient {
                            it.copy(personalHistory = it.personalHistory.copy(smoking = checked))
                        }
                    }
                )
            }
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("Alcohol Use", fontSize = 13.sp)
                Switch(
                    checked = patient.personalHistory.alcohol,
                    onCheckedChange = { checked ->
                        viewModel.updatePatient {
                            it.copy(personalHistory = it.personalHistory.copy(alcohol = checked))
                        }
                    }
                )
            }
        }

        AiDraftDisclaimerBanner()

        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
            OutlinedButton(onClick = onBack, modifier = Modifier.weight(1f).height(50.dp)) {
                Text(LocalizationHelper.t(lang, "back"))
            }
            Button(onClick = onNext, modifier = Modifier.weight(1f).height(50.dp)) {
                Text(LocalizationHelper.t(lang, "next"), fontWeight = FontWeight.Bold)
            }
        }
    }
}
