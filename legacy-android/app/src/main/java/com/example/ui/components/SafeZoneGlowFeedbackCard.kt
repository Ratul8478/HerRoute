package com.example.ui.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CellTower
import androidx.compose.material.icons.filled.Directions
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.FamilyRestroom
import androidx.compose.material.icons.filled.MyLocation
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.SignalCellular4Bar
import androidx.compose.material.icons.filled.SignalCellularAlt
import androidx.compose.material.icons.filled.SignalWifi4Bar
import androidx.compose.material.icons.filled.VerifiedUser
import androidx.compose.material.icons.automirrored.filled.VolumeOff
import androidx.compose.material.icons.automirrored.filled.VolumeUp
import androidx.compose.material.icons.filled.WifiOff
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.data.model.GlowingSafeZone
import com.example.data.model.LocalNetworkActivitySnapshot
import com.example.data.model.LocalNetworkTransport
import com.example.data.model.SafeZoneGlowTier
import com.example.data.model.SafetyScoreBreakdown
import com.example.ui.theme.SafeHerThemeTokens
import java.util.Locale

private val LuminousEmerald = Color(0xFF10B981)

/**
 * Compact live telemetry bar displaying the device's real-time Local Network Activity status
 * (Wi-Fi / Cellular bars & SOS readiness), active glowing safe areas count (>= 72),
 * and an accessible one-tap Chime/Haptic mute toggle.
 */
