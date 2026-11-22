package com.example.ui.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Bolt
import androidx.compose.material.icons.filled.TurnLeft
import androidx.compose.material.icons.filled.TurnRight
import androidx.compose.material.icons.filled.CenterFocusStrong
import androidx.compose.material.icons.filled.CloseFullscreen
import androidx.compose.material.icons.filled.DirectionsCar
import androidx.compose.material.icons.filled.DirectionsTransit
import androidx.compose.material.icons.automirrored.filled.DirectionsWalk
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.Flag
import androidx.compose.material.icons.filled.Layers
import androidx.compose.material.icons.filled.OpenInFull
import androidx.compose.material.icons.filled.RoundaboutRight
import androidx.compose.material.icons.filled.Route
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.Straight
import androidx.compose.material.icons.filled.Traffic
import androidx.compose.material.icons.filled.TwoWheeler
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.data.model.GeoPointModel
import com.example.data.model.MapLayerType
import com.example.data.model.RouteNavigationStep
import com.example.data.model.RouteStrategy
import com.example.data.model.RouteTravelMode
import com.example.data.model.SafeRouteOption
import com.example.ui.theme.SafeHerThemeTokens
import java.util.Locale

/**
 * 4-Mode Travel Selector Strip: Walking, 2-Wheeler, Driving, and Public Transit.
 */
@Composable
fun TravelModeSelectorStrip(
    selectedMode: RouteTravelMode,
    onSelectMode: (RouteTravelMode) -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        color = MaterialTheme.colorScheme.surfaceContainerLow,
        shape = RoundedCornerShape(16.dp),
        modifier = modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(4.dp),
            horizontalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            RouteTravelMode.entries.forEach { mode ->
                val isSelected = mode == selectedMode
                val icon = when (mode) {
                    RouteTravelMode.WALKING -> Icons.AutoMirrored.Filled.DirectionsWalk
                    RouteTravelMode.TWO_WHEELER -> Icons.Filled.TwoWheeler
                    RouteTravelMode.DRIVING -> Icons.Filled.DirectionsCar
                    RouteTravelMode.TRANSIT -> Icons.Filled.DirectionsTransit
                }
                Surface(
                    color = if (isSelected) MaterialTheme.colorScheme.primary else Color.Transparent,
                    contentColor = if (isSelected) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurfaceVariant,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .weight(1f)
                        .heightIn(min = 48.dp)
                        .clickable { onSelectMode(mode) }
                        .testTag("travel_mode_${mode.name.lowercase()}")
                ) {
                    Column(
                        modifier = Modifier.padding(vertical = 6.dp, horizontal = 4.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center
                    ) {
                        Icon(
                            imageVector = icon,
                            contentDescription = mode.label,
                            modifier = Modifier.size(18.dp)
                        )
                        Text(
                            text = mode.label,
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }
            }
        }
    }
}

/**
 * 3-Pillar Route Strategy Switcher: compares the winning Safest, Shortest, and Fastest/Closest
 * route side by side with ETA, km, and safety score.
 */
@Composable
fun RouteStrategyComparisonBar(
    routes: List<SafeRouteOption>,
    selectedStrategy: RouteStrategy,
    selectedRouteId: String?,
    onSelectStrategy: (RouteStrategy) -> Unit,
    modifier: Modifier = Modifier
) {
    if (routes.isEmpty()) return
    val semantic = SafeHerThemeTokens.semanticColors

    val safest = routes.firstOrNull { it.isRecommendedSafest } ?: routes.maxByOrNull { it.overallSafetyScore }
    val shortest = routes.firstOrNull { it.isShortest } ?: routes.minByOrNull { it.totalDistanceKm }
    val fastest = routes.firstOrNull { it.isFastest } ?: routes.minByOrNull { it.estimatedMinutes }

    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(6.dp)
    ) {
        Text(
            text = stringResource(R.string.safe_map_strategy_header),
            style = MaterialTheme.typography.labelLarge,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            StrategyWinnerTile(
                strategy = RouteStrategy.SAFEST,
                route = safest,
                icon = Icons.Filled.Shield,
                accentColor = semantic.safe,
                containerColor = semantic.safeContainer,
                isSelected = selectedStrategy == RouteStrategy.SAFEST ||
                    (safest != null && safest.id == selectedRouteId && selectedStrategy == RouteStrategy.SAFEST),
                onClick = { onSelectStrategy(RouteStrategy.SAFEST) },
                modifier = Modifier.weight(1f)
            )
            StrategyWinnerTile(
                strategy = RouteStrategy.SHORTEST,
                route = shortest,
                icon = Icons.Filled.Route,
                accentColor = MaterialTheme.colorScheme.primary,
                containerColor = MaterialTheme.colorScheme.primaryContainer,
                isSelected = selectedStrategy == RouteStrategy.SHORTEST,
                onClick = { onSelectStrategy(RouteStrategy.SHORTEST) },
                modifier = Modifier.weight(1f)
            )
            StrategyWinnerTile(
                strategy = RouteStrategy.FASTEST,
                route = fastest,
                icon = Icons.Filled.Bolt,
                accentColor = MaterialTheme.colorScheme.secondary,
                containerColor = MaterialTheme.colorScheme.secondaryContainer,
                isSelected = selectedStrategy == RouteStrategy.FASTEST,
                onClick = { onSelectStrategy(RouteStrategy.FASTEST) },
                modifier = Modifier.weight(1f)
            )
        }
    }
}

