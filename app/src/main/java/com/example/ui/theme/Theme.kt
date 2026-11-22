package com.example.ui.theme

import android.app.Activity
import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.unit.dp
import androidx.core.view.WindowCompat

/**
 * Rose Berry & Blush Pearl Light Color Scheme (Signature SafeHer India Palette):
 * - Primary: Rose Berry (#B81D5B)
 * - Secondary: Petal Coral Rose (#E84A7F)
 * - Tertiary: Champagne Rose Gold (#C97B63)
 * - Background: Blush Pearl (#FFF7FA)
 */
val WarmTrustLightColorScheme = lightColorScheme(
    primary = RoseBerry,
    onPrimary = Color.White,
    primaryContainer = PetalContainer,
    onPrimaryContainer = OnPetalContainer,
    secondary = PetalRose,
    onSecondary = Color.White,
    secondaryContainer = BlossomContainer,
    onSecondaryContainer = OnBlossomContainer,
    tertiary = ChampagneRoseGold,
    onTertiary = Color.White,
    tertiaryContainer = ChampagneContainer,
    onTertiaryContainer = OnChampagneContainer,
    background = BlushPearlBg,
    onBackground = VelvetInk,
    surface = PurePearlSurface,
    onSurface = VelvetInk,
    surfaceVariant = RoseTintedVariant,
    onSurfaceVariant = BerryMutedInk,
    surfaceTint = RoseBerry,
    surfaceDim = Color(0xFFF4DCE7),
    surfaceBright = BlushPearlBg,
    surfaceContainerLowest = PurePearlSurface,
    surfaceContainerLow = RoseMistSurface,
    surfaceContainer = RoseTintedVariant,
    surfaceContainerHigh = Color(0xFFF3D5E3),
    surfaceContainerHighest = Color(0xFFEDC7D9),
    inverseSurface = RoseBerryVelvet,
    inverseOnSurface = BlushPearlBg,
    inversePrimary = DarkPrimary,
    outline = RoseOutline,
    outlineVariant = RoseOutlineVariant,
    scrim = Color(0x992B1020),
    error = SosCrimson,
    onError = Color.White,
    errorContainer = SosCrimsonContainer,
    onErrorContainer = OnSosCrimsonContainer
)

/**
 * Evening Rose Dark Color Scheme (Night Commute Mode):
 * High-legibility deep velvet berry surfaces with luminous rose quartz & soft petal accents.
 */
val WarmTrustDarkColorScheme = darkColorScheme(
    primary = DarkPrimary,
    onPrimary = DarkOnPrimary,
    primaryContainer = RoseBerryDeep,
    onPrimaryContainer = PetalContainer,
    secondary = DarkSecondary,
    onSecondary = DarkOnSecondary,
    secondaryContainer = Color(0xFF6B143B),
    onSecondaryContainer = BlossomContainer,
    tertiary = Color(0xFFF5BFA8),
    onTertiary = Color(0xFF471C0D),
    tertiaryContainer = Color(0xFF632D1B),
    onTertiaryContainer = ChampagneContainer,
    background = DarkPlumBg,
    onBackground = DarkCreamText,
    surface = DarkPlumSurface,
    onSurface = DarkCreamText,
    surfaceVariant = DarkPlumSurfaceHigh,
    onSurfaceVariant = DarkMutedText,
    surfaceTint = DarkPrimary,
    surfaceDim = Color(0xFF13060D),
    surfaceBright = Color(0xFF482438),
    surfaceContainerLowest = Color(0xFF13060D),
    surfaceContainerLow = DarkPlumSurface,
    surfaceContainer = DarkPlumSurfaceHigh,
    surfaceContainerHigh = Color(0xFF432134),
    surfaceContainerHighest = Color(0xFF51293F),
    inverseSurface = BlushPearlBg,
    inverseOnSurface = VelvetInk,
    inversePrimary = RoseBerry,
    outline = Color(0xFF7D5368),
    outlineVariant = Color(0xFF523042),
    scrim = Color(0xCC12050C),
    error = Color(0xFFFFB4B4),
    onError = Color(0xFF69000A),
    errorContainer = Color(0xFF930016),
    onErrorContainer = SosCrimsonContainer
)

