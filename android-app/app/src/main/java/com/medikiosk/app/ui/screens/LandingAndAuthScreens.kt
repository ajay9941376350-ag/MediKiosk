package com.medikiosk.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.medikiosk.app.data.model.AuthSessionState
import com.medikiosk.app.ui.theme.*
import com.medikiosk.app.ui.viewmodel.AuthViewModel

@Composable
fun LandingScreen(
    currentLanguage: String,
    session: AuthSessionState,
    onStartPatientIntake: () -> Unit,
    onOpenAuth: (String) -> Unit,
    onOpenDoctorDashboard: () -> Unit,
    onOpenAdminDashboard: () -> Unit,
    onOpenPatientDashboard: () -> Unit
) {
    val scroll = rememberScrollState()
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(scroll)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Hero Banner
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = TealSurface,
            border = BorderStroke(1.dp, TealPrimary.copy(alpha = 0.3f)),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    "CLINICAL HISTORY & PATIENT INTAKE",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Black,
                    color = TealDark
                )
                Text(
                    "MediKiosk",
                    fontSize = 30.sp,
                    fontWeight = FontWeight.Black,
                    color = TextPrimary
                )
                Text(
                    if (currentLanguage == "ta")
                        "மருத்துவர் சந்திப்புக்கு முன் உங்கள் மருத்துவ வரலாற்றை பூர்த்தி செய்யுங்கள்."
                    else
                        "Speak, tap, or scan medical documents. MediKiosk organizes your clinical story before consultation.",
                    fontSize = 14.sp,
                    color = TextSecondary
                )
                if (!session.accessToken.isNullOrBlank()) {
                    Text(
                        "Signed in as ${session.fullName} (${session.role.uppercase()})",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = TealDark
                    )
                }
            }
        }

        // Primary Role Cards
        RoleActionCard(
            title = "Patient Intake & History",
            subtitle = "Voice & touch interview, AYUSH mode, document OCR, and Patient Story",
            icon = Icons.Default.PersonalInjury,
            accentColor = TealPrimary,
            buttonText = if (session.accessToken.isNullOrBlank()) "Sign In / Start Intake" else "Open Patient Dashboard",
            onClick = {
                if (session.accessToken.isNullOrBlank()) onOpenAuth("patient")
                else onOpenPatientDashboard()
            }
        )

        RoleActionCard(
            title = "Doctor Clinical Workstation",
            subtitle = "Review patient queue, red-flag triage alerts, AI summaries, and doctor notes",
            icon = Icons.Default.MedicalServices,
            accentColor = BlueAccent,
            buttonText = if (session.role == "doctor" || session.role == "admin") "Open Doctor Queue" else "Doctor Sign In",
            onClick = {
                if (session.role == "doctor" || session.role == "admin") onOpenDoctorDashboard()
                else onOpenAuth("doctor")
            }
        )

        RoleActionCard(
            title = "Hospital Admin Analytics",
            subtitle = "OPD throughput, language distribution, role management, and audit logs",
            icon = Icons.Default.AdminPanelSettings,
            accentColor = AyushAmber,
            buttonText = if (session.role == "admin") "Open Admin Console" else "Admin Sign In",
            onClick = {
                if (session.role == "admin") onOpenAdminDashboard()
                else onOpenAuth("admin")
            }
        )

        // Direct New Intake Kiosk shortcut (authenticated patient)
        if (!session.accessToken.isNullOrBlank()) {
            OutlinedButton(
                onClick = onStartPatientIntake,
                modifier = Modifier.fillMaxWidth().height(50.dp),
                shape = RoundedCornerShape(14.dp)
            ) {
                Icon(Icons.Default.PlayArrow, contentDescription = null)
                Spacer(Modifier.width(8.dp))
                Text("Launch Guided Intake Wizard", fontWeight = FontWeight.Bold)
            }
        }

        // Non-diagnostic safety footer
        Surface(
            shape = RoundedCornerShape(14.dp),
            color = Color(0xFF0F172A),
            modifier = Modifier.fillMaxWidth()
        ) {
            Text(
                "Strict Non-Diagnostic Guarantee: MediKiosk organizes patient-reported clinical histories and documents for attending physicians. It never diagnoses or prescribes.",
                color = Color(0xFFCBD5E1),
                fontSize = 11.sp,
                modifier = Modifier.padding(14.dp)
            )
        }
    }
}

