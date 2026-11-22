package com.example.ui.components

import android.content.Context
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.RadialGradient
import android.graphics.Shader
import android.graphics.drawable.BitmapDrawable
import androidx.core.graphics.createBitmap
import androidx.core.graphics.drawable.toDrawable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.example.BuildConfig
import com.example.data.model.ColoredRouteSegment
import com.example.data.model.GeoPointModel
import com.example.data.model.GlowingSafeZone
import com.example.data.model.MapLayerType
import com.example.data.model.MapPinDropMode
import com.example.data.model.RouteSafetyLevel
import com.example.data.model.SafeRouteOption
import com.example.data.model.SafeZoneGlowTier
import com.google.android.gms.maps.CameraUpdateFactory
import com.google.android.gms.maps.model.BitmapDescriptorFactory
import com.google.android.gms.maps.model.CameraPosition
import com.google.android.gms.maps.model.LatLng
import com.google.android.gms.maps.model.LatLngBounds
import com.google.maps.android.compose.GoogleMap
import com.google.maps.android.compose.MapProperties
import com.google.maps.android.compose.MapType
import com.google.maps.android.compose.MapUiSettings
import com.google.maps.android.compose.Marker
import com.google.maps.android.compose.MarkerState
import com.google.maps.android.compose.rememberCameraPositionState
import org.osmdroid.config.Configuration
import org.osmdroid.events.MapEventsReceiver
import org.osmdroid.tileprovider.tilesource.TileSourceFactory
import org.osmdroid.util.BoundingBox
import org.osmdroid.util.GeoPoint
import org.osmdroid.views.MapView
import org.osmdroid.views.overlay.MapEventsOverlay
import org.osmdroid.views.overlay.Marker as OsmMarker
import org.osmdroid.views.overlay.Polygon as OsmPolygon
import org.osmdroid.views.overlay.Polyline as OsmPolyline

private const val COLOR_SAFE_HEX = 0xFF0F766E.toInt()
private const val COLOR_GLOW_GREEN_HEX = 0xFF10B981.toInt()
private const val COLOR_CAUTION_HEX = 0xFFD97706.toInt()
private const val COLOR_UNSAFE_HEX = 0xFFC62828.toInt()
private const val COLOR_PLUM_HEX = 0xFF4A1942.toInt()
private const val COLOR_CORAL_HEX = 0xFFE06D53.toInt()
private const val COLOR_STEP_HEX = 0xFF2563EB.toInt()

/**
 * Returns true only when the developer has supplied a real Google Maps API key in .env.
 * Otherwise, SafeHer automatically uses the 100% free interactive OpenStreetMap engine.
 */
fun isGoogleMapsSdkConfigured(): Boolean {
    val key = BuildConfig.MAPS_API_KEY.trim()
    return key.isNotEmpty() && key != "YOUR_GOOGLE_MAPS_API_KEY" && !key.startsWith("YOUR_")
}

/**
 * Dual-Engine Interactive Safe Home Route Map:
 * - Native Google Maps Compose when MAPS_API_KEY is configured in Secrets (Normal/Satellite/Terrain/Hybrid + Live Traffic).
 * - Seamless OpenStreetMap (osmdroid) fallback when no key is configured.
 * Supports 3-color Red/Yellow/Green road segments, glowing green family-safe beacons,
 * tap-to-pin origin/destination, tappable alternate polylines, recenter trigger, and step camera focus.
 */
