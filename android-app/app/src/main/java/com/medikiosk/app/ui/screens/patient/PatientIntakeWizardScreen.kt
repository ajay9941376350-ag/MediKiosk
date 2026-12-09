package com.medikiosk.app.ui.screens.patient

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.medikiosk.app.ui.components.RedFlagAlertBanner
import com.medikiosk.app.ui.theme.TealPrimary
import com.medikiosk.app.ui.theme.TextSecondary
import com.medikiosk.app.ui.viewmodel.IntakeStep
import com.medikiosk.app.ui.viewmodel.PatientViewModel
import com.medikiosk.app.util.SpeechHelper

@Composable
fun PatientIntakeWizardScreen(
    viewModel: PatientViewModel,
    speechHelper: SpeechHelper,
    onLanguageSelected: (String) -> Unit,
    onReturnDashboard: () -> Unit,
    onOpenStory: () -> Unit
) {
    val uiState by viewModel.uiState.collectAsState()
    val scrollState = rememberScrollState()
    val steps = IntakeStep.entries
    val progress = (steps.indexOf(uiState.currentStep) + 1).toFloat() / steps.size

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(scrollState)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Step Progress Header
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(
                "Step: ${uiState.currentStep.label}",
                fontWeight = FontWeight.ExtraBold,
                fontSize = 13.sp,
                color = TealPrimary
            )
            Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                TextButton(onClick = { viewModel.persistDraft() }) {
                    Text("Save Draft", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
                TextButton(onClick = onReturnDashboard) {
                    Text("Cancel", fontSize = 12.sp, color = TextSecondary)
                }
            }
        }
        LinearProgressIndicator(progress = { progress }, modifier = Modifier.fillMaxWidth(), color = TealPrimary)

        if (!uiState.draftSavedNotice.isNullOrBlank()) {
            Text(uiState.draftSavedNotice!!, fontSize = 11.sp, color = TextSecondary)
        }

        if (uiState.activeRedFlag != null) {
            RedFlagAlertBanner(reason = uiState.activeRedFlag!!.reason)
        }

        when (uiState.currentStep) {
            IntakeStep.IDENTIFY -> IdentifyStepScreen(
                patient = uiState.patient,
                onUpdate = viewModel::updatePatient,
                onNext = viewModel::nextStep
            )
            IntakeStep.CONSENT -> ConsentStepScreen(
                patient = uiState.patient,
                speechHelper = speechHelper,
                onUpdate = viewModel::updatePatient,
                onNext = viewModel::nextStep,
                onBack = viewModel::previousStep
            )
            IntakeStep.LANGUAGE -> LanguageStepScreen(
                currentLanguage = uiState.patient.preferredLanguage,
                speechHelper = speechHelper,
                onSelectLanguage = { code ->
                    onLanguageSelected(code)
                    viewModel.updatePatient { it.copy(preferredLanguage = code) }
                },
                onNext = viewModel::nextStep,
                onBack = viewModel::previousStep
            )
            IntakeStep.HISTORY -> HistoryStepScreen(
                uiState = uiState,
                viewModel = viewModel,
                speechHelper = speechHelper,
                onNext = viewModel::nextStep,
                onBack = viewModel::previousStep
            )
            IntakeStep.AYUSH -> AyushStepScreen(
                patient = uiState.patient,
                onUpdate = viewModel::updatePatient,
                onNext = viewModel::nextStep,
                onBack = viewModel::previousStep
            )
            IntakeStep.DOCUMENTS -> DocumentsStepScreen(
                uiState = uiState,
                viewModel = viewModel,
                onNext = viewModel::nextStep,
                onBack = viewModel::previousStep
            )
            IntakeStep.TIMELINE -> TimelineStepScreen(
                patient = uiState.patient,
                onNext = viewModel::nextStep,
                onBack = viewModel::previousStep
            )
            IntakeStep.REVIEW -> ReviewSummaryStepScreen(
                uiState = uiState,
                viewModel = viewModel,
                onBack = viewModel::previousStep
            )
            IntakeStep.COMPLETE -> CompleteStepScreen(
                patient = uiState.patient,
                onReturnDashboard = onReturnDashboard,
                onOpenStory = onOpenStory
            )
        }
    }
}
