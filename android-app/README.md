# MediKiosk Native Android App (`com.medikiosk.app`)

Native Kotlin + Jetpack Compose + Material 3 Android application for **MediKiosk** (ClinIQ).

## Architecture
- **UI**: Jetpack Compose + Material 3 + Navigation Compose (`MainActivity.kt`)
- **State**: MVVM (`PatientViewModel`, `DoctorViewModel`, `AdminViewModel`, `AuthViewModel`)
- **Security & Auth**: Supabase Auth (`supabase-kt`) + `EncryptedSharedPreferences` (`SecureSessionManager`)
- **AI & Clinical API**: Retrofit + OkHttp (`MediKioskApiService`) communicating with the hardened Node.js/Express backend (`/api/*`) using Bearer JWT tokens. `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` never leave the backend.

## Building the APK in the Cloud (No Android Studio Needed)
1. Push this repository to GitHub.
2. In your GitHub repository **Settings → Secrets and variables → Actions**, add:
   - Secret `SUPABASE_URL` (your Supabase project URL)
   - Secret `SUPABASE_ANON_KEY` (your Supabase anon key)
   - Variable `MEDIKIOSK_API_BASE_URL` (optional; defaults to your Cloud Run URL)
3. Trigger **Build MediKiosk Android APK** in the **Actions** tab (or push to `main`).
4. Download the compiled `MediKiosk-debug-apk` artifact directly from the workflow run and install `app-debug.apk` on your Android smartphone.
