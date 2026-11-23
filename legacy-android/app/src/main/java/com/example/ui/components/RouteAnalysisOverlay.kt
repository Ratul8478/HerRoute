package com.example.ui.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import android.content.Context
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.RadialGradient
import android.graphics.Shader
import androidx.core.graphics.createBitmap
import androidx.compose.ui.platform.LocalContext
import com.example.data.model.ColoredRouteSegment
import com.example.data.model.GlowingSafeZone
import com.example.data.model.RouteSafetyLevel
import com.example.data.model.SafeRouteOption
import com.example.data.model.SafeZoneGlowTier
import com.example.ui.theme.SafeHerThemeTokens
import com.google.android.gms.maps.model.BitmapDescriptor
import com.google.android.gms.maps.model.BitmapDescriptorFactory
import com.google.android.gms.maps.model.Dash
import com.google.android.gms.maps.model.Dot
import com.google.android.gms.maps.model.Gap
import com.google.android.gms.maps.model.JointType
import com.google.android.gms.maps.model.LatLng
import com.google.android.gms.maps.model.PatternItem
import com.google.android.gms.maps.model.RoundCap
import com.google.maps.android.compose.Circle
import com.google.maps.android.compose.GoogleMapComposable
import com.google.maps.android.compose.Marker
import com.google.maps.android.compose.MarkerState
import com.google.maps.android.compose.Polyline
import java.util.Locale

private val SafeLineColor = Color(0xFF0F766E)
private val SafeGlowColor = Color(0xFF10B981)
private val RadiantGlowColor = Color(0xFF34D399)
private val CautionLineColor = Color(0xFFD97706)
private val UnsafeLineColor = Color(0xFFC62828)
private val AlternateRouteColor = Color(0x734A1942)
private val SelectedFocusOutlineColor = Color(0xFF4A1942)

/**
 * Google Maps Polyline overlay composable that visually renders the active route's Safety Score
 * as styled Green (Safe), Yellow (Caution), and Red (Unsafe) road segments directly on GoogleMap.
 *
 * Styling details:
 * - Green (Safe): Smooth round-capped emerald stroke with radiant outer safety halo & crisp white casing.
 * - Yellow (Caution): Warm amber stroke with dashed overlay cue so caution stretches stand out clearly.
 * - Red (Unsafe): Bold crimson stroke with soft red warning aura and dash-dot pattern for immediate recognition.
 * - Supports tapping any segment to inspect its exact score/reason and tapping alternate routes to switch.
 */
@GoogleMapComposable
@Composable
fun RouteAnalysisOverlay(
    activeRoute: SafeRouteOption?,
    alternateRoutes: List<SafeRouteOption> = emptyList(),
    selectedSegmentId: String? = null,
    onSelectSegment: (ColoredRouteSegment) -> Unit = {},
    onSelectAlternateRoute: (String) -> Unit = {}
) {
    val roundCap = remember { RoundCap() }
    val alternatePattern: List<PatternItem> = remember { listOf(Dash(22f), Gap(14f)) }
    val cautionOverlayPattern: List<PatternItem> = remember { listOf(Dash(32f), Gap(16f)) }
    val unsafeOverlayPattern: List<PatternItem> = remember { listOf(Dash(24f), Gap(10f), Dot(), Gap(10f)) }

    // 1. Render unselected alternate routes as clickable dashed background corridors
    alternateRoutes
        .filter { it.id != activeRoute?.id }
        .forEach { altRoute ->
            val altPoints = altRoute.segments
                .flatMap { it.points }
                .map { LatLng(it.lat, it.lng) }
            if (altPoints.size >= 2) {
                Polyline(
                    points = altPoints,
                    color = Color.White.copy(alpha = 0.72f),
                    width = 14f,
                    jointType = JointType.ROUND,
                    startCap = roundCap,
                    endCap = roundCap,
                    zIndex = 0.8f
                )
                Polyline(
                    points = altPoints,
                    color = AlternateRouteColor,
                    width = 9f,
                    pattern = alternatePattern,
                    jointType = JointType.ROUND,
                    startCap = roundCap,
                    endCap = roundCap,
                    clickable = true,
                    zIndex = 1.0f,
                    onClick = { onSelectAlternateRoute(altRoute.id) }
                )
            }
        }

    // 2. Render active route segments with 3-tier Safety Score Google Maps Polyline styling
    activeRoute?.segments?.forEach { segment ->
        val points = segment.points.map { LatLng(it.lat, it.lng) }
        if (points.size < 2) return@forEach

        val isSelected = segment.id == selectedSegmentId
        val baseZ = if (isSelected) 5.5f else 2.0f

        val (coreColor, haloColor, accentPattern) = when (segment.level) {
            RouteSafetyLevel.SAFE -> Triple(
                SafeLineColor,
                SafeGlowColor.copy(alpha = if (isSelected) 0.36f else 0.24f),
                null
            )
            RouteSafetyLevel.CAUTION -> Triple(
                CautionLineColor,
                CautionLineColor.copy(alpha = if (isSelected) 0.34f else 0.18f),
                cautionOverlayPattern
            )
            RouteSafetyLevel.UNSAFE -> Triple(
                UnsafeLineColor,
                UnsafeLineColor.copy(alpha = if (isSelected) 0.38f else 0.26f),
                unsafeOverlayPattern
            )
        }

        // Layer A: Soft translucent semantic safety aura (glowing green for safe, warning halo for red)
        Polyline(
            points = points,
            color = haloColor,
            width = if (isSelected) 34f else 27f,
            jointType = JointType.ROUND,
            startCap = roundCap,
            endCap = roundCap,
            zIndex = baseZ
        )

        // Layer B: High-contrast white (or deep plum when focused) road casing
        Polyline(
            points = points,
            color = if (isSelected) SelectedFocusOutlineColor else Color.White,
            width = if (isSelected) 24f else 20f,
            jointType = JointType.ROUND,
            startCap = roundCap,
            endCap = roundCap,
            zIndex = baseZ + 0.3f
        )

        // Layer C: Primary Safety Score colored stroke (Green / Yellow / Red), tappable for inspection
        Polyline(
            points = points,
            color = coreColor,
            width = if (isSelected) 16f else 13f,
            jointType = JointType.ROUND,
            startCap = roundCap,
            endCap = roundCap,
            clickable = true,
            zIndex = baseZ + 0.6f,
            onClick = { onSelectSegment(segment) }
        )

        // Layer D: Patterned inner accent for Caution (dashed) & Unsafe (dash-dot) for accessibility & fast scanning
        if (accentPattern != null) {
            Polyline(
                points = points,
                color = Color.White.copy(alpha = 0.85f),
                width = 4.5f,
                pattern = accentPattern,
                jointType = JointType.ROUND,
                startCap = roundCap,
                endCap = roundCap,
                zIndex = baseZ + 0.9f
            )
        }
    }
}