@Composable
private fun RoleActionCard(
    title: String,
    subtitle: String,
    icon: ImageVector,
    accentColor: Color,
    buttonText: String,
    onClick: () -> Unit
) {
    Surface(
        shape = RoundedCornerShape(20.dp),
        color = WhiteSurface,
        border = BorderStroke(1.dp, SlateBorder),
        shadowElevation = 2.dp,
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = accentColor.copy(alpha = 0.12f),
                    modifier = Modifier.size(42.dp)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(icon, contentDescription = null, tint = accentColor)
                    }
                }
                Spacer(Modifier.width(12.dp))
                Column {
                    Text(title, fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)
                    Text(subtitle, fontSize = 12.sp, color = TextSecondary)
                }
            }
            Button(
                onClick = onClick,
                modifier = Modifier.fillMaxWidth().height(46.dp),
                shape = RoundedCornerShape(12.dp),
                colors = ButtonDefaults.buttonColors(containerColor = accentColor)
            ) {
                Text(buttonText, fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
fun AuthScreen(
    initialRoleHint: String,
    currentLanguage: String,
    viewModel: AuthViewModel,
    onAuthSuccess: (AuthSessionState) -> Unit,
    onCancel: () -> Unit
) {
    val uiState by viewModel.uiState.collectAsState()
    var isSignUp by remember { mutableStateOf(false) }
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var fullName by remember { mutableStateOf("") }
    var phone by remember { mutableStateOf("") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Text(
            text = when (initialRoleHint) {
                "doctor" -> "Doctor Portal Sign In"
                "admin" -> "Admin Console Sign In"
                else -> if (isSignUp) "Patient Registration" else "Patient Sign In"
            },
            fontSize = 24.sp,
            fontWeight = FontWeight.Black
        )
        Text(
            "Secured via Supabase Authentication & Row-Level Security.",
            fontSize = 13.sp,
            color = TextSecondary
        )

        if (!viewModel.isSupabaseConfigured) {
            Surface(
                shape = RoundedCornerShape(12.dp),
                color = AyushAmberBg,
                border = BorderStroke(1.dp, AyushAmber),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    "Configure SUPABASE_URL and SUPABASE_ANON_KEY in BuildConfig / GitHub Secrets to enable live authentication.",
                    modifier = Modifier.padding(12.dp),
                    fontSize = 12.sp,
                    color = Color(0xFF92400E)
                )
            }
        }

        if (isSignUp) {
            OutlinedTextField(
                value = fullName,
                onValueChange = { fullName = it },
                label = { Text("Full Name") },
                modifier = Modifier.fillMaxWidth()
            )
            OutlinedTextField(
                value = phone,
                onValueChange = { phone = it },
                label = { Text("Phone Number") },
                modifier = Modifier.fillMaxWidth()
            )
        }

        OutlinedTextField(
            value = email,
            onValueChange = { email = it },
            label = { Text("Email") },
            modifier = Modifier.fillMaxWidth()
        )
        OutlinedTextField(
            value = password,
            onValueChange = { password = it },
            label = { Text("Password") },
            visualTransformation = PasswordVisualTransformation(),
            modifier = Modifier.fillMaxWidth()
        )

        if (!uiState.errorMessage.isNullOrBlank()) {
            Text(uiState.errorMessage!!, color = UrgentRed, fontSize = 12.sp, fontWeight = FontWeight.Bold)
        }

        Button(
            onClick = {
                if (isSignUp) {
                    viewModel.registerPatient(email, password, fullName, phone, currentLanguage, onAuthSuccess)
                } else {
                    viewModel.signIn(email, password, onAuthSuccess)
                }
            },
            enabled = !uiState.isLoading && email.isNotBlank() && password.isNotBlank(),
            modifier = Modifier.fillMaxWidth().height(50.dp),
            shape = RoundedCornerShape(14.dp)
        ) {
            if (uiState.isLoading) {
                CircularProgressIndicator(modifier = Modifier.size(20.dp), color = Color.White)
            } else {
                Text(if (isSignUp) "Create Patient Account" else "Sign In", fontWeight = FontWeight.Bold)
            }
        }

        if (initialRoleHint == "patient") {
            TextButton(onClick = { isSignUp = !isSignUp }) {
                Text(if (isSignUp) "Already registered? Sign In" else "New patient? Register here")
            }
        }

        OutlinedButton(onClick = onCancel, modifier = Modifier.fillMaxWidth()) {
            Text("Back to Home")
        }
    }
}
