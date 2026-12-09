package com.medikiosk.app.util

import com.medikiosk.app.data.model.PatientRecord
import com.medikiosk.app.data.model.RedFlagAlert

object RedFlagEngine {

    data class SafetyEvaluation(
        val hasRedFlag: Boolean,
        val triggeredRule: String,
        val reason: String,
        val priority: String
    )

    private val rules = listOf(
        Triple(
            "CARDIAC_CHEST_BREATHING",
            Regex("(chest|heart|மார்பு).*(breath|sweat|arm|jaw|crushing|tight|மூச்சு)", RegexOption.IGNORE_CASE),
            "Severe chest discomfort with breathing difficulty or radiation"
        ),
        Triple(
            "NEURO_STROKE_DEFICIT",
            Regex("(sudden weakness|face droop|slurred speech|speech difficulty|paralysis|பக்கவாதம்)", RegexOption.IGNORE_CASE),
            "Sudden weakness or speech difficulty"
        ),
        Triple(
            "RESPIRATORY_DISTRESS",
            Regex("(severe breathing|gasping|stridor|bluish lips|cannot breathe|கடுமையான மூச்சுத்திணறல்)", RegexOption.IGNORE_CASE),
            "Severe breathing difficulty"
        ),
        Triple(
            "SYNCOPAL_EPISODE",
            Regex("(fainted|unconscious|syncope|collapsed|loss of consciousness|மயக்கம்)", RegexOption.IGNORE_CASE),
            "Loss of consciousness"
        ),
        Triple(
            "SEVERE_ALLERGY_ANAPHYLAXIS",
            Regex("(anaphylaxis|throat swelling|unable to swallow|tongue swelling)", RegexOption.IGNORE_CASE),
            "Severe allergic reaction symptoms"
        )
    )

    fun evaluate(complaint: String, symptoms: List<String>, severity: Int): SafetyEvaluation {
        val combined = "$complaint ${symptoms.joinToString(" ")}"
        for ((ruleId, regex, desc) in rules) {
            if (regex.containsMatchIn(combined)) {
                return SafetyEvaluation(
                    hasRedFlag = true,
                    triggeredRule = ruleId,
                    reason = "$desc. Your responses may indicate symptoms requiring prompt medical attention. Please wait for hospital staff assistance.",
                    priority = "Urgent"
                )
            }
        }
        if (severity >= 9) {
            return SafetyEvaluation(
                hasRedFlag = true,
                triggeredRule = "HIGH_SEVERITY_SCORE",
                reason = "High symptom intensity ($severity/10) reported. Your responses may indicate symptoms requiring prompt medical attention. Please wait for hospital staff assistance.",
                priority = "High"
            )
        }
        return SafetyEvaluation(
            hasRedFlag = false,
            triggeredRule = "",
            reason = "No urgent safety triggers detected.",
            priority = "Moderate"
        )
    }

    fun toAlert(patientId: String, evaluation: SafetyEvaluation): RedFlagAlert {
        return RedFlagAlert(
            id = "alt-${System.currentTimeMillis()}",
            patientId = patientId,
            alertType = evaluation.triggeredRule.ifBlank { "Safety Triage" },
            description = evaluation.reason,
            triggeredRule = evaluation.triggeredRule,
            priority = evaluation.priority,
            status = "Active",
            detectedAt = java.time.Instant.now().toString()
        )
    }
}

data class ClinicalCompleteness(
    val percentage: Int,
    val missingFields: List<String>
)

object ClinicalCompletenessCalculator {
    fun calculate(patient: PatientRecord): ClinicalCompleteness {
        val checks = listOf(
            "Patient Name" to patient.demographics.name.isNotBlank(),
            "Phone Number" to patient.demographics.phone.isNotBlank(),
            "Informed Consent" to patient.consentGiven,
            "Chief Complaint" to patient.chiefComplaint.primaryComplaint.isNotBlank(),
            "Symptom Duration" to patient.chiefComplaint.duration.isNotBlank(),
            "Medication History" to (patient.currentMedications.isNotEmpty() || patient.reviewOfSystems.containsKey("medicationsReviewed")),
            "Allergy Screening" to (patient.allergies.isNotEmpty() || patient.reviewOfSystems.containsKey("allergiesReviewed")),
            "Family History" to (patient.familyHistory.isNotEmpty() || patient.reviewOfSystems.containsKey("familyReviewed")),
            "Lifestyle & Personal History" to patient.personalHistory.diet.isNotBlank(),
            "Previous Documents" to (patient.documents.isNotEmpty() || patient.reviewOfSystems.containsKey("documentsReviewed"))
        )
        val completed = checks.count { it.second }
        val missing = checks.filter { !it.second }.map { it.first }
        val pct = ((completed.toFloat() / checks.size) * 100).toInt()
        return ClinicalCompleteness(pct, missing)
    }
}
