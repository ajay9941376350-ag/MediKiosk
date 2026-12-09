package com.medikiosk.app.ui.screens.patient

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.medikiosk.app.data.model.PatientRecord
import com.medikiosk.app.ui.theme.*
import com.medikiosk.app.util.ClinicalCompletenessCalculator

@Composable
fun PatientDashboardScreen(
    patient: PatientRecord,
    isLoading: Boolean,
    errorMessage: String?,
    onRetry: () -> Unit,
    onStartOrResumeHistory: () -> Unit,
    onUploadDocument: () -> Unit,
    onViewSummary: () -> Unit,
    onOpenPatientStory: () -> Unit,
    onStartNewSession: () -> Unit
) {
    val completeness = ClinicalCompletenessCalculator.calculate(patient)
    val scrollState = rememberScrollState()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(scrollState)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        if (isLoading) {
            LinearProgressIndicator(modifier = Modifier.fillMaxWidth(), color = TealPrimary)
        }

        if (!errorMessage.isNullOrBlank()) {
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
                    Text(errorMessage, color = UrgentRed, fontSize = 12.sp, modifier = Modifier.weight(1f))
                    TextButton(onClick = onRetry) { Text("Retry") }
                }
            }
        }

        // Patient Identity & Token Hero Card
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = WhiteSurface,
            border = BorderStroke(1.dp, SlateBorder),
            shadowElevation = 2.dp,
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(
                            patient.demographics.name.ifBlank { "Patient Intake Session" },
                            fontSize = 20.sp,
                            fontWeight = FontWeight.Black,
                            color = TextPrimary
                        )
                        Text(
                            "Code: ${patient.patientCode.ifBlank { "DRAFT" }} • ${patient.department}",
                            fontSize = 12.sp,
                            color = TextSecondary
                        )
                    }
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = TealSurface,
                        border = BorderStroke(1.dp, TealPrimary.copy(alpha = 0.4f))
                    ) {
                        Column(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Text("TOKEN", fontSize = 9.sp, fontWeight = FontWeight.Bold, color = TealDark)
                            Text(
                                "#${patient.tokenNumber.ifBlank { "NEW" }}",
                                fontSize = 16.sp,
                                fontWeight = FontWeight.Black,
                                color = TealDark
                            )
                        }
                    }
                }

                HorizontalDivider(color = SlateBorder)

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    InfoMiniMetric("Status", patient.status)
                    InfoMiniMetric("Language", patient.preferredLanguage.uppercase())
                    InfoMiniMetric("Documents", "${patient.documents.size} Files")
                }

                // Dynamic Clinical Readiness / Completeness Bar
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("Clinical History Completeness", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        Text("${completeness.percentage}% Complete", fontSize = 12.sp, fontWeight = FontWeight.Black, color = TealPrimary)
                    }
                    LinearProgressIndicator(
                        progress = { completeness.percentage / 100f },
                        modifier = Modifier.fillMaxWidth().height(8.dp),
                        color = TealPrimary,
                        trackColor = SlateBorder
                    )
                    if (completeness.missingFields.isNotEmpty()) {
                        Text(
                            "Missing: ${completeness.missingFields.take(3).joinToString(", ")}",
                            fontSize = 11.sp,
                            color = TextSecondary
                        )
                    }
                }
            }
        }

        // 4 Primary Patient Actions
        Text("Patient Intake Actions", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)

        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            ActionGridCard(
                title = "Start / Resume History",
                subtitle = "Voice & touch interview",
                icon = Icons.Default.Mic,
                accentColor = TealPrimary,
                modifier = Modifier.weight(1f),
                onClick = onStartOrResumeHistory
            )
            ActionGridCard(
                title = "Upload Document",
                subtitle = "Camera or PDF/image OCR",
                icon = Icons.Default.UploadFile,
                accentColor = BlueAccent,
                modifier = Modifier.weight(1f),
                onClick = onUploadDocument
            )
        }

        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            ActionGridCard(
                title = "View Summary",
                subtitle = "Review clinical draft",
                icon = Icons.Default.Description,
                accentColor = TealDark,
                modifier = Modifier.weight(1f),
                onClick = onViewSummary
            )
            ActionGridCard(
                title = "Patient Story",
                subtitle = "Visual health journey",
                icon = Icons.Default.Timeline,
                accentColor = AyushAmber,
                modifier = Modifier.weight(1f),
                onClick = onOpenPatientStory
            )
        }

        OutlinedButton(
            onClick = onStartNewSession,
            modifier = Modifier.fillMaxWidth().height(48.dp),
            shape = RoundedCornerShape(14.dp)
        ) {
            Icon(Icons.Default.AddCircleOutline, contentDescription = null)
            Spacer(Modifier.width(8.dp))
            Text("Start Fresh Intake Session", fontWeight = FontWeight.Bold)
        }
    }
}

@Composable
private fun InfoMiniMetric(label: String, value: String) {
    Column {
        Text(label, fontSize = 10.sp, color = TextSecondary, fontWeight = FontWeight.Bold)
        Text(value, fontSize = 13.sp, color = TextPrimary, fontWeight = FontWeight.Bold)
    }
}

@Composable
private fun ActionGridCard(
    title: String,
    subtitle: String,
    icon: ImageVector,
    accentColor: Color,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    Surface(
        onClick = onClick,
        modifier = modifier.heightIn(min = 120.dp),
        shape = RoundedCornerShape(20.dp),
        color = WhiteSurface,
        border = BorderStroke(1.dp, SlateBorder),
        shadowElevation = 1.dp
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Surface(
                shape = RoundedCornerShape(12.dp),
                color = accentColor.copy(alpha = 0.12f),
                modifier = Modifier.size(40.dp)
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(icon, contentDescription = null, tint = accentColor)
                }
            }
            Spacer(Modifier.height(10.dp))
            Text(title, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = TextPrimary)
            Text(subtitle, fontSize = 11.sp, color = TextSecondary)
        }
    }
}