@Composable
fun SafeRouteMapCanvas(
    origin: GeoPointModel,
    destination: GeoPointModel,
    routes: List<SafeRouteOption>,
    selectedRoute: SafeRouteOption?,
    glowingZones: List<GlowingSafeZone> = emptyList(),
    selectedZoneId: String? = null,
    mapLayerType: MapLayerType,
    trafficEnabled: Boolean,
    pinDropMode: MapPinDropMode,
    focusedStepCoord: GeoPointModel?,
    recenterTrigger: Int,
    selectedSegmentId: String? = null,
    onSelectSegment: (ColoredRouteSegment) -> Unit = {},
    onSelectGlowingZone: (GlowingSafeZone) -> Unit,
    onSelectRouteByTap: (String) -> Unit,
    onMapTap: (GeoPointModel) -> Unit,
    modifier: Modifier = Modifier
) {
    val infiniteTransition = rememberInfiniteTransition(label = "glow_pulse")
    val glowPulse by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1850, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "glow_pulse_value"
    )

    val effectiveGlowingZones = remember(glowingZones, selectedRoute?.glowingZones) {
        (glowingZones.ifEmpty { selectedRoute?.glowingZones.orEmpty() })
            .filter { it.safetyScore >= SafeZoneGlowTier.GLOW_TRIGGER_THRESHOLD }
    }

    if (isGoogleMapsSdkConfigured()) {
        GoogleMapsSafeRouteCanvas(
            origin = origin,
            destination = destination,
            routes = routes,
            selectedRoute = selectedRoute,
            glowingZones = effectiveGlowingZones,
            selectedZoneId = selectedZoneId,
            mapLayerType = mapLayerType,
            trafficEnabled = trafficEnabled,
            pinDropMode = pinDropMode,
            focusedStepCoord = focusedStepCoord,
            recenterTrigger = recenterTrigger,
            glowPulse = glowPulse,
            selectedSegmentId = selectedSegmentId,
            onSelectSegment = onSelectSegment,
            onSelectGlowingZone = onSelectGlowingZone,
            onSelectRouteByTap = onSelectRouteByTap,
            onMapTap = onMapTap,
            modifier = modifier
        )
    } else {
        OsmSafeRouteCanvas(
            origin = origin,
            destination = destination,
            routes = routes,
            selectedRoute = selectedRoute,
            glowingZones = effectiveGlowingZones,
            selectedZoneId = selectedZoneId,
            mapLayerType = mapLayerType,
            pinDropMode = pinDropMode,
            focusedStepCoord = focusedStepCoord,
            recenterTrigger = recenterTrigger,
            glowPulse = glowPulse,
            selectedSegmentId = selectedSegmentId,
            onSelectSegment = onSelectSegment,
            onSelectGlowingZone = onSelectGlowingZone,
            onMapTap = onMapTap,
            modifier = modifier
        )
    }
}

