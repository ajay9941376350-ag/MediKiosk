package com.medikiosk.app.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.medikiosk.app.data.model.AccessibilitySettings
import com.medikiosk.app.ui.theme.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MediKioskTopBar(
    title: String = "MediKiosk",
    urgentAlertCount: Int = 0,
    isOnline: Boolean = true,
    currentLanguage: String = "en",
    isLoggedIn: Boolean = false,
    onOpenLanguage: () -> Unit,
    onOpenAccessibility: () -> Unit,
    onLogout: () -> Unit,
    onNavigateBack: (() -> Unit)? = null
) {
    Column {
        TopAppBar(
            colors = TopAppBarDefaults.topAppBarColors(
                containerColor = WhiteSurface,
                titleContentColor = TextPrimary
            ),
            navigationIcon = {
                if (onNavigateBack != null) {
                    IconButton(onClick = onNavigateBack) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "Back")
                    }
                } else {
                    Box(
                        modifier = Modifier
                            .padding(start = 12.dp)
                            .size(36.dp)
                            .clip(RoundedCornerShape(10.dp))
                            .background(TealPrimary),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            Icons.Default.LocalHospital,
                            contentDescription = "MediKiosk",
                            tint = Color.White,
                            modifier = Modifier.size(20.dp)
                        )
                    }
                }
            },
            title = {
                Column(modifier = Modifier.padding(start = 6.dp)) {
                    Text(
                        text = title,
                        fontWeight = FontWeight.Black,
                        fontSize = 18.sp,
                        color = TextPrimary
                    )
                    Text(
                        text = if (urgentAlertCount == 1) "1 Urgent Triage Alert" else "$urgentAlertCount Urgent Triage Alerts",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = if (urgentAlertCount > 0) UrgentRed else SuccessGreen
                    )
                }
            },
            actions = {
                IconButton(onClick = onOpenLanguage) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.Language, contentDescription = "Language", tint = TealPrimary)
                        Spacer(Modifier.width(2.dp))
                        Text(currentLanguage.uppercase(), fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    }
                }
                IconButton(onClick = onOpenAccessibility) {
                    Icon(Icons.Default.AccessibilityNew, contentDescription = "Accessibility", tint = TealPrimary)
                }
                if (isLoggedIn) {
                    IconButton(onClick = onLogout) {
                        Icon(Icons.Default.Logout, contentDescription = "Sign Out", tint = UrgentRed)
                    }
                }
            }
        )
        if (!isOnline) {
            Surface(
                color = AyushAmberBg,
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(Icons.Default.WifiOff, contentDescription = null, tint = AyushAmber, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(8.dp))
                    Text(
                        "Offline mode — internet required to sync with hospital server.",
                        fontSize = 12.sp,
                        color = Color(0xFF92400E),
                        fontWeight = FontWeight.SemiBold
                    )
                }
            }
        }
        HorizontalDivider(color = SlateBorder)
    }
}

@Composable
fun RedFlagAlertBanner(
    reason: String,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        color = UrgentRedBg,
        border = BorderStroke(2.dp, UrgentRed)
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.Top
        ) {
            Box(
                modifier = Modifier
                    .size(36.dp)
                    .clip(CircleShape)
                    .background(UrgentRed),
                contentAlignment = Alignment.Center
            ) {
                Icon(Icons.Default.Warning, contentDescription = null, tint = Color.White, modifier = Modifier.size(20.dp))
            }
            Spacer(Modifier.width(12.dp))
            Column {
                Text(
                    "POSSIBLE URGENT SYMPTOMS DETECTED",
                    fontWeight = FontWeight.Black,
                    fontSize = 13.sp,
                    color = UrgentRed
                )
                Spacer(Modifier.height(4.dp))
                Text(
                    text = reason.ifBlank {
                        "Your responses may indicate symptoms requiring prompt medical attention. Please wait for hospital staff assistance."
                    },
                    fontSize = 13.sp,
                    color = Color(0xFF7F1D1D)
                )
            }
        }
    }
}

@Composable
fun AiDraftDisclaimerBanner(modifier: Modifier = Modifier) {
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(12.dp),
        color = AyushAmberBg,
        border = BorderStroke(1.dp, Color(0xFFFCD34D))
    ) {
        Row(
            modifier = Modifier.padding(12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(Icons.Default.VerifiedUser, contentDescription = null, tint = AyushAmber, modifier = Modifier.size(18.dp))
            Spacer(Modifier.width(8.dp))
            Text(
                "AI-generated draft — physician verification required. Does not diagnose or prescribe.",
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold,
                color = Color(0xFF78350F)
            )
        }
    }
}

@Composable
fun AccessibilitySettingsDialog(
    settings: AccessibilitySettings,
    onUpdate: (AccessibilitySettings) -> Unit,
    onDismiss: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Accessibility Preferences", fontWeight = FontWeight.Bold) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                SettingSwitchRow("Large Text", "Increases typography scale across screens", settings.largeText) {
                    onUpdate(settings.copy(largeText = it))
                }
                SettingSwitchRow("High Contrast", "Enhances borders and text legibility", settings.highContrast) {
                    onUpdate(settings.copy(highContrast = it))
                }
                SettingSwitchRow("Reduced Motion", "Minimizes visual transitions", settings.reducedMotion) {
                    onUpdate(settings.copy(reducedMotion = it))
                }
                SettingSwitchRow("Large Touch Targets", "Expands minimum button tap height", settings.largeTouchTargets) {
                    onUpdate(settings.copy(largeTouchTargets = it))
                }
            }
        },
        confirmButton = {
            Button(onClick = onDismiss) {
                Text("Apply & Close")
            }
        }
    )
}

@Composable
private fun SettingSwitchRow(
    title: String,
    subtitle: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1f).padding(end = 8.dp)) {
            Text(title, fontWeight = FontWeight.Bold, fontSize = 14.sp)
            Text(subtitle, fontSize = 12.sp, color = TextSecondary)
        }
        Switch(checked = checked, onCheckedChange = onCheckedChange)
    }
}

@Composable
fun LanguageSelectorDialog(
    currentLanguage: String,
    onSelect: (String) -> Unit,
    onDismiss: () -> Unit
) {
    val langs = listOf(
        "en" to "English",
        "ta" to "தமிழ் (Tamil)",
        "hi" to "हिन्दी (Hindi)",
        "te" to "తెలుగు (Telugu)",
        "kn" to "ಕನ್ನಡ (Kannada)",
        "ml" to "മലയാളം (Malayalam)"
    )
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Select Language", fontWeight = FontWeight.Bold) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                langs.forEach { (code, label) ->
                    val selected = code == currentLanguage
                    OutlinedButton(
                        onClick = {
                            onSelect(code)
                            onDismiss()
                        },
                        modifier = Modifier.fillMaxWidth(),
                        border = BorderStroke(
                            if (selected) 2.dp else 1.dp,
                            if (selected) TealPrimary else SlateBorder
                        ),
                        colors = ButtonDefaults.outlinedButtonColors(
                            containerColor = if (selected) TealSurface else WhiteSurface
                        )
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(label, fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium)
                            if (selected) Icon(Icons.Default.Check, contentDescription = null, tint = TealPrimary)
                        }
                    }
                }
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) { Text("Close") }
        }
    )
}