@Composable
private fun StrategyWinnerTile(
    strategy: RouteStrategy,
    route: SafeRouteOption?,
    icon: ImageVector,
    accentColor: Color,
    containerColor: Color,
    isSelected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        color = if (isSelected) containerColor else MaterialTheme.colorScheme.surface,
        shape = RoundedCornerShape(16.dp),
        border = BorderStroke(
            width = if (isSelected) 2.dp else 1.dp,
            color = if (isSelected) accentColor else MaterialTheme.colorScheme.outlineVariant
        ),
        tonalElevation = if (isSelected) 3.dp else 0.dp,
        modifier = modifier
            .heightIn(min = 78.dp)
            .clickable(onClick = onClick)
            .testTag("route_strategy_${strategy.name.lowercase()}")
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 9.dp),
            verticalArrangement = Arrangement.spacedBy(3.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = accentColor,
                    modifier = Modifier.size(15.dp)
                )
                Text(
                    text = strategy.label,
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.Bold,
                    color = accentColor,
                    maxLines = 1
                )
            }
            if (route != null) {
                Text(
                    text = "${route.estimatedMinutes} min • ${String.format(Locale.US, "%.1f", route.totalDistanceKm)} km",
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.onSurface,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Text(
                    text = "Safety ${route.overallSafetyScore}/100",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1
                )
            }
        }
    }
}

/**
 * Floating Right-Edge Map Control Stack:
 * - Layers Menu (Standard / Satellite / Terrain / Hybrid)
 * - Live Traffic Overlay Toggle
 * - Recenter Route Bounds
 * - Expand / Collapse Map Height
 */
@Composable
fun FloatingMapControlStack(
    mapLayerType: MapLayerType,
    trafficEnabled: Boolean,
    isMapExpanded: Boolean,
    onSelectLayer: (MapLayerType) -> Unit,
    onToggleTraffic: () -> Unit,
    onRecenter: () -> Unit,
    onToggleExpand: () -> Unit,
    modifier: Modifier = Modifier
) {
    var layersMenuExpanded by remember { mutableStateOf(false) }
    val semantic = SafeHerThemeTokens.semanticColors

    Column(
        modifier = modifier,
        verticalArrangement = Arrangement.spacedBy(6.dp),
        horizontalAlignment = Alignment.End
    ) {
        Box {
            Surface(
                color = MaterialTheme.colorScheme.surface.copy(alpha = 0.94f),
                shape = CircleShape,
                tonalElevation = 4.dp,
                shadowElevation = 2.dp,
                modifier = Modifier.size(44.dp)
            ) {
                IconButton(
                    onClick = { layersMenuExpanded = true },
                    modifier = Modifier.testTag("map_layers_button")
                ) {
                    Icon(
                        imageVector = Icons.Filled.Layers,
                        contentDescription = stringResource(R.string.safe_map_layers_desc),
                        tint = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.size(20.dp)
                    )
                }
            }
            DropdownMenu(
                expanded = layersMenuExpanded,
                onDismissRequest = { layersMenuExpanded = false }
            ) {
                MapLayerType.entries.forEach { layer ->
                    DropdownMenuItem(
                        text = {
                            Text(
                                text = if (layer == mapLayerType) "${layer.label} ✓" else layer.label,
                                fontWeight = if (layer == mapLayerType) FontWeight.Bold else FontWeight.Normal
                            )
                        },
                        onClick = {
                            onSelectLayer(layer)
                            layersMenuExpanded = false
                        }
                    )
                }
            }
        }

        Surface(
            color = if (trafficEnabled) semantic.safeContainer.copy(alpha = 0.96f) else MaterialTheme.colorScheme.surface.copy(alpha = 0.94f),
            shape = CircleShape,
            tonalElevation = 4.dp,
            shadowElevation = 2.dp,
            modifier = Modifier.size(44.dp)
        ) {
            IconButton(
                onClick = onToggleTraffic,
                modifier = Modifier.testTag("map_traffic_button")
            ) {
                Icon(
                    imageVector = Icons.Filled.Traffic,
                    contentDescription = stringResource(R.string.safe_map_traffic_desc),
                    tint = if (trafficEnabled) semantic.safe else MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.size(20.dp)
                )
            }
        }

        Surface(
            color = MaterialTheme.colorScheme.surface.copy(alpha = 0.94f),
            shape = CircleShape,
            tonalElevation = 4.dp,
            shadowElevation = 2.dp,
            modifier = Modifier.size(44.dp)
        ) {
            IconButton(
                onClick = onRecenter,
                modifier = Modifier.testTag("map_recenter_button")
            ) {
                Icon(
                    imageVector = Icons.Filled.CenterFocusStrong,
                    contentDescription = stringResource(R.string.safe_map_recenter_desc),
                    tint = MaterialTheme.colorScheme.onSurface,
                    modifier = Modifier.size(20.dp)
                )
            }
        }

        Surface(
            color = MaterialTheme.colorScheme.surface.copy(alpha = 0.94f),
            shape = CircleShape,
            tonalElevation = 4.dp,
            shadowElevation = 2.dp,
            modifier = Modifier.size(44.dp)
        ) {
            IconButton(
                onClick = onToggleExpand,
                modifier = Modifier.testTag("map_expand_button")
            ) {
                Icon(
                    imageVector = if (isMapExpanded) Icons.Filled.CloseFullscreen else Icons.Filled.OpenInFull,
                    contentDescription = stringResource(R.string.safe_map_expand_desc),
                    tint = MaterialTheme.colorScheme.onSurface,
                    modifier = Modifier.size(19.dp)
                )
            }
        }
    }
}

