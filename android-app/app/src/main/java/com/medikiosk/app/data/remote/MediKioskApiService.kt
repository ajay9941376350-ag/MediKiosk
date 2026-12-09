package com.medikiosk.app.data.remote

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import com.medikiosk.app.BuildConfig
import com.medikiosk.app.data.local.SecureSessionManager
import com.medikiosk.app.data.model.*
import io.github.jan.supabase.SupabaseClient
import io.github.jan.supabase.auth.Auth
import io.github.jan.supabase.createSupabaseClient
import io.github.jan.supabase.postgrest.Postgrest
import io.github.jan.supabase.storage.Storage
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.kotlinx.serialization.asConverterFactory
import retrofit2.http.*
import java.util.concurrent.TimeUnit

interface MediKioskApiService {

    @GET("api/health")
    suspend fun getHealth(): HealthResponse

    @GET("api/patients")
    suspend fun getPatients(
        @Query("department") department: String? = null,
        @Query("status") status: String? = null,
        @Query("search") search: String? = null
    ): List<PatientRecord>

    @GET("api/patients/{id}")
    suspend fun getPatientById(@Path("id") id: String): PatientRecord

    @POST("api/patients")
    suspend fun registerPatient(@Body patient: PatientRecord): PatientRecord

    @PUT("api/patients/{id}/intake")
    suspend fun updatePatientIntake(
        @Path("id") id: String,
        @Body patient: PatientRecord
    ): PatientRecord

    @POST("api/patients/{id}/documents")
    suspend fun saveDocument(
        @Path("id") patientId: String,
        @Body document: MedicalDocument
    ): MedicalDocument

    @POST("api/patients/{id}/notes")
    suspend fun addDoctorNote(
        @Path("id") patientId: String,
        @Body request: DoctorNoteRequest
    ): DoctorNote

    @POST("api/patients/{id}/confirm")
    suspend fun confirmHistory(@Path("id") patientId: String): PatientActionResponse

    @POST("api/patients/{id}/complete")
    suspend fun completeConsultation(@Path("id") patientId: String): PatientActionResponse

    @POST("api/patients/{id}/alerts/{alertId}/acknowledge")
    suspend fun acknowledgeAlert(
        @Path("id") patientId: String,
        @Path("alertId") alertId: String
    ): Map<String, Boolean>

    @POST("api/ai/followup")
    suspend fun requestAiFollowup(@Body request: AiFollowupRequest): AiFollowupResponse

    @POST("api/ai/extract-document")
    suspend fun extractDocument(@Body request: ExtractDocumentRequest): ExtractDocumentResponse

    @POST("api/ai/summarize")
    suspend fun generateSummary(@Body patient: PatientRecord): SummarizeResponse

    @POST("api/ai/red-flags")
    suspend fun checkRedFlags(@Body request: RedFlagCheckRequest): RedFlagCheckResponse

    @GET("api/admin/stats")
    suspend fun getAdminStats(): AdminStats

    @GET("api/admin/users")
    suspend fun getUsers(): List<UserProfile>

    @PATCH("api/admin/users/{id}/role")
    suspend fun updateUserRole(
        @Path("id") userId: String,
        @Body request: RoleUpdateRequest
    ): UserProfile

    @GET("api/admin/audit-logs")
    suspend fun getAuditLogs(): List<AuditLogEntry>
}

object NetworkClientFactory {
    private val json = Json {
        ignoreUnknownKeys = true
        coerceInputValues = true
        encodeDefaults = true
    }

    fun createApiService(sessionManager: SecureSessionManager): MediKioskApiService {
        val logging = HttpLoggingInterceptor().apply {
            level = if (BuildConfig.DEBUG) HttpLoggingInterceptor.Level.BASIC
            else HttpLoggingInterceptor.Level.NONE
        }

        val client = OkHttpClient.Builder()
            .connectTimeout(25, TimeUnit.SECONDS)
            .readTimeout(45, TimeUnit.SECONDS)
            .writeTimeout(45, TimeUnit.SECONDS)
            .addInterceptor { chain ->
                val token = sessionManager.getAccessToken()
                val reqBuilder = chain.request().newBuilder()
                    .header("Accept", "application/json")
                if (!token.isNullOrBlank()) {
                    reqBuilder.header("Authorization", "Bearer $token")
                }
                chain.proceed(reqBuilder.build())
            }
            .addInterceptor(logging)
            .build()

        val normalizedBase = if (BuildConfig.API_BASE_URL.endsWith("/")) {
            BuildConfig.API_BASE_URL
        } else {
            "${BuildConfig.API_BASE_URL}/"
        }

        return Retrofit.Builder()
            .baseUrl(normalizedBase)
            .client(client)
            .addConverterFactory(json.asConverterFactory("application/json".toMediaType()))
            .build()
            .create(MediKioskApiService::class.java)
    }

    fun createSupabaseClientOrNull(): SupabaseClient? {
        val url = BuildConfig.SUPABASE_URL
        val key = BuildConfig.SUPABASE_ANON_KEY
        if (url.isBlank() || key.isBlank() || url.contains("xyzcompany")) {
            return null
        }
        return createSupabaseClient(
            supabaseUrl = url,
            supabaseKey = key
        ) {
            install(Auth)
            install(Postgrest)
            install(Storage)
        }
    }
}

class NetworkMonitor(context: Context) {
    private val connectivityManager =
        context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager

    private val _isOnline = MutableStateFlow(checkCurrentConnectivity())
    val isOnline: StateFlow<Boolean> = _isOnline.asStateFlow()

    init {
        val request = NetworkRequest.Builder()
            .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
            .build()

        try {
            connectivityManager.registerNetworkCallback(
                request,
                object : ConnectivityManager.NetworkCallback() {
                    override fun onAvailable(network: Network) {
                        _isOnline.value = true
                    }

                    override fun onLost(network: Network) {
                        _isOnline.value = checkCurrentConnectivity()
                    }
                }
            )
        } catch (_: Exception) {
            // Fallback to initial connectivity state
        }
    }

    private fun checkCurrentConnectivity(): Boolean {
        val active = connectivityManager.activeNetwork ?: return false
        val caps = connectivityManager.getNetworkCapabilities(active) ?: return false
        return caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    }
}
