package com.medikiosk.app.util

data class LanguageMetadata(
    val code: String,
    val englishName: String,
    val nativeName: String,
    val greeting: String,
    val chiefComplaintPrompt: String
)

object LocalizationHelper {
    val supportedLanguages = listOf(
        LanguageMetadata("en", "English", "English", "Welcome to MediKiosk", "What brings you to the hospital today?"),
        LanguageMetadata("ta", "Tamil", "தமிழ்", "MediKiosk-க்கு வரவேற்கிறோம்", "இன்று நீங்கள் மருத்துவமனைக்கு வந்த முக்கிய காரணம் என்ன?"),
        LanguageMetadata("hi", "Hindi", "हिन्दी", "MediKiosk में आपका स्वागत है", "आज आप अस्पताल किस मुख्य समस्या के लिए आए हैं?"),
        LanguageMetadata("te", "Telugu", "తెలుగు", "MediKiosk-కి స్వాగతం", "ఈరోజు మీరు ఆసుపత్రికి రావడానికి ప్రధాన కారణం ఏమిటి?"),
        LanguageMetadata("kn", "Kannada", "ಕನ್ನಡ", "MediKiosk-ಗೆ ಸುಸ್ವಾಗತ", "ಇಂದು ನೀವು ಆಸ್ಪತ್ರೆಗೆ ಬರಲು ಮುಖ್ಯ ಕಾರಣವೇನು?"),
        LanguageMetadata("ml", "Malayalam", "മലയാളം", "MediKiosk-ലേക്ക് സ്വാഗതം", "ഇന്ന് നിങ്ങൾ ആശുപത്രിയിൽ വരാനുള്ള പ്രധാന കാരണം എന്താണ്?")
    )

    fun t(lang: String, key: String): String {
        val isTa = lang == "ta"
        val isHi = lang == "hi"
        return when (key) {
            "app_subtitle" -> when {
                isTa -> "AI மருத்துவ வரலாறு மற்றும் நோயாளி பதிவு"
                isHi -> "एआई क्लिनिकल इतिहास और रोगी पंजीकरण"
                else -> "AI Clinical History & Patient Intake"
            }
            "start_intake" -> when {
                isTa -> "நோயாளி பதிவை தொடங்குங்கள்"
                isHi -> "रोगी पंजीकरण शुरू करें"
                else -> "Start Patient Intake"
            }
            "next" -> when {
                isTa -> "தொடரவும்"
                isHi -> "आगे बढ़ें"
                else -> "Continue"
            }
            "back" -> when {
                isTa -> "பின் செல்லவும்"
                isHi -> "पीछे जाएं"
                else -> "Back"
            }
            "save_draft" -> when {
                isTa -> "வரைவைச் சேமி"
                isHi -> "ड्राफ्ट सहेजें"
                else -> "Save Draft"
            }
            "submit" -> when {
                isTa -> "சமர்ப்பிக்கவும்"
                isHi -> "जमा करें"
                else -> "Submit Intake"
            }
            "voice_mode" -> when {
                isTa -> "குரல் முறை"
                isHi -> "आवाज़ मोड"
                else -> "Voice Mode"
            }
            "touch_mode" -> when {
                isTa -> "தொடு முறை"
                isHi -> "टच मोड"
                else -> "Touch Mode"
            }
            "chief_prompt" -> supportedLanguages.find { it.code == lang }?.chiefComplaintPrompt
                ?: "What brings you to the hospital today?"
            else -> key
        }
    }
}