/**
 * Expandable Turn-by-Turn Directions Card displaying real Google Directions / OSRM maneuvers
 * and Public Transit line/stop chips. Tapping any step focuses the map camera on that turn!
 */
@Composable
fun TurnByTurnDirectionsCard(
    route: SafeRouteOption,
    onFocusStep: (GeoPointModel) -> Unit,
    modifier: Modifier = Modifier
) {
    if (route.steps.isEmpty()) return
    var expanded by remember(route.id) { mutableStateOf(true) }
    val semantic = SafeHerThemeTokens.semanticColors

    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        shape = RoundedCornerShape(18.dp),
        modifier = modifier
            .fillMaxWidth()
            .testTag("turn_by_turn_card")
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { expanded = !expanded },
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "${stringResource(R.string.safe_map_steps_title)} (${route.steps.size} steps)",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = "${route.travelMode.label} • Tap any step to zoom on map",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                Icon(
                    imageVector = if (expanded) Icons.Filled.ExpandLess else Icons.Filled.ExpandMore,
                    contentDescription = if (expanded) "Collapse steps" else "Expand steps",
                    tint = MaterialTheme.colorScheme.primary
                )
            }

            AnimatedVisibility(visible = expanded) {
                Column(
                    modifier = Modifier.padding(top = 10.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    route.steps.forEachIndexed { idx, step ->
                        NavigationStepRow(
                            step = step,
                            safeColor = semantic.safe,
                            safeContainer = semantic.safeContainer,
                            onClick = { onFocusStep(step.startLocation) }
                        )
                        if (idx < route.steps.lastIndex) {
                            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.45f))
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun NavigationStepRow(
    step: RouteNavigationStep,
    safeColor: Color,
    safeContainer: Color,
    onClick: () -> Unit
) {
    val icon = when {
        step.maneuver.contains("transit") || step.transitLineName != null -> Icons.Filled.DirectionsTransit
        step.maneuver.contains("left") -> Icons.Filled.TurnLeft
        step.maneuver.contains("right") -> Icons.Filled.TurnRight
        step.maneuver.contains("roundabout") -> Icons.Filled.RoundaboutRight
        step.maneuver.contains("arrive") -> Icons.Filled.Flag
        else -> Icons.Filled.Straight
    }

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .padding(vertical = 4.dp),
        verticalAlignment = Alignment.Top,
        horizontalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Surface(
            color = if (step.transitLineName != null) safeContainer else MaterialTheme.colorScheme.surfaceContainerLow,
            shape = CircleShape,
            modifier = Modifier.size(32.dp)
        ) {
            Box(contentAlignment = Alignment.Center) {
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = if (step.transitLineName != null) safeColor else MaterialTheme.colorScheme.primary,
                    modifier = Modifier.size(18.dp)
                )
            }
        }
        Column(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(3.dp)
        ) {
            Text(
                text = step.instruction,
                style = MaterialTheme.typography.bodySmall,
                fontWeight = FontWeight.Medium,
                color = MaterialTheme.colorScheme.onSurface
            )
            if (!step.transitLineName.isNullOrBlank()) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Surface(
                        color = safeContainer,
                        shape = RoundedCornerShape(6.dp)
                    ) {
                        Text(
                            text = "${step.transitVehicle ?: "Transit"} ${step.transitLineName}",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = safeColor,
                            modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                        )
                    }
                    if (step.transitStopsCount > 0) {
                        Text(
                            text = "${step.transitStopsCount} stops",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
            if (!step.departureStop.isNullOrBlank() && !step.arrivalStop.isNullOrBlank()) {
                Text(
                    text = "${step.departureStop} → ${step.arrivalStop}",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            val meta = listOf(step.distanceText, step.durationText).filter { it.isNotBlank() }.joinToString(" • ")
            if (meta.isNotBlank()) {
                Text(
                    text = meta,
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}