/**
 * Google Maps overlay rendering dynamic intensity-scaled Glowing Green halos and luminous
 * sanctuary beacons for all designated safe areas and family-safe hotspots scoring >= 72.
 *
 * Dynamic scaling tiers:
 * - 72–79 (GENTLE_SAFE): Single smooth breathing emerald halo + core beacon.
 * - 80–89 (STRONG_BEACON): Dual staggered concentric pulse waves + brighter luminous halo.
 * - 90–100 (RADIANT_SANCTUARY): Wide triple-layer radiant sanctuary aura + reinforced rim.
 */
@GoogleMapComposable
@Composable
fun GlowingSafeAreasOverlay(
    glowingZones: List<GlowingSafeZone>,
    selectedZoneId: String?,
    glowPulse: Float,
    onSelectGlowingZone: (GlowingSafeZone) -> Unit
) {
    val context = LocalContext.current
    val qualifyingZones = glowingZones.filter { it.safetyScore >= SafeZoneGlowTier.GLOW_TRIGGER_THRESHOLD }

    qualifyingZones.forEach { zone ->
        val center = LatLng(zone.coordinate.lat, zone.coordinate.lng)
        val intensity = zone.glowIntensity.coerceIn(0f, 1f)
        val isSelected = zone.id == selectedZoneId

        val baseRadius = 115.0 + intensity * 70.0
        val pulseReach = 165.0 + intensity * 155.0
        val primaryPulseRadius = baseRadius + glowPulse * pulseReach
        val primaryFillAlpha = (1f - glowPulse) * (0.24f + intensity * 0.22f)
        val primaryStrokeAlpha = (1f - glowPulse) * (0.55f + intensity * 0.35f)

        // Primary breathing emerald aura ring
        Circle(
            center = center,
            radius = primaryPulseRadius,
            fillColor = SafeGlowColor.copy(alpha = primaryFillAlpha),
            strokeColor = RadiantGlowColor.copy(alpha = primaryStrokeAlpha),
            strokeWidth = if (zone.glowTier == SafeZoneGlowTier.RADIANT_SANCTUARY) 4.5f else 3f,
            zIndex = 3.5f
        )

        // Secondary staggered concentric wave for Strong Beacon (80+) & Radiant Sanctuary (90+)
        if (zone.glowTier != SafeZoneGlowTier.GENTLE_SAFE) {
            val secondaryPulse = (glowPulse + 0.5f) % 1f
            val secondaryRadius = (baseRadius * 0.84) + secondaryPulse * (pulseReach * 0.92)
            val secondaryFillAlpha = (1f - secondaryPulse) * (0.18f + intensity * 0.20f)
            val secondaryStrokeAlpha = (1f - secondaryPulse) * (0.48f + intensity * 0.34f)
            Circle(
                center = center,
                radius = secondaryRadius,
                fillColor = RadiantGlowColor.copy(alpha = secondaryFillAlpha),
                strokeColor = SafeGlowColor.copy(alpha = secondaryStrokeAlpha),
                strokeWidth = 3.2f,
                zIndex = 3.8f
            )
        }

        // Core steady sanctuary glow disc
        val coreRadius = 72.0 + intensity * 46.0
        Circle(
            center = center,
            radius = coreRadius,
            fillColor = SafeGlowColor.copy(alpha = (0.22f + intensity * 0.16f).coerceAtMost(0.42f)),
            strokeColor = if (isSelected) SelectedFocusOutlineColor else SafeLineColor,
            strokeWidth = when {
                isSelected -> 6.5f
                zone.glowTier == SafeZoneGlowTier.RADIANT_SANCTUARY || zone.isDesignatedSafeArea -> 5f
                else -> 3.8f
            },
            clickable = true,
            zIndex = 4.5f,
            onClick = { onSelectGlowingZone(zone) }
        )

        val beaconDescriptor = remember(zone.safetyScore, zone.glowTier, isSelected) {
            buildGoogleGlowBeaconDescriptor(context, zone.safetyScore, zone.glowTier, isSelected)
        }

        Marker(
            state = MarkerState(position = center),
            title = "${zone.name} (${zone.safetyScore}/100)",
            snippet = "${zone.glowTier.badgeLabel} • Tap for live breakdown",
            icon = beaconDescriptor,
            zIndex = if (isSelected) 7f else 6f,
            onClick = {
                onSelectGlowingZone(zone)
                true
            }
        )
    }
}

