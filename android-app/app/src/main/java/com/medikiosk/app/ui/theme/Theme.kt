package com.medikiosk.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import com.medikiosk.app.data.model.AccessibilitySettings

val TealPrimary = Color(0xFF0D9488)
val TealDark = Color(0xFF0F766E)
val TealSurface = Color(0xFFF0FDFA)
val BlueAccent = Color(0xFF2563EB)
val SlateBackground = Color(0xFFF8FAFC)
val WhiteSurface = Color(0xFFFFFFFF)
val SlateBorder = Color(0xFFE2E8F0)
val TextPrimary = Color(0xFF0F172A)
val TextSecondary = Color(0xFF475569)
val UrgentRed = Color(0xFFDC2626)
val UrgentRedBg = Color(0xFFFEF2F2)
val AyushAmber = Color(0xFFD97706)
val AyushAmberBg = Color(0xFFFFFBEB)
val SuccessGreen = Color(0xFF059669)

@Composable
fun MediKioskTheme(
    accessibility: AccessibilitySettings = AccessibilitySettings(),
    content: @Composable () -> Unit
) {
    val scale = if (accessibility.largeText) 1.18f else 1.0f
    val colors = lightColorScheme(
        primary = if (accessibility.highContrast) Color(0xFF005F56) else TealPrimary,
        onPrimary = Color.White,
        secondary = BlueAccent,
        onSecondary = Color.White,
        background = if (accessibility.highContrast) Color.White else SlateBackground,
        surface = WhiteSurface,
        onBackground = if (accessibility.highContrast) Color.Black else TextPrimary,
        onSurface = if (accessibility.highContrast) Color.Black else TextPrimary,
        error = UrgentRed,
        outline = if (accessibility.highContrast) Color.Black else SlateBorder
    )

    val typography = Typography(
        headlineMedium = TextStyle(
            fontSize = (24 * scale).sp,
            fontWeight = FontWeight.ExtraBold,
            color = colors.onBackground
        ),
        titleLarge = TextStyle(
            fontSize = (20 * scale).sp,
            fontWeight = FontWeight.Bold,
            color = colors.onBackground
        ),
        titleMedium = TextStyle(
            fontSize = (16 * scale).sp,
            fontWeight = FontWeight.Bold,
            color = colors.onBackground
        ),
        bodyLarge = TextStyle(
            fontSize = (16 * scale).sp,
            lineHeight = (22 * scale).sp,
            color = colors.onBackground
        ),
        bodyMedium = TextStyle(
            fontSize = (14 * scale).sp,
            lineHeight = (20 * scale).sp,
            color = TextSecondary
        ),
        labelLarge = TextStyle(
            fontSize = (14 * scale).sp,
            fontWeight = FontWeight.Bold
        )
    )

    MaterialTheme(
        colorScheme = colors,
        typography = typography,
        content = content
    )
}