@Composable
fun LiveNetworkGlowStatusBar(
    networkSnapshot: LocalNetworkActivitySnapshot,
    glowingZoneCount: Int,
    optInPulseCount: Int,
    chimeSoundEnabled: Boolean,
    onToggleChime: () -> Unit,
    modifier: Modifier = Modifier
) {
    val semantic = SafeHerThemeTokens.semanticColors
    val isOffline = networkSnapshot.transport == LocalNetworkTransport.OFFLINE
    val isStrong = networkSnapshot.sosSignalScore >= 75

    val (signalIcon, signalTint, signalBg) = when {
        isOffline -> Triple(Icons.Filled.WifiOff, semantic.sos, semantic.sosContainer)
        networkSnapshot.transport == LocalNetworkTransport.WIFI ->
            Triple(Icons.Filled.SignalWifi4Bar, semantic.safe, semantic.safeContainer)
        isStrong -> Triple(Icons.Filled.SignalCellular4Bar, semantic.safe, semantic.safeContainer)
        else -> Triple(Icons.Filled.SignalCellularAlt, semantic.caution, semantic.cautionContainer)
    }

    Surface(
        color = MaterialTheme.colorScheme.surface,
        shape = RoundedCornerShape(18.dp),
        border = BorderStroke(
            width = 1.dp,
            color = if (glowingZoneCount > 0 && !isOffline) LuminousEmerald.copy(alpha = 0.45f)
            else MaterialTheme.colorScheme.outlineVariant
        ),
        tonalElevation = 1.dp,
        modifier = modifier
            .fillMaxWidth()
            .testTag("live_network_glow_status_bar")
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Surface(
                color = signalBg,
                shape = CircleShape,
                modifier = Modifier.size(36.dp)
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(
                        imageVector = signalIcon,
                        contentDescription = stringResource(R.string.safe_map_network_signal_desc),
                        tint = signalTint,
                        modifier = Modifier.size(19.dp)
                    )
                }
            }

            Column(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(2.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Text(
                        text = networkSnapshot.statusLabel,
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f, fill = false)
                    )
                    Surface(
                        color = if (glowingZoneCount > 0) semantic.safeContainer else MaterialTheme.colorScheme.surfaceVariant,
                        shape = RoundedCornerShape(50)
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            if (glowingZoneCount > 0) {
                                SanctuaryGlowDot(size = 7.dp)
                            }
                            Text(
                                text = "$glowingZoneCount Glow ≥72",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = if (glowingZoneCount > 0) semantic.safe else MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
                Text(
                    text = "SOS Link ${networkSnapshot.sosSignalScore}% • $optInPulseCount opt-in pulse(s) • ${networkSnapshot.detailLabel}",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }

            IconButton(
                onClick = onToggleChime,
                modifier = Modifier
                    .minimumInteractiveComponentSize()
                    .testTag("safe_map_chime_toggle")
            ) {
                Icon(
                    imageVector = if (chimeSoundEnabled) Icons.AutoMirrored.Filled.VolumeUp else Icons.AutoMirrored.Filled.VolumeOff,
                    contentDescription = if (chimeSoundEnabled) {
                        stringResource(R.string.safe_map_mute_chime_desc)
                    } else {
                        stringResource(R.string.safe_map_unmute_chime_desc)
                    },
                    tint = if (chimeSoundEnabled) semantic.safe else MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.size(20.dp)
                )
            }
        }
    }
}

/**
 * Reassuring emerald status banner displayed when the user's active origin/location sits inside
 * a qualifying glowing designated safe area (score >= 72).
 */
@Composable
fun EnteredSafeZoneBanner(
    zone: GlowingSafeZone,
    onInspect: () -> Unit,
    modifier: Modifier = Modifier
) {
    val semantic = SafeHerThemeTokens.semanticColors
    Surface(
        color = semantic.safeContainer,
        shape = RoundedCornerShape(16.dp),
        border = BorderStroke(1.2.dp, LuminousEmerald.copy(alpha = 0.65f)),
        modifier = modifier
            .fillMaxWidth()
            .clickable(onClick = onInspect)
            .testTag("entered_safe_zone_banner")
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            SanctuaryGlowDot(size = 13.dp)
            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(
                    text = "Inside Glowing Safe Area • ${zone.glowTier.shortLabel}",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Bold,
                    color = semantic.safe
                )
                Text(
                    text = "${zone.name} (${zone.safetyScore}/100) — tap for live breakdown",
                    style = MaterialTheme.typography.bodySmall,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.onSurface,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
            Icon(
                imageVector = Icons.Filled.VerifiedUser,
                contentDescription = null,
                tint = semantic.safe,
                modifier = Modifier.size(20.dp)
            )
        }
    }
}

/**
 * Expandable Live Safety Score Breakdown Card showing the 4 weighted scoring pillars
 * (Family-Safe Hotspot Cluster, Local Network & Community Activity, Community Trust,
 * and Risk & Late-Hour Modulation) for the active or top glowing designated safe sanctuary.
 */
@Composable
fun LiveHotspotScoreBreakdownCard(
    zone: GlowingSafeZone,
    showSimulationPreview: Boolean,
    onFocusOnMap: () -> Unit,
    onRouteToZone: () -> Unit,
    onShareSafeSpot: () -> Unit,
    modifier: Modifier = Modifier
) {
    val semantic = SafeHerThemeTokens.semanticColors
    var expanded by remember(zone.id) { mutableStateOf(true) }
    val borderAlpha = (0.35f + zone.glowIntensity * 0.55f).coerceIn(0.35f, 0.90f)

    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        shape = RoundedCornerShape(20.dp),
        border = BorderStroke(
            width = if (zone.glowTier == SafeZoneGlowTier.RADIANT_SANCTUARY) 1.5.dp else 1.dp,
            color = LuminousEmerald.copy(alpha = borderAlpha)
        ),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        modifier = modifier
            .fillMaxWidth()
            .testTag("live_hotspot_score_breakdown_card")
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            // Header row (clickable to expand/collapse)
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { expanded = !expanded },
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(semantic.safeContainer),
                    contentAlignment = Alignment.Center
                ) {
                    SanctuaryGlowDot(size = 14.dp)
                }

                Column(
                    modifier = Modifier.weight(1f),
                    verticalArrangement = Arrangement.spacedBy(3.dp)
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Surface(
                            color = semantic.safeContainer,
                            shape = RoundedCornerShape(50)
                        ) {
                            Text(
                                text = zone.glowTier.shortLabel,
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = semantic.safe,
                                modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.dp)
                            )
                        }
                        if (zone.isDesignatedSafeArea) {
                            Surface(
                                color = MaterialTheme.colorScheme.primaryContainer,
                                shape = RoundedCornerShape(50)
                            ) {
                                Text(
                                    text = "DESIGNATED AREA",
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.Bold,
                                    color = MaterialTheme.colorScheme.primary,
                                    modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.dp)
                                )
                            }
                        }
                    }
                    Text(
                        text = zone.name,
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    val distSuffix = zone.distanceFromOriginMeters?.let { meters ->
                        if (meters >= 1000.0) {
                            " • ${String.format(Locale.US, "%.1f", meters / 1000.0)} km away"
                        } else {
                            " • ${meters.toInt()} m away"
                        }
                    }.orEmpty()
                    Text(
                        text = "${zone.category}$distSuffix",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }

                Surface(
                    color = semantic.safeContainer,
                    shape = RoundedCornerShape(14.dp),
                    border = BorderStroke(1.dp, LuminousEmerald.copy(alpha = 0.55f))
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                    ) {
                        Text(
                            text = "${zone.safetyScore}",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.ExtraBold,
                            color = semantic.safe
                        )
                        Text(
                            text = "GLOW ${(zone.glowIntensity * 100).toInt()}%",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = semantic.safe
                        )
                    }
                }

                Icon(
                    imageVector = if (expanded) Icons.Filled.ExpandLess else Icons.Filled.ExpandMore,
                    contentDescription = if (expanded) "Collapse score breakdown" else "Expand score breakdown",
                    tint = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }

            AnimatedVisibility(
                visible = expanded,
                enter = expandVertically() + fadeIn(),
                exit = shrinkVertically() + fadeOut()
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)

                    ScoreBreakdownPillarsContent(
                        breakdown = zone.scoreBreakdown,
                        showSimulationPreview = showSimulationPreview
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Button(
                            onClick = onRouteToZone,
                            colors = ButtonDefaults.buttonColors(
                                containerColor = semantic.safe,
                                contentColor = Color.White
                            ),
                            shape = RoundedCornerShape(12.dp),
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp),
                            modifier = Modifier
                                .weight(1f)
                                .testTag("breakdown_route_to_safe_area_btn")
                        ) {
                            Icon(Icons.Filled.Directions, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(5.dp))
                            Text("Route Here", maxLines = 1, overflow = TextOverflow.Ellipsis)
                        }
                        OutlinedButton(
                            onClick = onFocusOnMap,
                            shape = RoundedCornerShape(12.dp),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 8.dp),
                            modifier = Modifier.testTag("breakdown_focus_map_btn")
                        ) {
                            Icon(Icons.Filled.MyLocation, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(4.dp))
                            Text("Locate")
                        }
                        OutlinedButton(
                            onClick = onShareSafeSpot,
                            shape = RoundedCornerShape(12.dp),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 8.dp),
                            modifier = Modifier.testTag("breakdown_share_spot_btn")
                        ) {
                            Icon(
                                imageVector = Icons.Filled.Share,
                                contentDescription = stringResource(R.string.safe_map_share_zone_desc),
                                modifier = Modifier.size(16.dp)
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun ScoreBreakdownPillarsContent(
    breakdown: SafetyScoreBreakdown,
    showSimulationPreview: Boolean
) {
    val semantic = SafeHerThemeTokens.semanticColors
    Column(verticalArrangement = Arrangement.spacedBy(9.dp)) {
        Text(
            text = stringResource(R.string.safe_map_live_breakdown_title),
            style = MaterialTheme.typography.labelMedium,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.primary
        )

        // Pillar 1: Family-Safe Hotspot Cluster
        ScoreFactorProgressRow(
            title = "Family-Safe Hotspot Cluster",
            scoreLabel = "${breakdown.familyHotspotPoints}/${breakdown.familyHotspotMax} pts",
            progress = breakdown.familyHotspotPoints.toFloat() / breakdown.familyHotspotMax.coerceAtLeast(1),
            barColor = semantic.safe,
            note = breakdown.familyHotspotNote
        )

        // Pillar 2: Local Network & Community Activity
        ScoreFactorProgressRow(
            title = "Local Network & SafeHer Activity",
            scoreLabel = "${breakdown.localNetworkTotalPoints}/${breakdown.localNetworkMax} pts",
            progress = breakdown.localNetworkTotalPoints.toFloat() / breakdown.localNetworkMax.coerceAtLeast(1),
            barColor = LuminousEmerald,
            note = breakdown.networkActivityNote
        )

        // Transparent sub-signal chips for Local Network pillar
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            SignalContributionPill(
                label = "Device Signal +${breakdown.deviceSignalPoints}",
                bg = semantic.safeContainer,
                fg = semantic.safe
            )
            SignalContributionPill(
                label = "SafeHer Pulses +${breakdown.optInPulsePoints}",
                bg = MaterialTheme.colorScheme.primaryContainer,
                fg = MaterialTheme.colorScheme.primary
            )
            if (showSimulationPreview && breakdown.simulationPoints > 0) {
                SignalContributionPill(
                    label = "Sim +${breakdown.simulationPoints}",
                    bg = semantic.cautionContainer,
                    fg = semantic.caution
                )
            }
        }

        // Pillar 3: Community Trust & Verification
        ScoreFactorProgressRow(
            title = "Community Trust & Verification",
            scoreLabel = "${breakdown.communityTrustPoints}/${breakdown.communityTrustMax} pts",
            progress = breakdown.communityTrustPoints.toFloat() / breakdown.communityTrustMax.coerceAtLeast(1),
            barColor = MaterialTheme.colorScheme.primary,
            note = breakdown.communityTrustNote
        )

        // Pillar 4: Risk & Time-of-Day Modulation
        val riskSign = if (breakdown.riskAndTimeAdjustment >= 0) "+" else ""
        val riskColor = when {
            breakdown.riskAndTimeAdjustment >= 0 -> semantic.safe
            breakdown.riskAndTimeAdjustment >= -8 -> semantic.caution
            else -> semantic.sos
        }
        val normalizedRisk = ((breakdown.riskAndTimeAdjustment + 25f) / 35f).coerceIn(0.08f, 1f)
        ScoreFactorProgressRow(
            title = "Risk & Time-of-Day Modulation",
            scoreLabel = "$riskSign${breakdown.riskAndTimeAdjustment} pts",
            progress = normalizedRisk,
            barColor = riskColor,
            note = breakdown.riskNote
        )
    }
}

@Composable
private fun ScoreFactorProgressRow(
    title: String,
    scoreLabel: String,
    progress: Float,
    barColor: Color,
    note: String
) {
    val animatedFraction by animateFloatAsState(
        targetValue = progress.coerceIn(0.04f, 1f),
        animationSpec = tween(durationMillis = 420),
        label = "pillar_bar_progress"
    )
    Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = title,
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.SemiBold,
                color = MaterialTheme.colorScheme.onSurface
            )
            Text(
                text = scoreLabel,
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.Bold,
                color = barColor
            )
        }
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(7.dp)
                .clip(RoundedCornerShape(50))
                .background(MaterialTheme.colorScheme.surfaceVariant)
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth(animatedFraction)
                    .fillMaxHeight()
                    .clip(RoundedCornerShape(50))
                    .background(barColor)
            )
        }
        Text(
            text = note,
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            maxLines = 2,
            overflow = TextOverflow.Ellipsis
        )
    }
}

