package com.medikiosk.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.medikiosk.app.ui.components.AccessibilitySettingsDialog
import com.medikiosk.app.ui.components.LanguageSelectorDialog
import com.medikiosk.app.ui.components.MediKioskTopBar
import com.medikiosk.app.ui.screens.AuthScreen
import com.medikiosk.app.ui.screens.LandingScreen
import com.medikiosk.app.ui.screens.admin.AdminDashboardScreen
import com.medikiosk.app.ui.screens.doctor.DoctorDashboardScreen
import com.medikiosk.app.ui.screens.patient.PatientDashboardScreen
import com.medikiosk.app.ui.screens.patient.PatientIntakeWizardScreen
import com.medikiosk.app.ui.screens.patient.PatientStoryScreen
import com.medikiosk.app.ui.theme.MediKioskTheme
import com.medikiosk.app.ui.viewmodel.*
import com.medikiosk.app.util.SpeechHelper

class MainActivity : ComponentActivity() {

    private lateinit var speechHelper: SpeechHelper

    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        val app = application as MediKioskApplication
        speechHelper = SpeechHelper(this)

        val authViewModel = AuthViewModel(app.repository)
        val patientViewModel = PatientViewModel(app.repository, app.sessionManager)
        val doctorViewModel = DoctorViewModel(app.repository)
        val adminViewModel = AdminViewModel(app.repository)

        setContent {
            val session by app.sessionManager.session.collectAsState()
            val language by app.sessionManager.language.collectAsState()
            val accessibility by app.sessionManager.accessibility.collectAsState()
            val isOnline by app.networkMonitor.isOnline.collectAsState()

            val patientState by patientViewModel.uiState.collectAsState()
            val doctorState by doctorViewModel.uiState.collectAsState()

            var showLangDialog by remember { mutableStateOf(false) }
            var showA11yDialog by remember { mutableStateOf(false) }

            val urgentCount = remember(patientState.patient, doctorState.patients) {
                if (doctorState.patients.isNotEmpty()) {
                    doctorState.patients.count { it.status == "Urgent" || it.alerts.any { a -> a.status == "Active" } }
                } else {
                    if (patientState.activeRedFlag != null || patientState.patient.status == "Urgent") 1 else 0
                }
            }

            MediKioskTheme(accessibility = accessibility) {
                val navController = rememberNavController()

                Scaffold(
                    topBar = {
                        MediKioskTopBar(
                            title = "MediKiosk",
                            urgentAlertCount = urgentCount,
                            isOnline = isOnline,
                            currentLanguage = language,
                            isLoggedIn = !session.accessToken.isNullOrBlank(),
                            onOpenLanguage = { showLangDialog = true },
                            onOpenAccessibility = { showA11yDialog = true },
                            onLogout = {
                                authViewModel.signOut {
                                    navController.navigate("landing") {
                                        popUpTo("landing") { inclusive = true }
                                    }
                                }
                            }
                        )
                    }
                ) { innerPadding ->
                    Box(modifier = Modifier.fillMaxSize().padding(innerPadding)) {
                        NavHost(navController = navController, startDestination = "landing") {
                            composable("landing") {
                                LandingScreen(
                                    currentLanguage = language,
                                    session = session,
                                    onStartPatientIntake = { navController.navigate("patient_wizard") },
                                    onOpenAuth = { roleHint -> navController.navigate("auth/$roleHint") },
                                    onOpenDoctorDashboard = { navController.navigate("doctor_dashboard") },
                                    onOpenAdminDashboard = { navController.navigate("admin_dashboard") },
                                    onOpenPatientDashboard = { navController.navigate("patient_dashboard") }
                                )
                            }

                            composable(
                                route = "auth/{roleHint}",
                                arguments = listOf(navArgument("roleHint") { type = NavType.StringType })
                            ) { backStackEntry ->
                                val roleHint = backStackEntry.arguments?.getString("roleHint") ?: "patient"
                                AuthScreen(
                                    initialRoleHint = roleHint,
                                    currentLanguage = language,
                                    viewModel = authViewModel,
                                    onAuthSuccess = { loggedIn ->
                                        val dest = when (loggedIn.role) {
                                            "doctor" -> "doctor_dashboard"
                                            "admin" -> "admin_dashboard"
                                            else -> "patient_dashboard"
                                        }
                                        navController.navigate(dest) {
                                            popUpTo("landing")
                                        }
                                    },
                                    onCancel = { navController.popBackStack() }
                                )
                            }

                            composable("patient_dashboard") {
                                LaunchedEffect(Unit) {
                                    patientViewModel.loadDashboardRecords()
                                }
                                PatientDashboardScreen(
                                    patient = patientState.patient,
                                    isLoading = patientState.isLoadingDashboard,
                                    errorMessage = patientState.errorMessage,
                                    onRetry = { patientViewModel.loadDashboardRecords() },
                                    onStartOrResumeHistory = {
                                        patientViewModel.resumeDraftOrOpenStep(IntakeStep.HISTORY)
                                        navController.navigate("patient_wizard")
                                    },
                                    onUploadDocument = {
                                        patientViewModel.resumeDraftOrOpenStep(IntakeStep.DOCUMENTS)
                                        navController.navigate("patient_wizard")
                                    },
                                    onViewSummary = {
                                        patientViewModel.resumeDraftOrOpenStep(IntakeStep.REVIEW)
                                        navController.navigate("patient_wizard")
                                    },
                                    onOpenPatientStory = { navController.navigate("patient_story") },
                                    onStartNewSession = {
                                        patientViewModel.startNewIntake()
                                        navController.navigate("patient_wizard")
                                    }
                                )
                            }

                            composable("patient_wizard") {
                                PatientIntakeWizardScreen(
                                    viewModel = patientViewModel,
                                    speechHelper = speechHelper,
                                    onLanguageSelected = { code -> app.sessionManager.setLanguage(code) },
                                    onReturnDashboard = {
                                        navController.navigate("patient_dashboard") {
                                            popUpTo("landing")
                                        }
                                    },
                                    onOpenStory = { navController.navigate("patient_story") }
                                )
                            }

                            composable("patient_story") {
                                PatientStoryScreen(
                                    patient = patientState.patient,
                                    onBack = { navController.popBackStack() }
                                )
                            }

                            composable("doctor_dashboard") {
                                DoctorDashboardScreen(
                                    doctorName = session.fullName.ifBlank { "Attending Physician" },
                                    viewModel = doctorViewModel
                                )
                            }

                            composable("admin_dashboard") {
                                AdminDashboardScreen(viewModel = adminViewModel)
                            }
                        }
                    }

                    if (showLangDialog) {
                        LanguageSelectorDialog(
                            currentLanguage = language,
                            onSelect = { code -> app.sessionManager.setLanguage(code) },
                            onDismiss = { showLangDialog = false }
                        )
                    }

                    if (showA11yDialog) {
                        AccessibilitySettingsDialog(
                            settings = accessibility,
                            onUpdate = { app.sessionManager.updateAccessibility(it) },
                            onDismiss = { showA11yDialog = false }
                        )
                    }
                }
            }
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        speechHelper.release()
    }
}
