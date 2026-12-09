package com.medikiosk.app.data.local

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import com.medikiosk.app.data.model.AccessibilitySettings
import com.medikiosk.app.data.model.AuthSessionState
import com.medikiosk.app.data.model.PatientRecord
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

class SecureSessionManager(context: Context) {

    private val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
    }

    private val encryptedPrefs: SharedPreferences by lazy {
        try {
            val masterKey = MasterKey.Builder(context)
                .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
                .build()

            EncryptedSharedPreferences.create(
                context,
                "medikiosk_secure_session",
                masterKey,
                EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
                EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
            )
        } catch (_: Exception) {
            context.getSharedPreferences("medikiosk_fallback_session", Context.MODE_PRIVATE)
        }
    }

    private val appPrefs: SharedPreferences =
        context.getSharedPreferences("medikiosk_app_prefs", Context.MODE_PRIVATE)

    private val _session = MutableStateFlow(loadSession())
    val session: StateFlow<AuthSessionState> = _session.asStateFlow()

    private val _language = MutableStateFlow(appPrefs.getString(KEY_LANGUAGE, "en") ?: "en")
    val language: StateFlow<String> = _language.asStateFlow()

    private val _accessibility = MutableStateFlow(loadAccessibility())
    val accessibility: StateFlow<AccessibilitySettings> = _accessibility.asStateFlow()

    private fun loadSession(): AuthSessionState {
        val raw = encryptedPrefs.getString(KEY_SESSION, null) ?: return AuthSessionState()
        return try {
            json.decodeFromString(raw)
        } catch (_: Exception) {
            AuthSessionState()
        }
    }

    fun saveSession(state: AuthSessionState) {
        encryptedPrefs.edit().putString(KEY_SESSION, json.encodeToString(state)).apply()
        _session.value = state
    }

    fun clearSession() {
        encryptedPrefs.edit().remove(KEY_SESSION).apply()
        _session.value = AuthSessionState()
    }

    fun getAccessToken(): String? = _session.value.accessToken

    fun setLanguage(langCode: String) {
        appPrefs.edit().putString(KEY_LANGUAGE, langCode).apply()
        _language.value = langCode
    }

    private fun loadAccessibility(): AccessibilitySettings {
        val raw = appPrefs.getString(KEY_ACCESSIBILITY, null) ?: return AccessibilitySettings()
        return try {
            json.decodeFromString(raw)
        } catch (_: Exception) {
            AccessibilitySettings()
        }
    }

    fun updateAccessibility(settings: AccessibilitySettings) {
        appPrefs.edit().putString(KEY_ACCESSIBILITY, json.encodeToString(settings)).apply()
        _accessibility.value = settings
    }

    fun saveIntakeDraft(record: PatientRecord) {
        appPrefs.edit().putString(KEY_INTAKE_DRAFT, json.encodeToString(record)).apply()
    }

    fun loadIntakeDraft(): PatientRecord? {
        val raw = appPrefs.getString(KEY_INTAKE_DRAFT, null) ?: return null
        return try {
            json.decodeFromString(raw)
        } catch (_: Exception) {
            null
        }
    }

    fun clearIntakeDraft() {
        appPrefs.edit().remove(KEY_INTAKE_DRAFT).apply()
    }

    companion object {
        private const val KEY_SESSION = "auth_session"
        private const val KEY_LANGUAGE = "preferred_language"
        private const val KEY_ACCESSIBILITY = "accessibility_settings"
        private const val KEY_INTAKE_DRAFT = "active_intake_draft"
    }
}