@Composable
private fun SignalContributionPill(
    label: String,
    bg: Color,
    fg: Color
) {
    Surface(color = bg, shape = RoundedCornerShape(50)) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.SemiBold,
            color = fg,
            maxLines = 1,
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
        )
    }
}

/**
 * Upgraded Glowing Safe-Zone Popup Dialog with the complete 4-pillar live score breakdown,
 * dynamic glow tier badge, and optional explicitly badged Simulation Preview disclosure.
 */
@Composable
fun GlowingSafeZoneBreakdownDialog(
    zone: GlowingSafeZone,
    showSimulationPreview: Boolean,
    onDismiss: () -> Unit,
    onRouteInApp: () -> Unit,
    onNavigateExternal: () -> Unit
) {
    val semantic = SafeHerThemeTokens.semanticColors
    AlertDialog(
        onDismissRequest = onDismiss,
        icon = {
            Box(
                modifier = Modifier
                    .size(56.dp)
                    .clip(CircleShape)
                    .background(semantic.safeContainer),
                contentAlignment = Alignment.Center
            ) {
                SanctuaryGlowDot(size = 18.dp)
            }
        },
        title = {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Surface(color = semantic.safeContainer, shape = RoundedCornerShape(50)) {
                    Text(
                        text = "${zone.glowTier.badgeLabel.uppercase(Locale.US)} • ${zone.safetyScore}/100",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        color = semantic.safe,
                        modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp)
                    )
                }
                Spacer(Modifier.height(4.dp))
                Text(zone.name, fontWeight = FontWeight.Bold)
                Text(
                    text = zone.category,
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(
                    text = zone.highlightReason,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )

                ScoreBreakdownPillarsContent(
                    breakdown = zone.scoreBreakdown,
                    showSimulationPreview = showSimulationPreview
                )

                Surface(
                    color = semantic.safeContainer,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(10.dp),
                        verticalArrangement = Arrangement.spacedBy(3.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(5.dp)
                        ) {
                            Icon(Icons.Filled.FamilyRestroom, contentDescription = null, tint = semantic.safe, modifier = Modifier.size(15.dp))
                            Text(
                                text = "VERIFIED HOTSPOT SNAPSHOT",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = semantic.safe
                            )
                        }
                        Text(
                            text = "• Family & Safe-Haven POIs: ${zone.familyPoiCount} • Opt-In Sisters: ${zone.optInPresenceCount} (${zone.familyGroupPresenceCount} family)",
                            style = MaterialTheme.typography.labelSmall
                        )
                        Text(
                            text = "• Live Network: ${zone.localNetworkSummary.ifBlank { "Active" }} • Nearby Hazards: ${zone.nearbyHazardReports}",
                            style = MaterialTheme.typography.labelSmall
                        )
                    }
                }

                if (showSimulationPreview) {
                    Surface(
                        color = semantic.cautionContainer,
                        shape = RoundedCornerShape(14.dp),
                        border = BorderStroke(1.dp, semantic.caution.copy(alpha = 0.45f)),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(10.dp),
                            verticalArrangement = Arrangement.spacedBy(3.dp)
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(5.dp)
                            ) {
                                Icon(Icons.Filled.CellTower, contentDescription = null, tint = semantic.caution, modifier = Modifier.size(15.dp))
                                Text(
                                    text = "SIMULATION PREVIEW • ${zone.simulatedSector.sectorId}",
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.Bold,
                                    color = semantic.caution
                                )
                            }
                            Text(
                                text = "• Simulated Active Phones: ~${zone.simulatedSector.estimatedActiveDevices} • Family Ratio: ${zone.simulatedSector.estimatedFamilySharePercent}% • Solo-Male Cluster: ${zone.simulatedSector.estimatedMaleOnlyCrowdPercent}%",
                                style = MaterialTheme.typography.labelSmall
                            )
                            Text(
                                text = "Illustrative preview only — Android & carriers never expose real subscriber or gender lists.",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }
        },
        confirmButton = {
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                OutlinedButton(
                    onClick = onRouteInApp,
                    modifier = Modifier.testTag("glowing_zone_route_in_app_button")
                ) {
                    Icon(Icons.Filled.Shield, contentDescription = null, modifier = Modifier.size(15.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("Route Here")
                }
                Button(
                    onClick = onNavigateExternal,
                    colors = ButtonDefaults.buttonColors(containerColor = semantic.safe, contentColor = Color.White),
                    modifier = Modifier.testTag("glowing_zone_navigate_button")
                ) {
                    Icon(Icons.Filled.Directions, contentDescription = null, modifier = Modifier.size(15.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("Maps")
                }
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Close")
            }
        }
    )
}

@Composable
fun SanctuaryGlowDot(size: Dp = 11.dp) {
    val transition = rememberInfiniteTransition(label = "sanctuary_dot_glow")
    val scale by transition.animateFloat(
        initialValue = 0.85f,
        targetValue = 1.50f,
        animationSpec = infiniteRepeatable(
            animation = tween(900),
            repeatMode = RepeatMode.Reverse
        ),
        label = "sanctuary_dot_scale"
    )
    Box(contentAlignment = Alignment.Center, modifier = Modifier.size(size + 6.dp)) {
        Box(
            modifier = Modifier
                .size(size)
                .scale(scale)
                .clip(CircleShape)
                .background(LuminousEmerald.copy(alpha = 0.36f))
        )
        Box(
            modifier = Modifier
                .size(size * 0.72f)
                .clip(CircleShape)
                .background(Color(0xFF0F766E))
        )
    }
}
