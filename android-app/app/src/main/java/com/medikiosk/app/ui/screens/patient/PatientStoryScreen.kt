package com.medikiosk.app.ui.screens.patient

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.medikiosk.app.data.model.PatientRecord
import com.medikiosk.app.ui.components.AiDraftDisclaimerBanner
import com.medikiosk.app.ui.theme.*

@Composable
fun PatientStoryScreen(
    patient: PatientRecord,
    onBack: () -> Unit
) {
    val scroll = rememberScrollState()
    val hasAlerts = patient.alerts.isNotEmpty()
    val isVerified = patient.physicianConfirmedHistory || patient.status == "Consultation Completed"

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(scroll)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Signature Clinical Narrative Hero
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = Color(0xFF0F172A),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    "PATIENT STORY • CLINICAL JOURNEY",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Black,
                    color = Color(0xFF5EEAD4)
                )
                Text(
                    "${patient.demographics.name.ifBlank { "Patient" }}'s Health Journey",
                    fontSize = 22.sp,
                    fontWeight = FontWeight.Black,
                    color = Color.White
                )
                Text(
                    "Token #${patient.tokenNumber.ifBlank { "NEW" }} • ${patient.demographics.age}Y • ${patient.demographics.gender} • ${patient.department}",
                    fontSize = 12.sp,
                    color = Color(0xFFCBD5E1)
                )
            }
        }

        // 6-Stage Visual Clinical Journey Flow
        StoryStageCard(
            step = 1,
            title = "Patient Concern",
            detail = patient.chiefComplaint.primaryComplaint.ifBlank { "Awaiting primary complaint entry" },
            color = TealPrimary
        )
        StoryStageCard(
            step = 2,
            title = "Symptoms & Intensity",
            detail = "Duration: ${patient.chiefComplaint.duration} • Severity: ${patient.chiefComplaint.severity}/10" +
                if (patient.chiefComplaint.associatedSymptoms.isNotEmpty())
                    "\nAssociated: ${patient.chiefComplaint.associatedSymptoms.joinToString(", ")}" else "",
            color = BlueAccent
        )
        StoryStageCard(
            step = 3,
            title = "Relevant History",
            detail = "Conditions: ${patient.pastMedicalHistory.joinToString { it.condition }.ifBlank { "None reported" }}\n" +
                "Medications: ${patient.currentMedications.joinToString { "${it.medicineName} ${it.dosage}" }.ifBlank { "None" }}\n" +
                "Allergies: ${patient.allergies.joinToString { it.allergen }.ifBlank { "No known allergies" }}",
            color = TealDark
        )
        StoryStageCard(
            step = 4,
            title = "Previous Evidence",
            detail = if (patient.documents.isEmpty()) "No prior records uploaded yet"
            else "${patient.documents.size} document(s): " + patient.documents.joinToString { "${it.documentType} (${it.fileName})" },
            color = AyushAmber
        )
        StoryStageCard(
            step = 5,
            title = "Safety Screening",
            detail = if (hasAlerts) patient.alerts.joinToString("\n") { "[${it.priority}] ${it.description}" }
            else "No urgent red-flag safety triggers active.",
            color = if (hasAlerts) UrgentRed else SuccessGreen
        )
        StoryStageCard(
            step = 6,
            title = "Doctor Review",
            detail = if (isVerified) "Confirmed by attending physician." else "Pending physician review and verification.",
            color = if (isVerified) SuccessGreen else TextSecondary
        )

        AiDraftDisclaimerBanner()

        Button(
            onClick = onBack,
            modifier = Modifier.fillMaxWidth().height(48.dp),
            shape = RoundedCornerShape(14.dp)
        ) {
            Text("Close Patient Story", fontWeight = FontWeight.Bold)
        }
    }
}

@Composable
private fun StoryStageCard(
    step: Int,
    title: String,
    detail: String,
    color: Color
) {
    Surface(
        shape = RoundedCornerShape(18.dp),
        color = WhiteSurface,
        border = BorderStroke(1.dp, SlateBorder),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(modifier = Modifier.padding(16.dp), verticalAlignment = Alignment.Top) {
            Box(
                modifier = Modifier
                    .size(30.dp)
                    .clip(CircleShape)
                    .background(color),
                contentAlignment = Alignment.Center
            ) {
                Text("$step", color = Color.White, fontWeight = FontWeight.Black, fontSize = 13.sp)
            }
            Spacer(Modifier.width(12.dp))
            Column {
                Text(title, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = TextPrimary)
                Spacer(Modifier.height(4.dp))
                Text(detail, fontSize = 13.sp, color = TextSecondary, lineHeight = 18.sp)
            }
        }
    }
}