private fun buildGoogleGlowBeaconDescriptor(
    context: Context,
    score: Int,
    tier: SafeZoneGlowTier,
    isSelected: Boolean
): BitmapDescriptor {
    return runCatching {
        val density = context.resources.displayMetrics.density
        val sizeDp = when (tier) {
            SafeZoneGlowTier.RADIANT_SANCTUARY -> 46f
            SafeZoneGlowTier.STRONG_BEACON -> 42f
            SafeZoneGlowTier.GENTLE_SAFE -> 38f
        }
        val sizePx = (sizeDp * density).toInt().coerceAtLeast(64)
        val bmp = createBitmap(sizePx, sizePx)
        val canvas = Canvas(bmp)
        val cx = sizePx / 2f
        val cy = sizePx / 2f

        val outerGlowAlpha = when (tier) {
            SafeZoneGlowTier.RADIANT_SANCTUARY -> 0xE634D399.toInt()
            SafeZoneGlowTier.STRONG_BEACON -> 0xCC10B981.toInt()
            SafeZoneGlowTier.GENTLE_SAFE -> 0x9910B981.toInt()
        }
        val glowPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = RadialGradient(
                cx, cy, cx,
                intArrayOf(outerGlowAlpha, 0x5510B981, 0x0010B981),
                floatArrayOf(0.28f, 0.65f, 1f),
                Shader.TileMode.CLAMP
            )
        }
        canvas.drawCircle(cx, cy, cx, glowPaint)

        val ringColor = if (isSelected) 0xFF4A1942.toInt() else 0xFFFFFFFF.toInt()
        val coreColor = if (tier == SafeZoneGlowTier.RADIANT_SANCTUARY) 0xFF059669.toInt() else 0xFF0F766E.toInt()
        canvas.drawCircle(cx, cy, cx * 0.56f, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = ringColor })
        canvas.drawCircle(cx, cy, cx * 0.45f, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = coreColor })

        val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = 0xFFFFFFFF.toInt()
            textSize = sizePx * 0.27f
            textAlign = Paint.Align.CENTER
            isFakeBoldText = true
        }
        val baseline = cy - (textPaint.descent() + textPaint.ascent()) / 2f
        canvas.drawText(score.toString(), cx, baseline, textPaint)

        BitmapDescriptorFactory.fromBitmap(bmp)
    }.getOrElse {
        BitmapDescriptorFactory.defaultMarker(BitmapDescriptorFactory.HUE_GREEN)
    }
}

/**
 * Companion map HUD overlay displaying the active route's live Safety Score badge, proportional
 * Green/Yellow/Red bar, and tapped-segment inspection popup directly over the map canvas.
 */
