package com.medikiosk.app

import com.medikiosk.app.data.model.ChiefComplaintData
import com.medikiosk.app.data.model.PatientDemographics
import com.medikiosk.app.data.model.PatientRecord
import com.medikiosk.app.util.ClinicalCompletenessCalculator
import com.medikiosk.app.util.RedFlagEngine
import org.junit.Assert.*
import org.junit.Test

class RedFlagAndCompletenessTest {

    @Test
    fun `detects severe chest pain with breathing difficulty as urgent`() {
        val result = RedFlagEngine.evaluate(
            complaint = "Severe crushing chest pain",
            symptoms = listOf("breathing difficulty", "sweating"),
            severity = 8
        )
        assertTrue(result.hasRedFlag)
        assertEquals("Urgent", result.priority)
        assertEquals("CARDIAC_CHEST_BREATHING", result.triggeredRule)
    }

    @Test
    fun `detects sudden weakness and slurred speech as urgent`() {
        val result = RedFlagEngine.evaluate(
            complaint = "Sudden weakness on right side",
            symptoms = listOf("slurred speech"),
            severity = 7
        )
        assertTrue(result.hasRedFlag)
        assertEquals("NEURO_STROKE_DEFICIT", result.triggeredRule)
    }

    @Test
    fun `normal mild fever does not trigger urgent red flag`() {
        val result = RedFlagEngine.evaluate(
            complaint = "Mild evening fever",
            symptoms = listOf("body ache"),
            severity = 4
        )
        assertFalse(result.hasRedFlag)
    }

    @Test
    fun `calculates clinical completeness dynamically`() {
        val record = PatientRecord(
            consentGiven = true,
            demographics = PatientDemographics(name = "Ravi", phone = "+91-9845012345"),
            chiefComplaint = ChiefComplaintData(primaryComplaint = "Headache", duration = "2 days")
        )
        val completeness = ClinicalCompletenessCalculator.calculate(record)
        assertTrue(completeness.percentage in 50..70)
        assertTrue(completeness.missingFields.contains("Medication History"))
    }
}