@Composable
private fun GoogleMapsSafeRouteCanvas(
    origin: GeoPointModel,
    destination: GeoPointModel,
    routes: List<SafeRouteOption>,
    selectedRoute: SafeRouteOption?,
    glowingZones: List<GlowingSafeZone>,
    selectedZoneId: String?,
    mapLayerType: MapLayerType,
    trafficEnabled: Boolean,
    pinDropMode: MapPinDropMode,
    focusedStepCoord: GeoPointModel?,
    recenterTrigger: Int,
    glowPulse: Float,
    selectedSegmentId: String?,
    onSelectSegment: (ColoredRouteSegment) -> Unit,
    onSelectGlowingZone: (GlowingSafeZone) -> Unit,
    onSelectRouteByTap: (String) -> Unit,
    onMapTap: (GeoPointModel) -> Unit,
    modifier: Modifier = Modifier
) {
    val cameraState = rememberCameraPositionState {
        position = CameraPosition.fromLatLngZoom(LatLng(origin.lat, origin.lng), 13f)
    }

    LaunchedEffect(selectedRoute?.id, origin, destination, recenterTrigger) {
        val allPts = buildList {
            add(LatLng(origin.lat, origin.lng))
            add(LatLng(destination.lat, destination.lng))
            selectedRoute?.segments?.forEach { seg ->
                seg.points.forEach { add(LatLng(it.lat, it.lng)) }
            }
        }
        if (allPts.size >= 2) {
            runCatching {
                val builder = LatLngBounds.Builder()
                allPts.forEach { builder.include(it) }
                cameraState.animate(CameraUpdateFactory.newLatLngBounds(builder.build(), 115))
            }
        }
    }

    LaunchedEffect(focusedStepCoord) {
        focusedStepCoord?.let { step ->
            runCatching {
                cameraState.animate(
                    CameraUpdateFactory.newLatLngZoom(LatLng(step.lat, step.lng), 16.5f)
                )
            }
        }
    }

    val googleMapType = when (mapLayerType) {
        MapLayerType.NORMAL -> MapType.NORMAL
        MapLayerType.SATELLITE -> MapType.SATELLITE
        MapLayerType.TERRAIN -> MapType.TERRAIN
        MapLayerType.HYBRID -> MapType.HYBRID
    }

    GoogleMap(
        modifier = modifier.fillMaxSize(),
        cameraPositionState = cameraState,
        properties = MapProperties(
            mapType = googleMapType,
            isTrafficEnabled = trafficEnabled
        ),
        uiSettings = MapUiSettings(
            zoomControlsEnabled = false,
            compassEnabled = true,
            myLocationButtonEnabled = false,
            mapToolbarEnabled = false
        ),
        onMapClick = { latLng ->
            if (pinDropMode != MapPinDropMode.NONE) {
                onMapTap(GeoPointModel(latLng.latitude, latLng.longitude))
            }
        },
        onMapLongClick = { latLng ->
            onMapTap(GeoPointModel(latLng.latitude, latLng.longitude))
        }
    ) {
        // Dedicated RouteAnalysisOverlay rendering Green / Yellow / Red Safety Score polylines
        RouteAnalysisOverlay(
            activeRoute = selectedRoute,
            alternateRoutes = routes,
            selectedSegmentId = selectedSegmentId,
            onSelectSegment = onSelectSegment,
            onSelectAlternateRoute = onSelectRouteByTap
        )

        // Dynamic intensity-scaled Glowing Green halos & beacons on designated safe areas (score >= 72)
        GlowingSafeAreasOverlay(
            glowingZones = glowingZones,
            selectedZoneId = selectedZoneId,
            glowPulse = glowPulse,
            onSelectGlowingZone = onSelectGlowingZone
        )

        // Focused Turn-by-Turn Maneuver Pin
        focusedStepCoord?.let { step ->
            Marker(
                state = MarkerState(position = LatLng(step.lat, step.lng)),
                title = "Selected Turn Step",
                icon = BitmapDescriptorFactory.defaultMarker(BitmapDescriptorFactory.HUE_AZURE)
            )
        }

        // Origin & Home Markers
        Marker(
            state = MarkerState(position = LatLng(origin.lat, origin.lng)),
            title = "Start Location",
            icon = BitmapDescriptorFactory.defaultMarker(BitmapDescriptorFactory.HUE_VIOLET)
        )
        Marker(
            state = MarkerState(position = LatLng(destination.lat, destination.lng)),
            title = "Home / Destination",
            icon = BitmapDescriptorFactory.defaultMarker(BitmapDescriptorFactory.HUE_ROSE)
        )
    }
}