@Composable
fun RouteAnalysisScoreHud(
    activeRoute: SafeRouteOption?,
    selectedSegment: ColoredRouteSegment?,
    onDismissSegment: () -> Unit,
    modifier: Modifier = Modifier
) {
    if (activeRoute == null) return
    val semantic = SafeHerThemeTokens.semanticColors
    val (scoreBg, scoreFg, verdictTag) = when {
        activeRoute.overallSafetyScore >= 72 -> Triple(semantic.safeContainer, semantic.safe, "SAFE")
        activeRoute.overallSafetyScore >= 46 -> Triple(semantic.cautionContainer, semantic.caution, "CAUTION")
        else -> Triple(semantic.sosContainer, semantic.sos, "UNSAFE")
    }

    Column(
        modifier = modifier.widthIn(max = 260.dp),
        verticalArrangement = Arrangement.spacedBy(6.dp)
    ) {
        // Selected segment detail callout when user taps a Green/Yellow/Red polyline on the map
        AnimatedVisibility(
            visible = selectedSegment != null,
            enter = fadeIn(),
            exit = fadeOut()
        ) {
            selectedSegment?.let { seg ->
                val (segBg, segFg, segLabel) = when (seg.level) {
                    RouteSafetyLevel.SAFE -> Triple(semantic.safeContainer, semantic.safe, "GREEN • SAFE")
                    RouteSafetyLevel.CAUTION -> Triple(semantic.cautionContainer, semantic.caution, "YELLOW • CAUTION")
                    RouteSafetyLevel.UNSAFE -> Triple(semantic.sosContainer, semantic.sos, "RED • UNSAFE")
                }
                Surface(
                    color = MaterialTheme.colorScheme.surface.copy(alpha = 0.96f),
                    shape = RoundedCornerShape(14.dp),
                    border = BorderStroke(1.2.dp, segFg.copy(alpha = 0.55f)),
                    tonalElevation = 5.dp,
                    shadowElevation = 3.dp,
                    modifier = Modifier.testTag("route_analysis_segment_callout")
                ) {
                    Column(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                        verticalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Surface(color = segBg, shape = RoundedCornerShape(50)) {
                                Text(
                                    text = "$segLabel • ${seg.safetyScore}/100",
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.Bold,
                                    color = segFg,
                                    modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.dp)
                                )
                            }
                            IconButton(
                                onClick = onDismissSegment,
                                modifier = Modifier.size(24.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.Close,
                                    contentDescription = "Dismiss segment details",
                                    modifier = Modifier.size(14.dp)
                                )
                            }
                        }
                        Text(
                            text = seg.reason,
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurface,
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            text = "Stretch length: ${String.format(Locale.US, "%.2f", seg.distanceMeters / 1000.0)} km",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        }

        // Compact persistent Route Safety Score summary badge over map
        Surface(
            color = MaterialTheme.colorScheme.surface.copy(alpha = 0.94f),
            shape = RoundedCornerShape(14.dp),
            border = BorderStroke(1.dp, scoreFg.copy(alpha = 0.35f)),
            tonalElevation = 4.dp,
            shadowElevation = 2.dp,
            modifier = Modifier.testTag("route_analysis_score_hud")
        ) {
            Column(
                modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp),
                verticalArrangement = Arrangement.spacedBy(5.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Icon(
                        imageVector = if (activeRoute.overallSafetyScore >= 72) Icons.Filled.Shield else Icons.Filled.Warning,
                        contentDescription = null,
                        tint = scoreFg,
                        modifier = Modifier.size(15.dp)
                    )
                    Text(
                        text = "Safety ${activeRoute.overallSafetyScore}/100",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Surface(color = scoreBg, shape = RoundedCornerShape(50)) {
                        Text(
                            text = verdictTag,
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = scoreFg,
                            modifier = Modifier.padding(horizontal = 6.dp, vertical = 1.dp)
                        )
                    }
                }
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(6.dp)
                        .clip(RoundedCornerShape(50))
                        .background(MaterialTheme.colorScheme.surfaceVariant)
                ) {
                    if (activeRoute.safePercent > 0) {
                        Box(
                            modifier = Modifier
                                .weight(activeRoute.safePercent.toFloat())
                                .fillMaxSize()
                                .background(semantic.safe)
                        )
                    }
                    if (activeRoute.cautionPercent > 0) {
                        Box(
                            modifier = Modifier
                                .weight(activeRoute.cautionPercent.toFloat())
                                .fillMaxSize()
                                .background(semantic.caution)
                        )
                    }
                    if (activeRoute.unsafePercent > 0) {
                        Box(
                            modifier = Modifier
                                .weight(activeRoute.unsafePercent.toFloat())
                                .fillMaxSize()
                                .background(semantic.sos)
                        )
                    }
                }
                Text(
                    text = "G ${activeRoute.safePercent}% • Y ${activeRoute.cautionPercent}% • R ${activeRoute.unsafePercent}% • Tap line",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }
    }
}