@Immutable
data class WarmTrustSemanticColors(
    val safe: Color,
    val safeContainer: Color,
    val caution: Color,
    val cautionContainer: Color,
    val sos: Color,
    val sosDark: Color,
    val sosContainer: Color,
    val deepPlumGradientStart: Color,
    val deepPlumGradientEnd: Color,
    val roseAccentGlow: Color,
    val pearlShimmer: Color,
    val softBlushGradientStart: Color,
    val softBlushGradientEnd: Color
)

private val LightWarmTrustSemanticColors = WarmTrustSemanticColors(
    safe = SafeEmerald,
    safeContainer = SafeEmeraldContainer,
    caution = CautionAmber,
    cautionContainer = CautionAmberContainer,
    sos = SosCrimson,
    sosDark = SosCrimsonDark,
    sosContainer = SosCrimsonContainer,
    deepPlumGradientStart = RoseBerry,
    deepPlumGradientEnd = RoseBerryDeep,
    roseAccentGlow = PetalRoseLight,
    pearlShimmer = Color(0xFFFFF0F6),
    softBlushGradientStart = Color(0xFFFFEAF3),
    softBlushGradientEnd = Color(0xFFFFF5EE)
)

private val DarkWarmTrustSemanticColors = WarmTrustSemanticColors(
    safe = Color(0xFF7CD9AE),
    safeContainer = Color(0xFF14422E),
    caution = Color(0xFFF3C677),
    cautionContainer = Color(0xFF4F3404),
    sos = Color(0xFFFF898C),
    sosDark = SosCrimsonDark,
    sosContainer = Color(0xFF69000A),
    deepPlumGradientStart = Color(0xFF96154B),
    deepPlumGradientEnd = Color(0xFF3E061F),
    roseAccentGlow = Color(0xFFFF9BC0),
    pearlShimmer = Color(0xFFFFD6E8),
    softBlushGradientStart = Color(0xFF3A1629),
    softBlushGradientEnd = Color(0xFF28121E)
)

val LocalWarmTrustColors = staticCompositionLocalOf { LightWarmTrustSemanticColors }

val SafeHerShapes = Shapes(
    extraSmall = RoundedCornerShape(10.dp),
    small = RoundedCornerShape(14.dp),
    medium = RoundedCornerShape(18.dp),
    large = RoundedCornerShape(24.dp),
    extraLarge = RoundedCornerShape(30.dp)
)

object SafeHerThemeTokens {
    val semanticColors: WarmTrustSemanticColors
        @Composable
        @ReadOnlyComposable
        get() = LocalWarmTrustColors.current
}

/**
 * Material 3 Theme for SafeHer Travel implementing the 'Rose Berry & Blush Pearl' palette
 * with luminous feminine editorial styling and high-contrast safety semantics.
 */
@Composable
fun SafeHerTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = false,
    content: @Composable () -> Unit
) {
    val colorScheme = when {
        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            val context = LocalContext.current
            if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
        }
        darkTheme -> WarmTrustDarkColorScheme
        else -> WarmTrustLightColorScheme
    }

    val semanticColors = if (darkTheme) DarkWarmTrustSemanticColors else LightWarmTrustSemanticColors

    val view = LocalView.current
    if (!view.isInEditMode) {
        SideEffect {
            val window = (view.context as? Activity)?.window ?: return@SideEffect
            val insetsController = WindowCompat.getInsetsController(window, view)
            insetsController.isAppearanceLightStatusBars = !darkTheme
            insetsController.isAppearanceLightNavigationBars = !darkTheme
        }
    }

    CompositionLocalProvider(LocalWarmTrustColors provides semanticColors) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = SafeHerTypography,
            shapes = SafeHerShapes,
            content = content
        )
    }
}
