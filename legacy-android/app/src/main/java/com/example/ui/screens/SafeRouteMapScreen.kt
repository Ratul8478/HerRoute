package com.example.ui.screens

import android.Manifest
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AddLocationAlt
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.CellTower
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Directions
import androidx.compose.material.icons.filled.FamilyRestroom
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.MyLocation
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Sensors
import androidx.compose.material.icons.filled.SwapVert
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.R
import com.example.core.UiState
import com.example.data.device.DeviceSafetyHelpers
import com.example.data.model.ColoredRouteSegment
import com.example.data.model.GeoPointModel
import com.example.data.model.GeocodedPlace
import com.example.data.model.GlowingSafeZone
import com.example.data.model.MapPinDropMode
import com.example.data.model.RouteSafetyLevel
import com.example.data.model.RouteStrategy
import com.example.data.model.SafeRouteOption
import com.example.data.remote.OpenRouteSafetyService
import com.example.ui.components.EnteredSafeZoneBanner
import com.example.ui.components.FloatingMapControlStack
import com.example.ui.components.GlowingSafeZoneBreakdownDialog
import com.example.ui.components.LiveHotspotScoreBreakdownCard
import com.example.ui.components.LiveNetworkGlowStatusBar
import com.example.ui.components.RouteAnalysisScoreHud
import com.example.ui.components.RouteStrategyComparisonBar
import com.example.ui.components.SafeRouteMapCanvas
import com.example.ui.components.TravelModeSelectorStrip
import com.example.ui.components.TurnByTurnDirectionsCard
import com.example.ui.components.isGoogleMapsSdkConfigured
import com.example.ui.theme.SafeHerThemeTokens
import com.example.viewmodel.AiTaskState
import com.example.viewmodel.SafeHerViewModel
import kotlinx.coroutines.launch
import java.util.Locale

/**
 * Complete Google Maps & Multi-Modal Safe Home Route Navigator:
 * - Compares Safest, Shortest, and Fastest/Closest routes across Walking, 2-Wheeler, Driving, and Transit
 * - Divides every route into 3-color Green (Safe), Yellow (Caution), and Red (Unsafe) stretches
 * - Highlights family-dense, low-risk corridors with animated glowing green popups
 * - Supports Google Directions + Traffic + Places + Nearby Safe Havens (with OSRM/OSM fallback),
 *   tap-to-pin reverse geocoding, map layer controls, and interactive turn-by-turn navigation steps.
 */