@Composable
private fun OsmSafeRouteCanvas(
    origin: GeoPointModel,
    destination: GeoPointModel,
    routes: List<SafeRouteOption>,
    selectedRoute: SafeRouteOption?,
    glowingZones: List<GlowingSafeZone>,
    selectedZoneId: String?,
    mapLayerType: MapLayerType,
    pinDropMode: MapPinDropMode,
    focusedStepCoord: GeoPointModel?,
    recenterTrigger: Int,
    glowPulse: Float,
    selectedSegmentId: String?,
    onSelectSegment: (ColoredRouteSegment) -> Unit,
    onSelectGlowingZone: (GlowingSafeZone) -> Unit,
    onMapTap: (GeoPointModel) -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current

    val mapView = remember(context) {
        Configuration.getInstance().userAgentValue = context.packageName
        MapView(context).apply {
            setTileSource(TileSourceFactory.MAPNIK)
            setMultiTouchControls(true)
            controller.setZoom(13.5)
            controller.setCenter(GeoPoint(origin.lat, origin.lng))
        }
    }

    val startIcon = remember(context) { buildPinDrawable(context, COLOR_PLUM_HEX, "S") }
    val homeIcon = remember(context) { buildPinDrawable(context, COLOR_CORAL_HEX, "H") }
    val stepIcon = remember(context) { buildPinDrawable(context, COLOR_STEP_HEX, "T") }
    val glowingGentleIcon = remember(context) { buildGlowingBeaconDrawable(context, SafeZoneGlowTier.GENTLE_SAFE, false) }
    val glowingStrongIcon = remember(context) { buildGlowingBeaconDrawable(context, SafeZoneGlowTier.STRONG_BEACON, false) }
    val glowingRadiantIcon = remember(context) { buildGlowingBeaconDrawable(context, SafeZoneGlowTier.RADIANT_SANCTUARY, false) }
    val glowingSelectedIcon = remember(context) { buildGlowingBeaconDrawable(context, SafeZoneGlowTier.RADIANT_SANCTUARY, true) }

    DisposableEffect(lifecycleOwner, mapView) {
        val observer = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_RESUME -> mapView.onResume()
                Lifecycle.Event.ON_PAUSE -> mapView.onPause()
                else -> Unit
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose {
            lifecycleOwner.lifecycle.removeObserver(observer)
            mapView.onDetach()
        }
    }

    LaunchedEffect(mapLayerType) {
        val targetSource = if (mapLayerType == MapLayerType.TERRAIN) {
            TileSourceFactory.OpenTopo
        } else {
            TileSourceFactory.MAPNIK
        }
        runCatching { mapView.setTileSource(targetSource) }
    }

    LaunchedEffect(selectedRoute?.id, origin, destination, recenterTrigger) {
        val pts = buildList {
            add(GeoPoint(origin.lat, origin.lng))
            add(GeoPoint(destination.lat, destination.lng))
            selectedRoute?.segments?.forEach { seg ->
                seg.points.forEach { add(GeoPoint(it.lat, it.lng)) }
            }
        }
        if (pts.size >= 2) {
            val maxLat = pts.maxOf { it.latitude } + 0.008
            val minLat = pts.minOf { it.latitude } - 0.008
            val maxLng = pts.maxOf { it.longitude } + 0.008
            val minLng = pts.minOf { it.longitude } - 0.008
            mapView.post {
                runCatching {
                    mapView.zoomToBoundingBox(BoundingBox(maxLat, maxLng, minLat, minLng), true, 88)
                }
            }
        }
    }

    LaunchedEffect(focusedStepCoord) {
        focusedStepCoord?.let { step ->
            mapView.post {
                runCatching {
                    mapView.controller.setZoom(16.5)
                    mapView.controller.animateTo(GeoPoint(step.lat, step.lng))
                }
            }
        }
    }

    val pulseStep = (glowPulse * 10f).toInt()

    AndroidView(
        factory = { mapView },
        update = { view ->
            view.overlays.clear()

            // Tap-to-Pin & Long-Press Overlay
            val eventsOverlay = MapEventsOverlay(object : MapEventsReceiver {
                override fun singleTapConfirmedHelper(p: GeoPoint?): Boolean {
                    if (p != null && pinDropMode != MapPinDropMode.NONE) {
                        onMapTap(GeoPointModel(p.latitude, p.longitude))
                        return true
                    }
                    return false
                }

                override fun longPressHelper(p: GeoPoint?): Boolean {
                    if (p != null) {
                        onMapTap(GeoPointModel(p.latitude, p.longitude))
                        return true
                    }
                    return false
                }
            })
            view.overlays.add(eventsOverlay)

            // 1. Subtle alternate routes behind active corridor
            routes.filter { it.id != selectedRoute?.id }.forEach { alt ->
                val pts = alt.segments.flatMap { it.points }.map { GeoPoint(it.lat, it.lng) }
                if (pts.size >= 2) {
                    val line = OsmPolyline(view).apply {
                        setPoints(pts)
                        outlinePaint.color = 0x554A1942
                        outlinePaint.strokeWidth = 9f
                        outlinePaint.strokeCap = Paint.Cap.ROUND
                    }
                    view.overlays.add(line)
                }
            }

            // 2. Selected route divided into crisp Red / Yellow / Green segments (tappable for inspection)
            selectedRoute?.segments?.forEach { seg ->
                val pts = seg.points.map { GeoPoint(it.lat, it.lng) }
                if (pts.size >= 2) {
                    val isSegSelected = seg.id == selectedSegmentId
                    val casing = OsmPolyline(view).apply {
                        setPoints(pts)
                        outlinePaint.color = if (isSegSelected) COLOR_PLUM_HEX else 0xFFFFFFFF.toInt()
                        outlinePaint.strokeWidth = if (isSegSelected) 24f else 20f
                        outlinePaint.strokeCap = Paint.Cap.ROUND
                        outlinePaint.strokeJoin = Paint.Join.ROUND
                    }
                    val colorInt = when (seg.level) {
                        RouteSafetyLevel.SAFE -> COLOR_SAFE_HEX
                        RouteSafetyLevel.CAUTION -> COLOR_CAUTION_HEX
                        RouteSafetyLevel.UNSAFE -> COLOR_UNSAFE_HEX
                    }
                    val stroke = OsmPolyline(view).apply {
                        setPoints(pts)
                        outlinePaint.color = colorInt
                        outlinePaint.strokeWidth = if (isSegSelected) 16f else 13f
                        outlinePaint.strokeCap = Paint.Cap.ROUND
                        outlinePaint.strokeJoin = Paint.Join.ROUND
                        setOnClickListener { _, _, _ ->
                            onSelectSegment(seg)
                            true
                        }
                    }
                    view.overlays.add(casing)
                    view.overlays.add(stroke)
                }
            }

            // 3. Dynamic intensity-scaled glowing green designated safe area halos + clickable beacons
            val normalizedPulse = pulseStep / 10f
            glowingZones.forEach { zone ->
                val center = GeoPoint(zone.coordinate.lat, zone.coordinate.lng)
                val intensity = zone.glowIntensity.coerceIn(0f, 1f)
                val isSelected = zone.id == selectedZoneId
                val baseRadius = 115.0 + intensity * 70.0
                val pulseReach = 165.0 + intensity * 155.0
                val outerRadiusMeters = baseRadius + normalizedPulse * pulseReach
                val maxAlpha = (72f + intensity * 58f)
                val outerAlpha = ((1f - normalizedPulse) * maxAlpha).toInt().coerceIn(14, 130)

                val outerGlow = OsmPolygon(view).apply {
                    points = OsmPolygon.pointsAsCircle(center, outerRadiusMeters)
                    fillPaint.color = (outerAlpha shl 24) or (COLOR_GLOW_GREEN_HEX and 0x00FFFFFF)
                    outlinePaint.color = ((outerAlpha + 48).coerceAtMost(200) shl 24) or (COLOR_GLOW_GREEN_HEX and 0x00FFFFFF)
                    outlinePaint.strokeWidth = if (zone.glowTier == SafeZoneGlowTier.RADIANT_SANCTUARY) 4f else 3f
                }
                view.overlays.add(outerGlow)

                if (zone.glowTier != SafeZoneGlowTier.GENTLE_SAFE) {
                    val secondPulse = (normalizedPulse + 0.5f) % 1f
                    val secondRadius = (baseRadius * 0.84) + secondPulse * (pulseReach * 0.92)
                    val secondAlpha = ((1f - secondPulse) * (58f + intensity * 46f)).toInt().coerceIn(12, 108)
                    val secondaryGlow = OsmPolygon(view).apply {
                        points = OsmPolygon.pointsAsCircle(center, secondRadius)
                        fillPaint.color = (secondAlpha shl 24) or 0x0034D399
                        outlinePaint.color = ((secondAlpha + 36).coerceAtMost(175) shl 24) or (COLOR_GLOW_GREEN_HEX and 0x00FFFFFF)
                        outlinePaint.strokeWidth = 2.8f
                    }
                    view.overlays.add(secondaryGlow)
                }

                val coreRadius = 72.0 + intensity * 46.0
                val coreAlpha = (56 + (intensity * 42).toInt()).coerceIn(56, 102)
                val innerGlow = OsmPolygon(view).apply {
                    points = OsmPolygon.pointsAsCircle(center, coreRadius)
                    fillPaint.color = (coreAlpha shl 24) or (COLOR_GLOW_GREEN_HEX and 0x00FFFFFF)
                    outlinePaint.color = if (isSelected) COLOR_PLUM_HEX else COLOR_SAFE_HEX
                    outlinePaint.strokeWidth = if (isSelected) 5.5f else 3.8f
                }
                val marker = OsmMarker(view).apply {
                    position = center
                    setAnchor(OsmMarker.ANCHOR_CENTER, OsmMarker.ANCHOR_CENTER)
                    icon = when {
                        isSelected -> glowingSelectedIcon
                        zone.glowTier == SafeZoneGlowTier.RADIANT_SANCTUARY -> glowingRadiantIcon
                        zone.glowTier == SafeZoneGlowTier.STRONG_BEACON -> glowingStrongIcon
                        else -> glowingGentleIcon
                    }
                    title = "${zone.name} (${zone.safetyScore}/100)"
                    snippet = zone.glowTier.badgeLabel
                    setOnMarkerClickListener { _, _ ->
                        onSelectGlowingZone(zone)
                        true
                    }
                }
                view.overlays.add(innerGlow)
                view.overlays.add(marker)
            }

            // 4. Focused Turn Step Pin
            focusedStepCoord?.let { step ->
                val stepMarker = OsmMarker(view).apply {
                    position = GeoPoint(step.lat, step.lng)
                    setAnchor(OsmMarker.ANCHOR_CENTER, OsmMarker.ANCHOR_CENTER)
                    icon = stepIcon
                    title = "Selected Turn"
                }
                view.overlays.add(stepMarker)
            }

            // 5. Start & Home Pins
            val startMarker = OsmMarker(view).apply {
                position = GeoPoint(origin.lat, origin.lng)
                setAnchor(OsmMarker.ANCHOR_CENTER, OsmMarker.ANCHOR_CENTER)
                icon = startIcon
                title = "Start"
            }
            val homeMarker = OsmMarker(view).apply {
                position = GeoPoint(destination.lat, destination.lng)
                setAnchor(OsmMarker.ANCHOR_CENTER, OsmMarker.ANCHOR_CENTER)
                icon = homeIcon
                title = "Home"
            }
            view.overlays.add(startMarker)
            view.overlays.add(homeMarker)

            view.invalidate()
        },
        modifier = modifier.fillMaxSize()
    )
}

