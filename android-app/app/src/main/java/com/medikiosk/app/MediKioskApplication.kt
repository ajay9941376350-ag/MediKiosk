package com.medikiosk.app

import android.app.Application
import com.medikiosk.app.data.local.SecureSessionManager
import com.medikiosk.app.data.remote.NetworkClientFactory
import com.medikiosk.app.data.remote.NetworkMonitor
import com.medikiosk.app.data.repository.MediKioskRepository

class MediKioskApplication : Application() {
    lateinit var sessionManager: SecureSessionManager
        private set
    lateinit var networkMonitor: NetworkMonitor
        private set
    lateinit var repository: MediKioskRepository
        private set

    override fun onCreate() {
        super.onCreate()
        sessionManager = SecureSessionManager(this)
        networkMonitor = NetworkMonitor(this)
        val api = NetworkClientFactory.createApiService(sessionManager)
        val supabase = NetworkClientFactory.createSupabaseClientOrNull()
        repository = MediKioskRepository(api, supabase, sessionManager)
    }
}