@Composable
fun SafeRouteMapSection(
    viewModel: SafeHerViewModel,
    bottomPadding: Dp
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val semantic = SafeHerThemeTokens.semanticColors

    val selectedCity by viewModel.selectedCity.collectAsStateWithLifecycle()
    val originLabel by viewModel.routeOriginLabel.collectAsStateWithLifecycle()
    val originCoord by viewModel.routeOriginCoord.collectAsStateWithLifecycle()
    val destLabel by viewModel.routeDestLabel.collectAsStateWithLifecycle()
    val destCoord by viewModel.routeDestCoord.collectAsStateWithLifecycle()
    val routesState by viewModel.safeRoutesState.collectAsStateWithLifecycle()
    val selectedRouteId by viewModel.selectedRouteId.collectAsStateWithLifecycle()
    val selectedZone by viewModel.selectedGlowingZone.collectAsStateWithLifecycle()
    val towerPreview by viewModel.towerSimulationPreview.collectAsStateWithLifecycle()
    val isSharingPresence by viewModel.isSharingAreaPresence.collectAsStateWithLifecycle()
    val presenceMode by viewModel.presenceMode.collectAsStateWithLifecycle()
    val areaPresenceState by viewModel.areaPresenceState.collectAsStateWithLifecycle()
    val verdictState by viewModel.routeAiVerdictState.collectAsStateWithLifecycle()
    val placeResults by viewModel.placeSearchResults.collectAsStateWithLifecycle()
    val placeSearching by viewModel.placeSearching.collectAsStateWithLifecycle()
    val actionBusy by viewModel.actionBusy.collectAsStateWithLifecycle()

    val travelMode by viewModel.routeTravelMode.collectAsStateWithLifecycle()
    val selectedStrategy by viewModel.selectedRouteStrategy.collectAsStateWithLifecycle()
    val mapLayerType by viewModel.mapLayerType.collectAsStateWithLifecycle()
    val trafficEnabled by viewModel.trafficLayerEnabled.collectAsStateWithLifecycle()
    val pinDropMode by viewModel.pinDropMode.collectAsStateWithLifecycle()
    val focusedStepCoord by viewModel.focusedStepCoord.collectAsStateWithLifecycle()
    val routingSourceBadge by viewModel.routingSourceBadge.collectAsStateWithLifecycle()
    val liveNetworkSnapshot by viewModel.liveNetworkSnapshot.collectAsStateWithLifecycle()
    val designatedGlowingZones by viewModel.designatedGlowingZones.collectAsStateWithLifecycle()
    val activeEnteredSafeZone by viewModel.activeEnteredSafeZone.collectAsStateWithLifecycle()
    val chimeSoundEnabled by viewModel.chimeSoundEnabled.collectAsStateWithLifecycle()

    var showPlacePickerMode by remember { mutableStateOf<String?>(null) } // "home" or "origin"
    var isMapExpanded by remember { mutableStateOf(false) }
    var recenterTrigger by remember { mutableIntStateOf(0) }
    var inspectedSegment by remember(selectedRouteId) { mutableStateOf<ColoredRouteSegment?>(null) }
    var lastChimedEnteredZoneId by remember { mutableStateOf<String?>(null) }
    var focusedBreakdownZoneId by remember { mutableStateOf<String?>(null) }
    val mapHeight by animateDpAsState(
        targetValue = if (isMapExpanded) 490.dp else 345.dp,
        label = "map_canvas_height"
    )

    val locationLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { grants ->
        val granted = grants.values.any { it }
        if (granted) {
            scope.launch {
                val loc = DeviceSafetyHelpers.captureBestLocation(context, selectedCity)
                viewModel.updateRouteOrigin(
                    label = if (loc.fromGps) "My Live GPS" else loc.label,
                    coord = GeoPointModel(loc.latitude, loc.longitude)
                )
            }
        }
    }

    LaunchedEffect(selectedCity) {
        if (originCoord == null || destCoord == null) {
            viewModel.prepareGoHomeRoute()
        }
    }

    // One-shot calm haptic + optional chime confirmation when origin locks inside a glowing designated safe area
    LaunchedEffect(activeEnteredSafeZone?.id) {
        val enteredId = activeEnteredSafeZone?.id
        if (enteredId != null && enteredId != lastChimedEnteredZoneId) {
            lastChimedEnteredZoneId = enteredId
            DeviceSafetyHelpers.playSafeZoneConfirmationFeedback(
                context = context,
                playChime = chimeSoundEnabled
            )
        }
    }

    val hubs = remember(selectedCity) { OpenRouteSafetyService.defaultHubsForCity(selectedCity) }
    val resolvedOrigin = originCoord ?: hubs.first().let { GeoPointModel(it.lat, it.lng) }
    val resolvedDest = destCoord ?: hubs.getOrElse(1) { hubs.first() }.let { GeoPointModel(it.lat, it.lng) }
    val routes = (routesState as? UiState.Success)?.data.orEmpty()
    val selectedRoute = remember(routes, selectedRouteId) {
        routes.firstOrNull { it.id == selectedRouteId } ?: routes.firstOrNull()
    }
    val mergedGlowingZones = remember(designatedGlowingZones, selectedRoute?.glowingZones) {
        designatedGlowingZones.ifEmpty { selectedRoute?.glowingZones.orEmpty() }
    }
    val breakdownZone = remember(focusedBreakdownZoneId, selectedZone, activeEnteredSafeZone, mergedGlowingZones) {
        selectedZone
            ?: mergedGlowingZones.firstOrNull { it.id == focusedBreakdownZoneId }
            ?: activeEnteredSafeZone
            ?: mergedGlowingZones.firstOrNull()
    }
    val activePresenceCount = (areaPresenceState as? UiState.Success)?.data?.size ?: 0
    val isGoogleActive = isGoogleMapsSdkConfigured()

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .testTag("safe_route_map_screen"),
        contentPadding = PaddingValues(
            start = 16.dp,
            end = 16.dp,
            top = 4.dp,
            bottom = bottomPadding + 108.dp
        ),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // 1. Origin <-> Destination Card with GPS, Swap, Refresh & Tap-to-Pin
        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                shape = RoundedCornerShape(20.dp),
                elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = stringResource(R.string.safe_map_title),
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        Surface(
                            color = if (isGoogleActive) semantic.safeContainer else MaterialTheme.colorScheme.primaryContainer,
                            shape = RoundedCornerShape(50)
                        ) {
                            Text(
                                text = if (isGoogleActive) routingSourceBadge else "OpenStreetMap Free",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.SemiBold,
                                color = if (isGoogleActive) semantic.safe else MaterialTheme.colorScheme.primary,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                                modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp)
                            )
                        }
                    }

                    // Origin row + GPS button
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Surface(
                            color = MaterialTheme.colorScheme.surfaceContainerLow,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier
                                .weight(1f)
                                .clickable { showPlacePickerMode = "origin" }
                                .testTag("safe_map_origin_button")
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 11.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.LocationOn,
                                    contentDescription = "Start location",
                                    tint = MaterialTheme.colorScheme.primary,
                                    modifier = Modifier.size(18.dp)
                                )
                                Spacer(Modifier.width(8.dp))
                                Text(
                                    text = "From: $originLabel",
                                    style = MaterialTheme.typography.bodySmall,
                                    fontWeight = FontWeight.Medium,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        }
                        Surface(
                            color = MaterialTheme.colorScheme.primaryContainer,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.size(48.dp)
                        ) {
                            IconButton(
                                onClick = {
                                    if (DeviceSafetyHelpers.hasLocationPermission(context)) {
                                        scope.launch {
                                            val loc = DeviceSafetyHelpers.captureBestLocation(context, selectedCity)
                                            viewModel.updateRouteOrigin(
                                                label = if (loc.fromGps) "My Live GPS" else loc.label,
                                                coord = GeoPointModel(loc.latitude, loc.longitude)
                                            )
                                        }
                                    } else {
                                        locationLauncher.launch(
                                            arrayOf(
                                                Manifest.permission.ACCESS_FINE_LOCATION,
                                                Manifest.permission.ACCESS_COARSE_LOCATION
                                            )
                                        )
                                    }
                                },
                                modifier = Modifier.testTag("safe_map_gps_button")
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.MyLocation,
                                    contentDescription = "Use current GPS location",
                                    tint = MaterialTheme.colorScheme.primary
                                )
                            }
                        }
                        Surface(
                            color = MaterialTheme.colorScheme.surfaceContainerLow,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.size(48.dp)
                        ) {
                            IconButton(
                                onClick = { viewModel.swapOriginAndDestination() },
                                modifier = Modifier.testTag("safe_map_swap_button")
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.SwapVert,
                                    contentDescription = stringResource(R.string.safe_map_swap_desc),
                                    tint = MaterialTheme.colorScheme.primary
                                )
                            }
                        }
                    }

                    // Destination / Saved Home row + Refresh
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Surface(
                            color = MaterialTheme.colorScheme.secondaryContainer.copy(alpha = 0.55f),
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier
                                .weight(1f)
                                .clickable { showPlacePickerMode = "home" }
                                .testTag("safe_map_home_button")
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 11.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.Home,
                                    contentDescription = "Home destination",
                                    tint = MaterialTheme.colorScheme.secondary,
                                    modifier = Modifier.size(18.dp)
                                )
                                Spacer(Modifier.width(8.dp))
                                Text(
                                    text = "To: ${destLabel.ifBlank { "Tap to set Home / Destination" }}",
                                    style = MaterialTheme.typography.bodySmall,
                                    fontWeight = FontWeight.SemiBold,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        }
                        Surface(
                            color = MaterialTheme.colorScheme.surfaceContainerLow,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.size(48.dp)
                        ) {
                            IconButton(
                                onClick = { viewModel.computeSafeHomeRoutes() },
                                modifier = Modifier.testTag("safe_map_refresh_button")
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.Refresh,
                                    contentDescription = "Refresh safe routes",
                                    tint = MaterialTheme.colorScheme.onSurface
                                )
                            }
                        }
                    }

                    // Tap-to-Pin Quick Controls
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        FilterChip(
                            selected = pinDropMode == MapPinDropMode.PICK_ORIGIN,
                            onClick = { viewModel.setPinDropMode(MapPinDropMode.PICK_ORIGIN) },
                            label = { Text("Pin Start on Map", style = MaterialTheme.typography.labelSmall) },
                            leadingIcon = {
                                Icon(Icons.Filled.AddLocationAlt, contentDescription = null, modifier = Modifier.size(15.dp))
                            },
                            modifier = Modifier
                                .weight(1f)
                                .testTag("safe_map_pin_origin_chip")
                        )
                        FilterChip(
                            selected = pinDropMode == MapPinDropMode.PICK_DESTINATION,
                            onClick = { viewModel.setPinDropMode(MapPinDropMode.PICK_DESTINATION) },
                            label = { Text("Pin Dest on Map", style = MaterialTheme.typography.labelSmall) },
                            leadingIcon = {
                                Icon(Icons.Filled.AddLocationAlt, contentDescription = null, modifier = Modifier.size(15.dp))
                            },
                            modifier = Modifier
                                .weight(1f)
                                .testTag("safe_map_pin_dest_chip")
                        )
                    }
                }
            }
        }

        // 2. 4-Mode Travel Selector (Walk, 2-Wheeler, Drive, Public Transit)
        item {
            TravelModeSelectorStrip(
                selectedMode = travelMode,
                onSelectMode = { viewModel.setTravelMode(it) }
            )
        }

        // 3. Clearly Badged Simulation Preview Banner (shown ONLY when toggled ON)
        item {
            AnimatedVisibility(visible = towerPreview) {
                Surface(
                    color = semantic.cautionContainer,
                    shape = RoundedCornerShape(16.dp),
                    border = BorderStroke(1.dp, semantic.caution.copy(alpha = 0.45f)),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("safe_map_simulation_banner")
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.Top,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Filled.CellTower,
                            contentDescription = null,
                            tint = semantic.caution,
                            modifier = Modifier.size(18.dp)
                        )
                        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text(
                                text = stringResource(R.string.safe_map_sim_banner_title),
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.Bold,
                                color = semantic.caution
                            )
                            Text(
                                text = stringResource(R.string.safe_map_sim_banner_body),
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                        }
                    }
                }
            }
        }

        // 3b. Live Local Network Activity & Glowing Safe-Area Status Bar
        item {
            LiveNetworkGlowStatusBar(
                networkSnapshot = liveNetworkSnapshot,
                glowingZoneCount = mergedGlowingZones.size,
                optInPulseCount = activePresenceCount,
                chimeSoundEnabled = chimeSoundEnabled,
                onToggleChime = { viewModel.toggleChimeSound() }
            )
        }

        // 3c. Active Entered Glowing Safe Area Lock Banner
        activeEnteredSafeZone?.let { enteredZone ->
            item {
                EnteredSafeZoneBanner(
                    zone = enteredZone,
                    onInspect = {
                        focusedBreakdownZoneId = enteredZone.id
                        DeviceSafetyHelpers.playSafeZoneConfirmationFeedback(context, chimeSoundEnabled)
                        viewModel.selectGlowingZone(enteredZone)
                    }
                )
            }
        }

        // 4. Interactive Dual-Engine Map Canvas with Layers, Traffic, Recenter, Expand & Tap-to-Pin
        item {
            Card(
                shape = RoundedCornerShape(22.dp),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(mapHeight)
                    .testTag("safe_map_canvas_card")
            ) {
                Box(modifier = Modifier.fillMaxSize()) {
                    SafeRouteMapCanvas(
                        origin = resolvedOrigin,
                        destination = resolvedDest,
                        routes = routes,
                        selectedRoute = selectedRoute,
                        glowingZones = mergedGlowingZones,
                        selectedZoneId = selectedZone?.id ?: breakdownZone?.id,
                        mapLayerType = mapLayerType,
                        trafficEnabled = trafficEnabled,
                        pinDropMode = pinDropMode,
                        focusedStepCoord = focusedStepCoord,
                        recenterTrigger = recenterTrigger,
                        selectedSegmentId = inspectedSegment?.id,
                        onSelectSegment = { seg ->
                            inspectedSegment = if (inspectedSegment?.id == seg.id) null else seg
                        },
                        onSelectGlowingZone = { zone ->
                            focusedBreakdownZoneId = zone.id
                            DeviceSafetyHelpers.playSafeZoneConfirmationFeedback(
                                context = context,
                                playChime = chimeSoundEnabled
                            )
                            viewModel.selectGlowingZone(zone)
                        },
                        onSelectRouteByTap = { viewModel.selectSafeRoute(it) },
                        onMapTap = { coord -> viewModel.handleMapTapPin(coord) },
                        modifier = Modifier.fillMaxSize()
                    )

                    // Top Floating 3-Color Route Safety Legend
                    Surface(
                        color = MaterialTheme.colorScheme.surface.copy(alpha = 0.94f),
                        shape = RoundedCornerShape(50),
                        tonalElevation = 4.dp,
                        modifier = Modifier
                            .align(Alignment.TopCenter)
                            .padding(top = 10.dp)
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            RouteLegendDot(color = semantic.safe, label = "Safe")
                            RouteLegendDot(color = semantic.caution, label = "Caution")
                            RouteLegendDot(color = semantic.sos, label = "Unsafe")
                            RouteLegendDot(color = Color(0xFF10B981), label = "Family Glow", pulsing = true)
                        }
                    }

                    // Bottom-Start Safety Score & Tapped Segment Analysis HUD Overlay
                    if (pinDropMode == MapPinDropMode.NONE && selectedRoute != null) {
                        RouteAnalysisScoreHud(
                            activeRoute = selectedRoute,
                            selectedSegment = inspectedSegment,
                            onDismissSegment = { inspectedSegment = null },
                            modifier = Modifier
                                .align(Alignment.BottomStart)
                                .padding(start = 10.dp, bottom = 10.dp)
                        )
                    }

                    // Right-Edge Floating Map Controls (Layers, Traffic, Recenter, Expand)
                    FloatingMapControlStack(
                        mapLayerType = mapLayerType,
                        trafficEnabled = trafficEnabled,
                        isMapExpanded = isMapExpanded,
                        onSelectLayer = { viewModel.setMapLayerType(it) },
                        onToggleTraffic = { viewModel.toggleTrafficLayer() },
                        onRecenter = {
                            viewModel.focusNavigationStep(null)
                            recenterTrigger++
                        },
                        onToggleExpand = { isMapExpanded = !isMapExpanded },
                        modifier = Modifier
                            .align(Alignment.CenterEnd)
                            .padding(end = 10.dp)
                    )

                    // Bottom Tap-to-Pin Instruction Banner when active
                    if (pinDropMode != MapPinDropMode.NONE) {
                        Surface(
                            color = MaterialTheme.colorScheme.primary,
                            contentColor = MaterialTheme.colorScheme.onPrimary,
                            shape = RoundedCornerShape(14.dp),
                            shadowElevation = 4.dp,
                            modifier = Modifier
                                .align(Alignment.BottomCenter)
                                .padding(horizontal = 12.dp, vertical = 10.dp)
                                .testTag("safe_map_pin_banner")
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Icon(Icons.Filled.AddLocationAlt, contentDescription = null, modifier = Modifier.size(18.dp))
                                Text(
                                    text = if (pinDropMode == MapPinDropMode.PICK_ORIGIN) {
                                        stringResource(R.string.safe_map_pin_origin_hint)
                                    } else {
                                        stringResource(R.string.safe_map_pin_dest_hint)
                                    },
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.SemiBold,
                                    modifier = Modifier.weight(1f, fill = false)
                                )
                                IconButton(
                                    onClick = { viewModel.setPinDropMode(MapPinDropMode.NONE) },
                                    modifier = Modifier.size(28.dp)
                                ) {
                                    Icon(Icons.Filled.Close, contentDescription = "Cancel pin drop", modifier = Modifier.size(16.dp))
                                }
                            }
                        }
                    }

                    // Loading overlay while fetching routes & safe havens
                    if (routesState is UiState.Loading) {
                        Surface(
                            color = MaterialTheme.colorScheme.surface.copy(alpha = 0.90f),
                            shape = RoundedCornerShape(16.dp),
                            modifier = Modifier.align(Alignment.Center)
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                CircularProgressIndicator(modifier = Modifier.size(18.dp), strokeWidth = 2.dp)
                                Text(
                                    text = "Computing safest, shortest & fastest ${travelMode.label.lowercase()} routes…",
                                    style = MaterialTheme.typography.labelMedium
                                )
                            }
                        }
                    }
                }
            }
        }

        // 5. 3-Pillar Strategy Comparison Bar (Safest | Shortest | Fastest)
        if (routes.isNotEmpty()) {
            item {
                RouteStrategyComparisonBar(
                    routes = routes,
                    selectedStrategy = selectedStrategy,
                    selectedRouteId = selectedRoute?.id,
                    onSelectStrategy = { viewModel.selectRouteStrategy(it) }
                )
            }
        }

        // 6. Multi-Signal Control Row (Opt-In Presence, Tower Preview Toggle, Gemini AI Verdict)
        item {
            LazyRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                item {
                    FilterChip(
                        selected = isSharingPresence,
                        onClick = { viewModel.toggleAreaPresence(!isSharingPresence, presenceMode) },
                        enabled = !actionBusy,
                        label = {
                            Text(
                                if (isSharingPresence) "Presence ON ($activePresenceCount active)"
                                else "Share 500m Safe Presence"
                            )
                        },
                        leadingIcon = {
                            Icon(
                                imageVector = Icons.Filled.Sensors,
                                contentDescription = null,
                                modifier = Modifier.size(16.dp)
                            )
                        },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = semantic.safeContainer,
                            selectedLabelColor = semantic.safe,
                            selectedLeadingIconColor = semantic.safe
                        ),
                        modifier = Modifier.testTag("safe_map_presence_chip")
                    )
                }
                if (isSharingPresence) {
                    item {
                        FilterChip(
                            selected = presenceMode == "family_group",
                            onClick = {
                                val nextMode = if (presenceMode == "family_group") "woman_traveler" else "family_group"
                                viewModel.toggleAreaPresence(true, nextMode)
                            },
                            label = {
                                Text(if (presenceMode == "family_group") "Mode: Family Group" else "Mode: Solo Woman")
                            },
                            leadingIcon = {
                                Icon(Icons.Filled.FamilyRestroom, contentDescription = null, modifier = Modifier.size(16.dp))
                            },
                            modifier = Modifier.testTag("safe_map_presence_mode_chip")
                        )
                    }
                }
                item {
                    FilterChip(
                        selected = towerPreview,
                        onClick = { viewModel.toggleTowerSimulationPreview() },
                        label = { Text(if (towerPreview) "Tower Preview: ON" else "Tower Density Preview") },
                        leadingIcon = {
                            Icon(Icons.Filled.CellTower, contentDescription = null, modifier = Modifier.size(16.dp))
                        },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = semantic.cautionContainer,
                            selectedLabelColor = semantic.caution,
                            selectedLeadingIconColor = semantic.caution
                        ),
                        modifier = Modifier.testTag("safe_map_tower_preview_chip")
                    )
                }
                item {
                    FilterChip(
                        selected = verdictState is AiTaskState.Success,
                        onClick = { viewModel.requestRouteAiVerdict() },
                        label = { Text("AI Route Verdict") },
                        leadingIcon = {
                            Icon(Icons.Filled.AutoAwesome, contentDescription = null, modifier = Modifier.size(16.dp))
                        },
                        modifier = Modifier.testTag("safe_map_ai_verdict_chip")
                    )
                }
            }
        }

        // 7. Glowing Green Family-Safe Popups & Designated Safe Areas Strip (Score >= 72)
        if (mergedGlowingZones.isNotEmpty()) {
            item {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            PulsingGreenLightDot()
                            Text(
                                text = "Glowing Safe Areas ≥72 (${mergedGlowingZones.size})",
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.Bold,
                                color = semantic.safe
                            )
                        }
                        Text(
                            text = "Tap any glow",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }

                    LazyRow(
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        items(mergedGlowingZones, key = { it.id }) { zone ->
                            GlowingZoneQuickCard(
                                zone = zone,
                                isFocused = zone.id == breakdownZone?.id,
                                showSimulationPreview = towerPreview,
                                onClick = {
                                    focusedBreakdownZoneId = zone.id
                                    DeviceSafetyHelpers.playSafeZoneConfirmationFeedback(
                                        context = context,
                                        playChime = chimeSoundEnabled
                                    )
                                    viewModel.selectGlowingZone(zone)
                                }
                            )
                        }
                    }
                }
            }
        }

        // 7b. Interactive Live 4-Pillar Safety Score Breakdown Card for Active / Top Glowing Sanctuary
        breakdownZone?.let { activeZone ->
            item {
                LiveHotspotScoreBreakdownCard(
                    zone = activeZone,
                    showSimulationPreview = towerPreview,
                    onFocusOnMap = {
                        DeviceSafetyHelpers.playSafeZoneConfirmationFeedback(context, chimeSoundEnabled)
                        viewModel.focusNavigationStep(activeZone.coordinate)
                    },
                    onRouteToZone = {
                        DeviceSafetyHelpers.playSafeZoneConfirmationFeedback(context, chimeSoundEnabled)
                        viewModel.routeToGlowingZone(activeZone)
                    },
                    onShareSafeSpot = {
                        val mapsLink = DeviceSafetyHelpers.buildMapsLink(
                            activeZone.coordinate.lat,
                            activeZone.coordinate.lng
                        )
                        DeviceSafetyHelpers.launchShareText(
                            context = context,
                            title = "SafeHer Glowing Safe Area",
                            text = "Verified Safe Area: ${activeZone.name} (${activeZone.safetyScore}/100 • ${activeZone.glowTier.badgeLabel})\n$mapsLink"
                        )
                    }
                )
            }
        }

        // 8. Gemini AI Route Verdict Card (when requested)
        if (verdictState !is AiTaskState.Idle) {
            item {
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer),
                    shape = RoundedCornerShape(18.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("safe_map_ai_verdict_card")
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Filled.AutoAwesome,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.size(18.dp)
                            )
                            Text(
                                text = "SafeHer AI Route Verdict",
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onPrimaryContainer
                            )
                        }
                        when (val st = verdictState) {
                            is AiTaskState.Loading -> {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    CircularProgressIndicator(modifier = Modifier.size(16.dp), strokeWidth = 2.dp)
                                    Text("Analyzing green, yellow & red road stretches…", style = MaterialTheme.typography.bodySmall)
                                }
                            }
                            is AiTaskState.Success -> {
                                Text(
                                    text = st.data,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onPrimaryContainer
                                )
                            }
                            is AiTaskState.Error -> {
                                Text(
                                    text = st.message,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.error
                                )
                            }
                            else -> Unit
                        }
                    }
                }
            }
        }

        // 9. Ranked Route Options (Safest, Shortest, Fastest) + Turn-by-Turn Steps + Segment Breakdown
        when (routesState) {
            is UiState.Error -> {
                item {
                    Card(
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer),
                        shape = RoundedCornerShape(18.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = (routesState as UiState.Error).message,
                            color = MaterialTheme.colorScheme.onErrorContainer,
                            style = MaterialTheme.typography.bodySmall,
                            modifier = Modifier.padding(14.dp)
                        )
                    }
                }
            }
            is UiState.Success -> {
                item {
                    Text(
                        text = "All ${travelMode.label} Routes Compared (${routes.size})",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold
                    )
                }
                items(routes, key = { it.id }) { option ->
                    SafeRouteOptionCard(
                        option = option,
                        isSelected = option.id == selectedRoute?.id,
                        onSelect = { viewModel.selectSafeRoute(option.id) },
                        onNavigateExternal = {
                            val navUrl = "https://www.google.com/maps/dir/?api=1" +
                                "&origin=${resolvedOrigin.lat},${resolvedOrigin.lng}" +
                                "&destination=${resolvedDest.lat},${resolvedDest.lng}" +
                                "&travelmode=${option.travelMode.externalMapsMode}"
                            DeviceSafetyHelpers.launchExternalUrl(context, navUrl)
                        }
                    )
                }

                // Expandable Turn-by-Turn Navigation Steps for Selected Route
                if (selectedRoute != null && selectedRoute.steps.isNotEmpty()) {
                    item {
                        TurnByTurnDirectionsCard(
                            route = selectedRoute,
                            onFocusStep = { stepCoord ->
                                viewModel.focusNavigationStep(stepCoord)
                            }
                        )
                    }
                }

                // Selected Route Segment-by-Segment Green / Yellow / Red Breakdown
                if (selectedRoute != null) {
                    item {
                        Card(
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                            shape = RoundedCornerShape(18.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(
                                modifier = Modifier.padding(14.dp),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Text(
                                    text = "Segment Safety Breakdown (${selectedRoute.title})",
                                    style = MaterialTheme.typography.titleSmall,
                                    fontWeight = FontWeight.Bold
                                )
                                selectedRoute.segments.forEachIndexed { idx, seg ->
                                    val (badgeBg, badgeFg, statusText) = when (seg.level) {
                                        RouteSafetyLevel.SAFE -> Triple(semantic.safeContainer, semantic.safe, "GREEN • SAFE")
                                        RouteSafetyLevel.CAUTION -> Triple(semantic.cautionContainer, semantic.caution, "YELLOW • CAUTION")
                                        RouteSafetyLevel.UNSAFE -> Triple(semantic.sosContainer, semantic.sos, "RED • UNSAFE")
                                    }
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                                    ) {
                                        Surface(color = badgeBg, shape = RoundedCornerShape(8.dp)) {
                                            Text(
                                                text = "S${idx + 1} • $statusText",
                                                style = MaterialTheme.typography.labelSmall,
                                                fontWeight = FontWeight.Bold,
                                                color = badgeFg,
                                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                                            )
                                        }
                                        Text(
                                            text = seg.reason,
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                                            modifier = Modifier.weight(1f)
                                        )
                                        Text(
                                            text = "${seg.safetyScore}",
                                            style = MaterialTheme.typography.labelMedium,
                                            fontWeight = FontWeight.Bold,
                                            color = badgeFg
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
            is UiState.Loading -> Unit
        }
    }

    // Glowing Green Safe-Zone Breakdown Popup Dialog
    selectedZone?.let { zone ->
        GlowingSafeZoneBreakdownDialog(
            zone = zone,
            showSimulationPreview = towerPreview,
            onDismiss = { viewModel.selectGlowingZone(null) },
            onRouteInApp = {
                DeviceSafetyHelpers.playSafeZoneConfirmationFeedback(context, chimeSoundEnabled)
                viewModel.routeToGlowingZone(zone)
            },
            onNavigateExternal = {
                val url = "https://www.google.com/maps/dir/?api=1&destination=${zone.coordinate.lat},${zone.coordinate.lng}&travelmode=${travelMode.externalMapsMode}"
                DeviceSafetyHelpers.launchExternalUrl(context, url)
                viewModel.selectGlowingZone(null)
            }
        )
    }

    // Home / Origin Address Search & Picker Dialog
    showPlacePickerMode?.let { mode ->
        PlaceSearchPickerDialog(
            isHomePicker = mode == "home",
            city = selectedCity,
            results = placeResults.ifEmpty { hubs },
            searching = placeSearching,
            usingGooglePlaces = isGoogleActive,
            onSearch = { viewModel.searchAddressPlaces(it) },
            onSelectPlace = { place ->
                if (mode == "home") {
                    viewModel.saveHomeDestination(place, persistAsHome = true)
                } else {
                    viewModel.updateRouteOrigin(place.shortLabel, GeoPointModel(place.lat, place.lng))
                }
                showPlacePickerMode = null
            },
            onDismiss = { showPlacePickerMode = null }
        )
    }
}

@Composable
private fun RouteLegendDot(
    color: Color,
    label: String,
    pulsing: Boolean = false
) {
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
        if (pulsing) {
            PulsingGreenLightDot(size = 9.dp)
        } else {
            Box(
                modifier = Modifier
                    .size(9.dp)
                    .clip(CircleShape)
                    .background(color)
            )
        }
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.SemiBold,
            color = MaterialTheme.colorScheme.onSurface
        )
    }
}

@Composable
private fun PulsingGreenLightDot(size: Dp = 11.dp) {
    val transition = rememberInfiniteTransition(label = "dot_glow")
    val scale by transition.animateFloat(
        initialValue = 0.85f,
        targetValue = 1.45f,
        animationSpec = infiniteRepeatable(
            animation = tween(900),
            repeatMode = RepeatMode.Reverse
        ),
        label = "dot_scale"
    )
    Box(contentAlignment = Alignment.Center, modifier = Modifier.size(size + 6.dp)) {
        Box(
            modifier = Modifier
                .size(size)
                .scale(scale)
                .clip(CircleShape)
                .background(Color(0xFF10B981).copy(alpha = 0.35f))
        )
        Box(
            modifier = Modifier
                .size(size * 0.72f)
                .clip(CircleShape)
                .background(Color(0xFF0F766E))
        )
    }
}

@Composable
private fun GlowingZoneQuickCard(
    zone: GlowingSafeZone,
    isFocused: Boolean,
    showSimulationPreview: Boolean,
    onClick: () -> Unit
) {
    val semantic = SafeHerThemeTokens.semanticColors
    val borderAlpha = (0.45f + zone.glowIntensity * 0.50f).coerceIn(0.45f, 0.95f)
    Card(
        colors = CardDefaults.cardColors(containerColor = semantic.safeContainer),
        shape = RoundedCornerShape(16.dp),
        border = BorderStroke(
            width = if (isFocused) 2.dp else 1.dp,
            color = if (isFocused) MaterialTheme.colorScheme.primary else Color(0xFF10B981).copy(alpha = borderAlpha)
        ),
        modifier = Modifier
            .width(232.dp)
            .clickable(onClick = onClick)
            .testTag("glowing_zone_card_${zone.id}")
    ) {
        Column(
            modifier = Modifier.padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(5.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(5.dp)
            ) {
                PulsingGreenLightDot(size = 9.dp)
                Text(
                    text = zone.name,
                    style = MaterialTheme.typography.labelLarge,
                    fontWeight = FontWeight.Bold,
                    color = semantic.safe,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f)
                )
                Surface(
                    color = Color(0xFF0F766E),
                    shape = RoundedCornerShape(50)
                ) {
                    Text(
                        text = "${zone.safetyScore}",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color.White,
                        modifier = Modifier.padding(horizontal = 7.dp, vertical = 1.dp)
                    )
                }
            }
            Text(
                text = "${zone.glowTier.shortLabel} • ${zone.category}",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.SemiBold,
                color = MaterialTheme.colorScheme.onSurface,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Text(
                text = if (showSimulationPreview) {
                    "Preview: ${zone.simulatedSector.estimatedFamilySharePercent}% families • Net +${zone.scoreBreakdown.localNetworkTotalPoints}"
                } else {
                    "${zone.familyPoiCount} family hubs • Net +${zone.scoreBreakdown.localNetworkTotalPoints} • ${zone.optInPresenceCount} pulses"
                },
                style = MaterialTheme.typography.labelSmall,
                color = semantic.safe,
                fontWeight = FontWeight.Medium,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

@Composable
private fun SafeRouteOptionCard(
    option: SafeRouteOption,
    isSelected: Boolean,
    onSelect: () -> Unit,
    onNavigateExternal: () -> Unit
) {
    val semantic = SafeHerThemeTokens.semanticColors
    val border = if (isSelected) BorderStroke(2.dp, MaterialTheme.colorScheme.primary) else null
    val scoreBg = when {
        option.overallSafetyScore >= 72 -> semantic.safeContainer
        option.overallSafetyScore >= 46 -> semantic.cautionContainer
        else -> semantic.sosContainer
    }
    val scoreFg = when {
        option.overallSafetyScore >= 72 -> semantic.safe
        option.overallSafetyScore >= 46 -> semantic.caution
        else -> semantic.sos
    }

    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        shape = RoundedCornerShape(18.dp),
        border = border,
        elevation = CardDefaults.cardElevation(defaultElevation = if (isSelected) 3.dp else 1.dp),
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onSelect)
            .testTag("safe_route_option_${option.id}")
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            // Strategy Badges Row (SAFEST, SHORTEST, FASTEST, LIVE TRAFFIC)
            if (option.strategies.isNotEmpty() || option.hasLiveTrafficEta) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    option.strategies.forEach { strat ->
                        val (bg, fg) = when (strat) {
                            RouteStrategy.SAFEST -> semantic.safeContainer to semantic.safe
                            RouteStrategy.SHORTEST -> MaterialTheme.colorScheme.primaryContainer to MaterialTheme.colorScheme.primary
                            RouteStrategy.FASTEST -> MaterialTheme.colorScheme.secondaryContainer to MaterialTheme.colorScheme.secondary
                        }
                        Surface(color = bg, shape = RoundedCornerShape(50)) {
                            Text(
                                text = strat.badge,
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = fg,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp)
                            )
                        }
                    }
                    if (option.hasLiveTrafficEta) {
                        Surface(color = semantic.cautionContainer, shape = RoundedCornerShape(50)) {
                            Text(
                                text = "LIVE TRAFFIC",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = semantic.caution,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp)
                            )
                        }
                    }
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Text(
                            text = option.title,
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.weight(1f, fill = false)
                        )
                        if (option.isRecommendedSafest) {
                            Icon(
                                imageVector = Icons.Filled.CheckCircle,
                                contentDescription = "Recommended safest route",
                                tint = semantic.safe,
                                modifier = Modifier.size(16.dp)
                            )
                        }
                    }
                    Text(
                        text = "${String.format(Locale.US, "%.1f", option.totalDistanceKm)} km • ~${option.estimatedMinutes} min (${option.travelMode.label})",
                        style = MaterialTheme.typography.bodySmall,
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    if (option.comparisonNote.isNotBlank()) {
                        Text(
                            text = option.comparisonNote,
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
                Spacer(Modifier.width(8.dp))
                Surface(color = scoreBg, shape = RoundedCornerShape(12.dp)) {
                    Text(
                        text = "${option.overallSafetyScore}/100",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.Bold,
                        color = scoreFg,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                    )
                }
            }

            // 3-Color Proportional Route Status Bar (Green / Yellow / Red)
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(10.dp)
                    .clip(RoundedCornerShape(50))
                    .background(MaterialTheme.colorScheme.surfaceVariant)
            ) {
                if (option.safePercent > 0) {
                    Box(
                        modifier = Modifier
                            .weight(option.safePercent.toFloat())
                            .fillMaxSize()
                            .background(semantic.safe)
                    )
                }
                if (option.cautionPercent > 0) {
                    Box(
                        modifier = Modifier
                            .weight(option.cautionPercent.toFloat())
                            .fillMaxSize()
                            .background(semantic.caution)
                    )
                }
                if (option.unsafePercent > 0) {
                    Box(
                        modifier = Modifier
                            .weight(option.unsafePercent.toFloat())
                            .fillMaxSize()
                            .background(semantic.sos)
                    )
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Green ${option.safePercent}% • Yellow ${option.cautionPercent}% • Red ${option.unsafePercent}%",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                if (isSelected) {
                    TextButton(
                        onClick = onNavigateExternal,
                        contentPadding = PaddingValues(horizontal = 8.dp, vertical = 2.dp),
                        modifier = Modifier.testTag("safe_route_navigate_button")
                    ) {
                        Icon(Icons.Filled.Directions, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("Start in Maps")
                    }
                }
            }
        }
    }
}



@Composable
private fun PlaceSearchPickerDialog(
    isHomePicker: Boolean,
    city: String,
    results: List<GeocodedPlace>,
    searching: Boolean,
    usingGooglePlaces: Boolean,
    onSearch: (String) -> Unit,
    onSelectPlace: (GeocodedPlace) -> Unit,
    onDismiss: () -> Unit
) {
    var query by remember { mutableStateOf("") }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(if (isHomePicker) "Set Home / Destination" else "Choose Starting Point")
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedTextField(
                    value = query,
                    onValueChange = { query = it },
                    placeholder = { Text("Search street, colony, or landmark in $city…") },
                    leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
                    trailingIcon = {
                        if (query.isNotEmpty()) {
                            IconButton(onClick = { query = "" }) {
                                Icon(Icons.Filled.Close, contentDescription = "Clear")
                            }
                        }
                    },
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("place_picker_input")
                )
                Button(
                    onClick = { onSearch(query) },
                    enabled = !searching && query.trim().length >= 2,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("place_picker_search_button")
                ) {
                    if (searching) {
                        CircularProgressIndicator(modifier = Modifier.size(16.dp), strokeWidth = 2.dp, color = Color.White)
                        Spacer(Modifier.width(8.dp))
                    }
                    Text(
                        if (searching) {
                            if (usingGooglePlaces) "Searching Google Places…" else "Searching OpenStreetMap…"
                        } else {
                            "Search Address"
                        }
                    )
                }

                HorizontalDivider()

                Text(
                    text = "Select Location",
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )

                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    results.take(5).forEach { place ->
                        Surface(
                            color = MaterialTheme.colorScheme.surfaceContainerLow,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { onSelectPlace(place) }
                        ) {
                            Column(modifier = Modifier.padding(10.dp)) {
                                Text(
                                    text = place.shortLabel,
                                    style = MaterialTheme.typography.labelLarge,
                                    fontWeight = FontWeight.SemiBold,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Text(
                                    text = place.displayName,
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        }
                    }
                }
            }
        },
        confirmButton = {},
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancel")
            }
        }
    )
}

@Preview(name = "Safe Route Controls Preview", showBackground = true)
@Composable
fun SafeRouteMapControlsPreview() {
    com.example.ui.theme.SafeHerTheme {
        com.example.ui.components.SafeRouteMapControls(
            originLabel = "Connaught Place",
            destLabel = "Saket Metro",
            transportMode = "WALKING",
            isGoogleEngine = false,
            isLoadingRoute = false,
            onOriginClick = {},
            onDestClick = {},
            onSwapClick = {},
            onTransportModeSelect = {},
            onRecalculate = {},
            onSafetyBriefClick = {}
        )
    }
}