private fun buildGlowingBeaconDrawable(
    context: Context,
    tier: SafeZoneGlowTier,
    isSelected: Boolean
): BitmapDrawable {
    val dpSize = when (tier) {
        SafeZoneGlowTier.RADIANT_SANCTUARY -> 48f
        SafeZoneGlowTier.STRONG_BEACON -> 43f
        SafeZoneGlowTier.GENTLE_SAFE -> 38f
    }
    val sizePx = (dpSize * context.resources.displayMetrics.density).toInt().coerceAtLeast(64)
    val bmp = createBitmap(sizePx, sizePx)
    val canvas = Canvas(bmp)
    val cx = sizePx / 2f
    val cy = sizePx / 2f

    val haloStartColor = when (tier) {
        SafeZoneGlowTier.RADIANT_SANCTUARY -> 0xE634D399.toInt()
        SafeZoneGlowTier.STRONG_BEACON -> 0xCC10B981.toInt()
        SafeZoneGlowTier.GENTLE_SAFE -> 0x9910B981.toInt()
    }
    val glowPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        shader = RadialGradient(
            cx, cy, cx,
            intArrayOf(haloStartColor, 0x5510B981, 0x0010B981),
            floatArrayOf(0.28f, 0.64f, 1f),
            Shader.TileMode.CLAMP
        )
    }
    canvas.drawCircle(cx, cy, cx, glowPaint)

    val borderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = if (isSelected) COLOR_PLUM_HEX else 0xFFFFFFFF.toInt()
    }
    val corePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = if (tier == SafeZoneGlowTier.RADIANT_SANCTUARY) 0xFF059669.toInt() else COLOR_SAFE_HEX
    }
    canvas.drawCircle(cx, cy, cx * 0.44f, borderPaint)
    canvas.drawCircle(cx, cy, cx * 0.32f, corePaint)

    return bmp.toDrawable(context.resources)
}

private fun buildPinDrawable(context: Context, fillColor: Int, letter: String): BitmapDrawable {
    val sizePx = (34 * context.resources.displayMetrics.density).toInt().coerceAtLeast(52)
    val bmp = createBitmap(sizePx, sizePx)
    val canvas = Canvas(bmp)
    val cx = sizePx / 2f
    val cy = sizePx / 2f

    val borderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = 0xFFFFFFFF.toInt() }
    val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = fillColor }
    val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = 0xFFFFFFFF.toInt()
        textSize = sizePx * 0.44f
        textAlign = Paint.Align.CENTER
        isFakeBoldText = true
    }

    canvas.drawCircle(cx, cy, cx * 0.92f, borderPaint)
    canvas.drawCircle(cx, cy, cx * 0.78f, fillPaint)
    val baseline = cy - (textPaint.descent() + textPaint.ascent()) / 2f
    canvas.drawText(letter, cx, baseline, textPaint)

    return bmp.toDrawable(context.resources)
}
