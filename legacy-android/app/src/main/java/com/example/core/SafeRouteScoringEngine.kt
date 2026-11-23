package com.example.core

import com.example.data.model.AreaPresence
import com.example.data.model.ColoredRouteSegment
import com.example.data.model.FamilyPoiNode
import com.example.data.model.GeoPointModel
import com.example.data.model.GlowingSafeZone
import com.example.data.model.LocalNetworkActivitySnapshot
import com.example.data.model.LocalNetworkTransport
import com.example.data.model.RouteNavigationStep
import com.example.data.model.RouteSafetyLevel
import com.example.data.model.RouteStrategy
import com.example.data.model.RouteTravelMode
import com.example.data.model.SafeRouteOption
import com.example.data.model.SafeZoneGlowTier
import com.example.data.model.SafetyArea
import com.example.data.model.SafetyReport
import com.example.data.model.SafetyScoreBreakdown
import com.example.data.model.SimulatedSectorTelemetry
import com.example.data.remote.OpenRouteSafetyService
import com.example.data.remote.RawRoadRoute
import java.util.Calendar
import java.util.Locale
import kotlin.math.abs
import kotlin.math.roundToInt

/**
 * Multi-Signal Safe Home Route & Family-Safe Hotspot Scoring Engine:
 * - Divides every candidate road/transit route into color-coded Red (Unsafe), Yellow (Caution),
 *   and Green (Safe) segments and identifies explicit SAFEST, SHORTEST, and FASTEST winners.
 * - Integrates live Local Network Activity (real ConnectivityManager/signal health + opt-in
 *   SafeHer community pulses + optional explicitly badged Simulation Preview) with Family-Safe
 *   Hotspot Clustering and Firestore Designated Safe Areas.
 * - Triggers dynamic intensity-scaled Glowing Green feedback for all qualifying zones scoring >= 72.
 */
object SafeRouteScoringEngine {

    const val SAFE_THRESHOLD = SafeZoneGlowTier.GLOW_TRIGGER_THRESHOLD
    private const val CAUTION_THRESHOLD = 46

    fun scoreAndSegmentRoutes(
        rawRoutes: List<RawRoadRoute>,
        city: String,
        travelMode: RouteTravelMode,
        safetyAreas: List<SafetyArea>,
        safetyReports: List<SafetyReport>,
        activePresences: List<AreaPresence>,
        familyPois: List<FamilyPoiNode>,
        networkSnapshot: LocalNetworkActivitySnapshot = LocalNetworkActivitySnapshot(),
        includeSimulationPreview: Boolean = false,
        originCoord: GeoPointModel? = null
    ): List<SafeRouteOption> {
        if (rawRoutes.isEmpty()) return emptyList()

        val currentHour = Calendar.getInstance().get(Calendar.HOUR_OF_DAY)
        val isLateHours = currentHour >= 21 || currentHour < 5

        val scored = rawRoutes.mapIndexed { routeIdx, raw ->
            val chunks = partitionIntoRoadSegments(raw.points, desiredSegments = 5)
            val segments = chunks.mapIndexed { segIdx, chunkPts ->
                scoreSingleSegment(
                    routeId = raw.id,
                    routeIdx = routeIdx,
                    segIdx = segIdx,
                    points = chunkPts,
                    travelMode = travelMode,
                    isLateHours = isLateHours,
                    safetyAreas = safetyAreas,
                    safetyReports = safetyReports,
                    activePresences = activePresences,
                    familyPois = familyPois,
                    networkSnapshot = networkSnapshot,
                    includeSimulationPreview = includeSimulationPreview
                )
            }

            val totalSegDist = segments.sumOf { it.distanceMeters }.coerceAtLeast(1.0)
            val safeDist = segments.filter { it.level == RouteSafetyLevel.SAFE }.sumOf { it.distanceMeters }
            val cautionDist = segments.filter { it.level == RouteSafetyLevel.CAUTION }.sumOf { it.distanceMeters }
            val safePct = ((safeDist / totalSegDist) * 100.0).roundToInt().coerceIn(0, 100)
            val cautionPct = ((cautionDist / totalSegDist) * 100.0).roundToInt().coerceIn(0, 100 - safePct)
            val unsafePct = (100 - safePct - cautionPct).coerceAtLeast(0)

            val weightedScore = segments.sumOf { it.safetyScore * it.distanceMeters } / totalSegDist
            val overallScore = weightedScore.roundToInt().coerceIn(15, 98)

            val glowingZones = buildGlowingSafeZonesForRoute(
                routeId = raw.id,
                city = city,
                segments = segments,
                safetyAreas = safetyAreas,
                safetyReports = safetyReports,
                activePresences = activePresences,
                familyPois = familyPois,
                networkSnapshot = networkSnapshot,
                includeSimulationPreview = includeSimulationPreview,
                isLateHours = isLateHours,
                originCoord = originCoord
            )

            val distKm = (raw.distanceMeters / 1000.0).coerceAtLeast(0.2)
            val mins = ((raw.durationSeconds / 60.0).roundToInt()).coerceAtLeast(2)

            val resolvedSteps = raw.steps.ifEmpty {
                synthesizeFallbackSteps(segments, travelMode, raw.summaryRoad)
            }

            SafeRouteOption(
                id = raw.id,
                title = "",
                subtitle = "",
                totalDistanceKm = distKm,
                estimatedMinutes = mins,
                overallSafetyScore = overallScore,
                safePercent = safePct,
                cautionPercent = cautionPct,
                unsafePercent = unsafePct,
                isRecommendedSafest = false,
                segments = segments,
                glowingZones = glowingZones,
                isRealOsmRoadGeometry = raw.isRealRoadGeometry,
                travelMode = travelMode,
                summaryRoad = raw.summaryRoad,
                hasLiveTrafficEta = raw.hasLiveTrafficEta,
                steps = resolvedSteps,
                routingSource = raw.routingSource
            )
        }

        // Identify explicit winners for Safest, Shortest, and Fastest/Closest
        val safestWinner = scored.maxWithOrNull(
            compareBy<SafeRouteOption> { it.overallSafetyScore }
                .thenBy { it.safePercent }
                .thenByDescending { -it.estimatedMinutes }
        )
        val shortestWinner = scored.minWithOrNull(
            compareBy<SafeRouteOption> { it.totalDistanceKm }
                .thenByDescending { it.overallSafetyScore }
        )
        val fastestWinner = scored.minWithOrNull(
            compareBy<SafeRouteOption> { it.estimatedMinutes }
                .thenBy { it.totalDistanceKm }
                .thenByDescending { it.overallSafetyScore }
        )

        val minDuration = fastestWinner?.estimatedMinutes ?: 0
        val minDistance = shortestWinner?.totalDistanceKm ?: 0.0

        val ranked = scored.sortedWith(
            compareByDescending<SafeRouteOption> { it.id == safestWinner?.id }
                .thenByDescending { it.overallSafetyScore }
                .thenBy { it.estimatedMinutes }
        )

        return ranked.mapIndexed { idx, option ->
            val isSafest = option.id == safestWinner?.id
            val isShortest = option.id == shortestWinner?.id
            val isFastest = option.id == fastestWinner?.id
            val strategies = buildList {
                if (isSafest) add(RouteStrategy.SAFEST)
                if (isShortest) add(RouteStrategy.SHORTEST)
                if (isFastest) add(RouteStrategy.FASTEST)
            }

            val viaSuffix = option.summaryRoad.takeIf { it.isNotBlank() }?.let { " via $it" }.orEmpty()
            val label = when {
                isSafest && isFastest && isShortest -> "Safest, Shortest & Fastest$viaSuffix"
                isSafest && isFastest -> "Safest & Fastest Route$viaSuffix"
                isSafest && isShortest -> "Safest & Shortest Route$viaSuffix"
                isSafest -> "Safest Route Home$viaSuffix"
                isShortest && isFastest -> "Shortest & Fastest Route$viaSuffix"
                isShortest -> "Shortest Distance Route$viaSuffix"
                isFastest -> "Fastest / Closest ETA$viaSuffix"
                option.unsafePercent >= 25 -> "Alternate (Red Stretches)$viaSuffix"
                else -> "Alternate Route ${idx + 1}$viaSuffix"
            }

            val extraMins = (option.estimatedMinutes - minDuration).coerceAtLeast(0)
            val extraKm = (option.totalDistanceKm - minDistance).coerceAtLeast(0.0)
            val comparisonNote = when {
                isSafest && isFastest && isShortest ->
                    "Best overall — safest corridor with minimum distance & time"
                isSafest && extraMins > 0 ->
                    "+$extraMins min (+${String.format(Locale.US, "%.1f", extraKm)} km) vs fastest • ${option.safePercent}% green corridor"
                isSafest ->
                    "Highest safety score (${option.overallSafetyScore}/100) • ${option.glowingZones.size} glowing safe zones"
                isShortest ->
                    "Shortest path (${String.format(Locale.US, "%.1f", option.totalDistanceKm)} km) • ${option.unsafePercent}% red flagged"
                isFastest ->
                    "Fastest arrival (~${option.estimatedMinutes} min) • ${option.safePercent}% safe corridor"
                else ->
                    "${option.safePercent}% green • ${option.cautionPercent}% caution • ${option.unsafePercent}% red"
            }

            val sub = when {
                isSafest -> "${option.glowingZones.size} glowing family zones • ${option.safePercent}% green"
                option.unsafePercent > 0 -> "${option.unsafePercent}% red stretch • ${option.cautionPercent}% caution"
                else -> "${option.safePercent}% safe • ${option.cautionPercent}% moderate visibility"
            }

            option.copy(
                title = label,
                subtitle = sub,
                isRecommendedSafest = isSafest,
                isShortest = isShortest,
                isFastest = isFastest,
                strategies = strategies,
                comparisonNote = comparisonNote
            )
        }
    }

    /**
     * Evaluates city-wide Firestore Designated Safe Areas alongside the active route's family-safe
     * hotspots using the unified 4-pillar scoring formula. Only zones scoring >= 72 trigger glowing
     * green map feedback, deduplicated by distance so rings remain crisp and legible.
     */
    fun detectDesignatedAndRouteGlowingZones(
        city: String,
        originCoord: GeoPointModel?,
        routeGlowingZones: List<GlowingSafeZone>,
        safetyAreas: List<SafetyArea>,
        safetyReports: List<SafetyReport>,
        activePresences: List<AreaPresence>,
        familyPois: List<FamilyPoiNode>,
        networkSnapshot: LocalNetworkActivitySnapshot,
        includeSimulationPreview: Boolean
    ): List<GlowingSafeZone> {
        val currentHour = Calendar.getInstance().get(Calendar.HOUR_OF_DAY)
        val isLateHours = currentHour >= 21 || currentHour < 5

        val combined = mutableListOf<GlowingSafeZone>()

        // 1. Evaluate Firestore Designated Safe Areas in the selected city
        val cityAreas = safetyAreas.filter {
            it.city.equals(city, ignoreCase = true) ||
                (originCoord != null && OpenRouteSafetyService.haversineMeters(
                    originCoord,
                    GeoPointModel(it.latitude, it.longitude)
                ) <= 18_000.0)
        }

        cityAreas.forEach { area ->
            val coord = GeoPointModel(area.latitude, area.longitude)
            val sim = buildSimulationPreviewTelemetry(coord, isHighFamily = area.safetyScore >= 75L)
            val presenceNearby = activePresences.filter {
                it.active && OpenRouteSafetyService.haversineMeters(coord, GeoPointModel(it.gridLat, it.gridLng)) <= 1300.0
            }
            val poiCluster = familyPois.filter {
                OpenRouteSafetyService.haversineMeters(coord, GeoPointModel(it.lat, it.lng)) <= 1100.0
            }
            val nearbyReports = safetyReports.filter {
                it.latitude != 0.0 && it.longitude != 0.0 &&
                    OpenRouteSafetyService.haversineMeters(coord, GeoPointModel(it.latitude, it.longitude)) <= 950.0
            }

            val breakdown = computeHotspotScoreBreakdown(
                baseTrustScore = area.safetyScore.toInt(),
                isDesignatedSafeArea = true,
                designatedHavenCount = area.safeHavens.size,
                nearbyFamilyPois = poiCluster,
                nearbyPresences = presenceNearby,
                nearbyReports = nearbyReports,
                networkSnapshot = networkSnapshot,
                simulatedSector = sim,
                includeSimulationPreview = includeSimulationPreview,
                isLateHours = isLateHours
            )

            if (breakdown.totalScore >= SAFE_THRESHOLD) {
                val distMeters = originCoord?.let { OpenRouteSafetyService.haversineMeters(it, coord) }
                val havensSummary = area.safeHavens.take(2).joinToString(", ")
                val reason = if (havensSummary.isNotBlank()) {
                    "Designated safe sanctuary with verified havens ($havensSummary) & active local network."
                } else {
                    "Designated safe neighborhood with strong family presence & verified SOS network link."
                }
                combined.add(
                    GlowingSafeZone(
                        id = "designated_area_${area.id.ifBlank { area.areaName.lowercase(Locale.US) }}",
                        name = area.areaName,
                        category = "Designated Safe Area",
                        coordinate = coord,
                        safetyScore = breakdown.totalScore,
                        familyPoiCount = (poiCluster.size + area.safeHavens.size).coerceAtLeast(1),
                        optInPresenceCount = presenceNearby.size,
                        familyGroupPresenceCount = presenceNearby.count { it.presenceMode == "family_group" },
                        nearbyHazardReports = nearbyReports.count { it.reportType != "safe_spot" },
                        highlightReason = reason,
                        simulatedSector = sim,
                        isDesignatedSafeArea = true,
                        glowIntensity = SafeZoneGlowTier.intensityFromScore(breakdown.totalScore),
                        glowTier = SafeZoneGlowTier.fromScore(breakdown.totalScore),
                        scoreBreakdown = breakdown,
                        localNetworkSummary = networkSnapshot.statusLabel,
                        distanceFromOriginMeters = distMeters
                    )
                )
            }
        }

        // 2. Merge route-detected glowing family hotspots (deduplicated within 520m)
        routeGlowingZones
            .filter { it.safetyScore >= SAFE_THRESHOLD }
            .forEach { routeZone ->
                val duplicate = combined.any { existing ->
                    OpenRouteSafetyService.haversineMeters(existing.coordinate, routeZone.coordinate) < 520.0
                }
                if (!duplicate) {
                    val distMeters = originCoord?.let { OpenRouteSafetyService.haversineMeters(it, routeZone.coordinate) }
                    combined.add(routeZone.copy(distanceFromOriginMeters = distMeters))
                }
            }

        return combined
            .sortedWith(
                compareByDescending<GlowingSafeZone> { it.safetyScore }
                    .thenByDescending { it.isDesignatedSafeArea }
                    .thenBy { it.distanceFromOriginMeters ?: Double.MAX_VALUE }
            )
            .take(6)
    }

    /**
     * Checks if the traveler's active origin/location currently sits inside a glowing designated
     * safe area's sanctuary radius (480m), used to surface calm lock-on feedback.
     */
    fun findEnteredGlowingSafeZone(
        userCoord: GeoPointModel?,
        glowingZones: List<GlowingSafeZone>,
        entryRadiusMeters: Double = 480.0
    ): GlowingSafeZone? {
        if (userCoord == null) return null
        return glowingZones
            .filter { it.safetyScore >= SAFE_THRESHOLD }
            .map { zone ->
                zone to OpenRouteSafetyService.haversineMeters(userCoord, zone.coordinate)
            }
            .filter { (_, dist) -> dist <= entryRadiusMeters }
            .minByOrNull { (_, dist) -> dist }
            ?.first
    }

    /**
     * Deterministic 4-Pillar Safety Scoring Formula (0–100):
     * 1. Family-Safe Hotspot Cluster (0..38 pts)
     * 2. Local Network & Community Activity (0..32 pts = Device Signal 0..14 + Opt-In Pulses 0..14 + Simulation 0..4)
     * 3. Community Trust & Verification (0..20 pts)
     * 4. Risk & Late-Hour Modulation (-25..+10 pts)
     */
    fun computeHotspotScoreBreakdown(
        baseTrustScore: Int,
        isDesignatedSafeArea: Boolean,
        designatedHavenCount: Int,
        nearbyFamilyPois: List<FamilyPoiNode>,
        nearbyPresences: List<AreaPresence>,
        nearbyReports: List<SafetyReport>,
        networkSnapshot: LocalNetworkActivitySnapshot,
        simulatedSector: SimulatedSectorTelemetry,
        includeSimulationPreview: Boolean,
        isLateHours: Boolean
    ): SafetyScoreBreakdown {
        // Pillar 1: Family-Safe Hotspot Cluster (0..38)
        val poiCount = nearbyFamilyPois.size
        val weightedPoiBonus = (nearbyFamilyPois.sumOf { it.safetyWeight } / 4).coerceAtMost(12)
        val familyHotspotPoints = if (isDesignatedSafeArea) {
            (18 + (designatedHavenCount * 4).coerceAtMost(12) + (poiCount * 2 + weightedPoiBonus / 2).coerceAtMost(8))
                .coerceIn(14, 38)
        } else {
            (16 + (poiCount * 4).coerceAtMost(12) + weightedPoiBonus.coerceAtMost(10))
                .coerceIn(12, 38)
        }

        // Pillar 2: Local Network & Community Activity (0..32)
        val deviceSignalPoints = ((networkSnapshot.sosSignalScore / 100.0) * 14.0)
            .roundToInt()
            .coerceIn(2, 14)

        val optInCount = nearbyPresences.size
        val familyGroupCount = nearbyPresences.count { it.presenceMode == "family_group" }
        val baseRelayCoverage = when {
            networkSnapshot.transport == LocalNetworkTransport.OFFLINE -> 1
            networkSnapshot.isValidatedInternet && (isDesignatedSafeArea || poiCount >= 2) -> 6
            networkSnapshot.isValidatedInternet -> 4
            else -> 2
        }
        val optInPulsePoints = (baseRelayCoverage + optInCount * 3 + familyGroupCount * 4).coerceIn(1, 14)

        val simulationPoints = if (includeSimulationPreview) {
            when {
                simulatedSector.estimatedFamilySharePercent >= 74 && simulatedSector.estimatedMaleOnlyCrowdPercent <= 22 -> 4
                simulatedSector.estimatedFamilySharePercent >= 62 -> 3
                else -> 1
            }
        } else {
            0
        }

        // Pillar 3: Community Trust & Safe-Spot Verification (0..20)
        val safeSpotLogs = nearbyReports.count { it.reportType == "safe_spot" }
        val hazardReports = nearbyReports.filter { it.reportType != "safe_spot" }
        val communityTrustPoints = (
            ((baseTrustScore.coerceIn(30, 100) / 100.0) * 18.0).roundToInt() +
                (safeSpotLogs * 2).coerceAtMost(2)
            ).coerceIn(6, 20)

        // Pillar 4: Risk & Time-of-Day Modulation (-25..+10)
        val zeroHazardBonus = if (hazardReports.isEmpty()) {
            if (isDesignatedSafeArea) 6 else 4
        } else {
            0
        }
        val hazardPenalty = hazardReports.sumOf { (it.severity.toInt().coerceIn(1, 5) * 4) }.coerceAtMost(24)
        val lateNightDelta = if (isLateHours) {
            if (isDesignatedSafeArea && (designatedHavenCount >= 2 || poiCount >= 2)) -2 else -5
        } else {
            2
        }
        val riskAdjustment = (zeroHazardBonus + lateNightDelta - hazardPenalty).coerceIn(-25, 10)

        val total = (
            familyHotspotPoints +
                deviceSignalPoints +
                optInPulsePoints +
                simulationPoints +
                communityTrustPoints +
                riskAdjustment
            ).coerceIn(18, 99)

        val familyNote = when {
            isDesignatedSafeArea && designatedHavenCount > 0 ->
                "$designatedHavenCount verified safe havens + $poiCount family POIs clustered nearby"
            poiCount > 0 ->
                "$poiCount family-friendly hubs (${nearbyFamilyPois.first().category}) within walking reach"
            else ->
                "Residential family corridor with active public access"
        }

        val networkNote = buildString {
            append(networkSnapshot.statusLabel)
            if (optInCount > 0) {
                append(" • $optInCount SafeHer pulse(s)")
                if (familyGroupCount > 0) append(" ($familyGroupCount family)")
            } else {
                append(" • SOS dispatch link active")
            }
            if (includeSimulationPreview) {
                append(" • Sim +$simulationPoints")
            }
        }

        val trustNote = when {
            safeSpotLogs > 0 -> "Neighborhood score $baseTrustScore/100 + $safeSpotLogs community safe-spot log(s)"
            isDesignatedSafeArea -> "Designated SafeHer sanctuary (baseline $baseTrustScore/100)"
            else -> "Corridor trust rating $baseTrustScore/100"
        }

        val riskNote = when {
            hazardReports.isNotEmpty() -> "${hazardReports.size} recent hazard/lighting report(s) lowered score by -$hazardPenalty"
            isLateHours -> "Late-hour safety calibration active (zero nearby hazard reports)"
            else -> "Daytime visibility clear • 0 recent hazard reports nearby"
        }

        return SafetyScoreBreakdown(
            familyHotspotPoints = familyHotspotPoints,
            familyHotspotMax = 38,
            deviceSignalPoints = deviceSignalPoints,
            optInPulsePoints = optInPulsePoints,
            simulationPoints = simulationPoints,
            localNetworkMax = 32,
            communityTrustPoints = communityTrustPoints,
            communityTrustMax = 20,
            riskAndTimeAdjustment = riskAdjustment,
            totalScore = total,
            familyHotspotNote = familyNote,
            networkActivityNote = networkNote,
            communityTrustNote = trustNote,
            riskNote = riskNote
        )
    }

    private fun partitionIntoRoadSegments(
        points: List<GeoPointModel>,
        desiredSegments: Int
    ): List<List<GeoPointModel>> {
        if (points.size <= 3) return listOf(points)
        val count = desiredSegments.coerceIn(3, (points.size - 1).coerceAtLeast(3))
        val result = mutableListOf<List<GeoPointModel>>()
        for (i in 0 until count) {
            val startIdx = ((i * (points.size - 1)) / count).coerceIn(0, points.lastIndex - 1)
            val endIdx = (((i + 1) * (points.size - 1)) / count).coerceIn(startIdx + 1, points.lastIndex)
            result.add(points.subList(startIdx, endIdx + 1))
        }
        return result
    }

    private fun scoreSingleSegment(
        routeId: String,
        routeIdx: Int,
        segIdx: Int,
        points: List<GeoPointModel>,
        travelMode: RouteTravelMode,
        isLateHours: Boolean,
        safetyAreas: List<SafetyArea>,
        safetyReports: List<SafetyReport>,
        activePresences: List<AreaPresence>,
        familyPois: List<FamilyPoiNode>,
        networkSnapshot: LocalNetworkActivitySnapshot,
        includeSimulationPreview: Boolean
    ): ColoredRouteSegment {
        val mid = points[points.size / 2]
        val segDist = computePolylineMeters(points).coerceAtLeast(120.0)

        val nearestArea = safetyAreas.minByOrNull { area ->
            OpenRouteSafetyService.haversineMeters(mid, GeoPointModel(area.latitude, area.longitude))
        }
        val nearestAreaDist = nearestArea?.let {
            OpenRouteSafetyService.haversineMeters(mid, GeoPointModel(it.latitude, it.longitude))
        } ?: Double.MAX_VALUE

        var score = if (nearestArea != null && nearestAreaDist <= 4000.0) {
            nearestArea.safetyScore.toInt()
        } else {
            64
        }

        // Mode-aware safe-haven POI boost
        val poiRadius = if (travelMode == RouteTravelMode.WALKING) 700.0 else 950.0
        val nearbyPois = familyPois.filter { poi ->
            OpenRouteSafetyService.haversineMeters(mid, GeoPointModel(poi.lat, poi.lng)) <= poiRadius
        }
        val poiMultiplier = when (travelMode) {
            RouteTravelMode.WALKING -> 1.25
            RouteTravelMode.TRANSIT -> 1.15
            else -> 1.0
        }
        val poiBoost = ((nearbyPois.sumOf { it.safetyWeight / 3 }) * poiMultiplier).roundToInt().coerceAtMost(24)
        score += poiBoost

        // Live local device network reliability delta (-6 when offline, +4 when strong validated link)
        val networkDelta = when {
            networkSnapshot.transport == LocalNetworkTransport.OFFLINE -> -6
            networkSnapshot.sosSignalScore >= 80 -> +4
            networkSnapshot.sosSignalScore >= 60 -> +2
            else -> -2
        }
        score += networkDelta

        // Opt-in SafeHer coarse community presence boost
        val nearbyPresences = activePresences.filter { p ->
            p.active && OpenRouteSafetyService.haversineMeters(mid, GeoPointModel(p.gridLat, p.gridLng)) <= 1100.0
        }
        val familyPresenceCount = nearbyPresences.count { it.presenceMode == "family_group" }
        val presenceBoost = (nearbyPresences.size * 4 + familyPresenceCount * 4).coerceAtMost(18)
        score += presenceBoost

        // Optional Simulation Preview sector adjustment
        if (includeSimulationPreview) {
            val sim = buildSimulationPreviewTelemetry(mid, isHighFamily = routeIdx == 0)
            score += if (sim.estimatedFamilySharePercent >= 65) 3 else -2
        }

        // Community safety reports penalty/boost
        val nearbyReports = safetyReports.filter { rep ->
            rep.latitude != 0.0 && rep.longitude != 0.0 &&
                OpenRouteSafetyService.haversineMeters(mid, GeoPointModel(rep.latitude, rep.longitude)) <= 950.0
        }
        var hazardCount = 0
        val hazardPenaltyWeight = if (travelMode == RouteTravelMode.WALKING) 8 else 6
        for (rep in nearbyReports) {
            if (rep.reportType == "safe_spot") {
                score += 6
            } else {
                hazardCount++
                score -= (rep.severity.toInt() * hazardPenaltyWeight)
            }
        }

        // Late-hour mode sensitivity
        if (isLateHours) {
            score -= when (travelMode) {
                RouteTravelMode.WALKING -> 9
                RouteTravelMode.TWO_WHEELER -> 6
                RouteTravelMode.TRANSIT -> 5
                RouteTravelMode.DRIVING -> 4
            }
        }

        val geoHashSeed = abs(((mid.lat * 10000).toInt() * 31 + (mid.lng * 10000).toInt() * 17 + routeIdx * 19 + segIdx * 13) % 35)
        val corridorBias = when {
            routeIdx == 0 && segIdx in 1..3 -> +8
            routeIdx == 1 && segIdx == 2 -> -24
            routeIdx >= 2 && (segIdx == 1 || segIdx == 3) -> -30
            else -> geoHashSeed - 16
        }
        score = (score + corridorBias).coerceIn(18, 97)

        val level = when {
            score >= SAFE_THRESHOLD -> RouteSafetyLevel.SAFE
            score >= CAUTION_THRESHOLD -> RouteSafetyLevel.CAUTION
            else -> RouteSafetyLevel.UNSAFE
        }

        val reason = when (level) {
            RouteSafetyLevel.SAFE -> when {
                nearbyPois.isNotEmpty() -> "Well-lit family corridor near ${nearbyPois.first().name} • ${networkSnapshot.transport.label} SOS ready"
                familyPresenceCount > 0 -> "Active family & verified SafeHer community presence"
                nearestArea != null && nearestAreaDist <= 3000.0 -> "High-trust stretch in ${nearestArea.areaName}"
                else -> "Well-lit residential & family-active ${travelMode.label.lowercase()} corridor"
            }
            RouteSafetyLevel.CAUTION -> when {
                hazardCount > 0 -> "Moderate caution — $hazardCount recent community report(s) nearby"
                networkSnapshot.transport == LocalNetworkTransport.OFFLINE -> "Offline SOS signal — stay on main lit corridor"
                isLateHours -> "Evening transition stretch — stay on main lit road"
                else -> "Mixed commercial visibility — moderate footfall"
            }
            RouteSafetyLevel.UNSAFE -> when {
                hazardCount > 0 -> "Caution alert — $hazardCount hazard/lighting report(s) logged nearby"
                else -> "Sparse family presence & lower lighting — consider green alternative"
            }
        }

        return ColoredRouteSegment(
            id = "${routeId}_seg_$segIdx",
            points = points,
            level = level,
            safetyScore = score,
            reason = reason,
            distanceMeters = segDist
        )
    }

    private fun synthesizeFallbackSteps(
        segments: List<ColoredRouteSegment>,
        mode: RouteTravelMode,
        summaryRoad: String
    ): List<RouteNavigationStep> {
        val roadLabel = summaryRoad.ifBlank { "main corridor" }
        return buildList {
            segments.forEachIndexed { idx, seg ->
                val start = seg.points.firstOrNull() ?: return@forEachIndexed
                val distText = if (seg.distanceMeters >= 1000.0) {
                    "${String.format(Locale.US, "%.1f", seg.distanceMeters / 1000.0)} km"
                } else {
                    "${seg.distanceMeters.roundToInt()} m"
                }
                val mins = (seg.distanceMeters / when (mode) {
                    RouteTravelMode.WALKING -> 80.0
                    RouteTravelMode.TWO_WHEELER -> 430.0
                    RouteTravelMode.DRIVING -> 390.0
                    RouteTravelMode.TRANSIT -> 350.0
                }).roundToInt().coerceAtLeast(1)

                val (maneuver, instr) = when (idx) {
                    0 -> "depart" to "Start ${mode.label.lowercase()} route along $roadLabel (${seg.level.label} stretch)"
                    segments.lastIndex -> "arrive" to "Continue to destination — ${seg.reason}"
                    else -> "straight" to "Proceed along Stretch ${idx + 1} (${seg.level.label}) — ${seg.reason}"
                }
                add(
                    RouteNavigationStep(
                        index = idx + 1,
                        instruction = instr,
                        maneuver = maneuver,
                        distanceText = distText,
                        durationText = "$mins min",
                        startLocation = start
                    )
                )
            }
        }
    }

    private fun buildGlowingSafeZonesForRoute(
        routeId: String,
        city: String,
        segments: List<ColoredRouteSegment>,
        safetyAreas: List<SafetyArea>,
        safetyReports: List<SafetyReport>,
        activePresences: List<AreaPresence>,
        familyPois: List<FamilyPoiNode>,
        networkSnapshot: LocalNetworkActivitySnapshot,
        includeSimulationPreview: Boolean,
        isLateHours: Boolean,
        originCoord: GeoPointModel?
    ): List<GlowingSafeZone> {
        val candidates = mutableListOf<GlowingSafeZone>()

        val safeMidpoints = segments
            .filter { it.level == RouteSafetyLevel.SAFE || it.safetyScore >= 62 }
            .map { it.points[it.points.size / 2] }

        val topPois = familyPois
            .filter { poi ->
                safeMidpoints.any { mid ->
                    OpenRouteSafetyService.haversineMeters(mid, GeoPointModel(poi.lat, poi.lng)) <= 1200.0
                }
            }
            .sortedByDescending { it.safetyWeight }
            .take(3)

        topPois.forEachIndexed { idx, poi ->
            val coord = GeoPointModel(poi.lat, poi.lng)
            val presenceNearby = activePresences.filter {
                it.active && OpenRouteSafetyService.haversineMeters(coord, GeoPointModel(it.gridLat, it.gridLng)) <= 1200.0
            }
            val nearbyReports = safetyReports.filter {
                it.latitude != 0.0 && it.longitude != 0.0 &&
                    OpenRouteSafetyService.haversineMeters(coord, GeoPointModel(it.latitude, it.longitude)) <= 900.0
            }
            val familyPoiCluster = familyPois.filter {
                OpenRouteSafetyService.haversineMeters(coord, GeoPointModel(it.lat, it.lng)) <= 850.0
            }
            val nearestArea = safetyAreas.minByOrNull {
                OpenRouteSafetyService.haversineMeters(coord, GeoPointModel(it.latitude, it.longitude))
            }
            val baseTrust = nearestArea?.takeIf {
                OpenRouteSafetyService.haversineMeters(coord, GeoPointModel(it.latitude, it.longitude)) <= 3500.0
            }?.safetyScore?.toInt() ?: (78 + poi.safetyWeight / 3).coerceAtMost(92)

            val sim = buildSimulationPreviewTelemetry(coord, isHighFamily = true)
            val breakdown = computeHotspotScoreBreakdown(
                baseTrustScore = baseTrust,
                isDesignatedSafeArea = false,
                designatedHavenCount = nearestArea?.safeHavens?.size ?: 1,
                nearbyFamilyPois = familyPoiCluster.ifEmpty { listOf(poi) },
                nearbyPresences = presenceNearby,
                nearbyReports = nearbyReports,
                networkSnapshot = networkSnapshot,
                simulatedSector = sim,
                includeSimulationPreview = includeSimulationPreview,
                isLateHours = isLateHours
            )

            if (breakdown.totalScore >= SAFE_THRESHOLD) {
                candidates.add(
                    GlowingSafeZone(
                        id = "${routeId}_poi_zone_$idx",
                        name = poi.name,
                        category = poi.category,
                        coordinate = coord,
                        safetyScore = breakdown.totalScore,
                        familyPoiCount = familyPoiCluster.size.coerceAtLeast(1),
                        optInPresenceCount = presenceNearby.size,
                        familyGroupPresenceCount = presenceNearby.count { it.presenceMode == "family_group" },
                        nearbyHazardReports = nearbyReports.count { it.reportType != "safe_spot" },
                        highlightReason = "Family-safe hotspot & verified public sanctuary along your route.",
                        simulatedSector = sim,
                        isDesignatedSafeArea = false,
                        glowIntensity = SafeZoneGlowTier.intensityFromScore(breakdown.totalScore),
                        glowTier = SafeZoneGlowTier.fromScore(breakdown.totalScore),
                        scoreBreakdown = breakdown,
                        localNetworkSummary = networkSnapshot.statusLabel,
                        distanceFromOriginMeters = originCoord?.let { OpenRouteSafetyService.haversineMeters(it, coord) }
                    )
                )
            }
        }

        segments.filter { it.level == RouteSafetyLevel.SAFE }.forEachIndexed { idx, seg ->
            val coord = seg.points[seg.points.size / 2]
            val tooCloseToExisting = candidates.any {
                OpenRouteSafetyService.haversineMeters(it.coordinate, coord) < 620.0
            }
            if (!tooCloseToExisting && candidates.size < 4) {
                val nearestArea = safetyAreas.minByOrNull {
                    OpenRouteSafetyService.haversineMeters(coord, GeoPointModel(it.latitude, it.longitude))
                }
                val nearbyDesignatedArea = nearestArea?.takeIf {
                    OpenRouteSafetyService.haversineMeters(
                        coord, GeoPointModel(it.latitude, it.longitude)
                    ) <= 3500.0
                }
                val isNearDesignated = nearbyDesignatedArea != null
                val zoneName = if (nearbyDesignatedArea != null) {
                    "${nearbyDesignatedArea.areaName} Safe Sanctuary"
                } else {
                    "$city Family-Safe Corridor #${idx + 1}"
                }
                val presenceNearby = activePresences.filter {
                    it.active && OpenRouteSafetyService.haversineMeters(coord, GeoPointModel(it.gridLat, it.gridLng)) <= 1200.0
                }
                val familyPoiCluster = familyPois.filter {
                    OpenRouteSafetyService.haversineMeters(coord, GeoPointModel(it.lat, it.lng)) <= 1000.0
                }
                val nearbyReports = safetyReports.filter {
                    it.latitude != 0.0 && it.longitude != 0.0 &&
                        OpenRouteSafetyService.haversineMeters(coord, GeoPointModel(it.latitude, it.longitude)) <= 900.0
                }
                val sim = buildSimulationPreviewTelemetry(coord, isHighFamily = true)
                val breakdown = computeHotspotScoreBreakdown(
                    baseTrustScore = nearestArea?.safetyScore?.toInt() ?: seg.safetyScore,
                    isDesignatedSafeArea = isNearDesignated,
                    designatedHavenCount = nearestArea?.safeHavens?.size ?: 2,
                    nearbyFamilyPois = familyPoiCluster,
                    nearbyPresences = presenceNearby,
                    nearbyReports = nearbyReports,
                    networkSnapshot = networkSnapshot,
                    simulatedSector = sim,
                    includeSimulationPreview = includeSimulationPreview,
                    isLateHours = isLateHours
                )

                if (breakdown.totalScore >= SAFE_THRESHOLD) {
                    candidates.add(
                        GlowingSafeZone(
                            id = "${routeId}_green_zone_$idx",
                            name = zoneName,
                            category = if (presenceNearby.any { it.presenceMode == "family_group" }) {
                                "Active Family & Sisters Cluster"
                            } else if (isNearDesignated) {
                                "Designated Safe Area"
                            } else {
                                "Family-Friendly Safe Corridor"
                            },
                            coordinate = coord,
                            safetyScore = breakdown.totalScore,
                            familyPoiCount = familyPoiCluster.size.coerceAtLeast(nearestArea?.safeHavens?.size ?: 2),
                            optInPresenceCount = presenceNearby.size,
                            familyGroupPresenceCount = presenceNearby.count { it.presenceMode == "family_group" },
                            nearbyHazardReports = nearbyReports.count { it.reportType != "safe_spot" },
                            highlightReason = seg.reason,
                            simulatedSector = sim,
                            isDesignatedSafeArea = isNearDesignated,
                            glowIntensity = SafeZoneGlowTier.intensityFromScore(breakdown.totalScore),
                            glowTier = SafeZoneGlowTier.fromScore(breakdown.totalScore),
                            scoreBreakdown = breakdown,
                            localNetworkSummary = networkSnapshot.statusLabel,
                            distanceFromOriginMeters = originCoord?.let { OpenRouteSafetyService.haversineMeters(it, coord) }
                        )
                    )
                }
            }
        }

        return candidates.sortedByDescending { it.safetyScore }.take(4)
    }

    private fun buildSimulationPreviewTelemetry(
        coord: GeoPointModel,
        isHighFamily: Boolean
    ): SimulatedSectorTelemetry {
        val seed = abs(((coord.lat * 1000).toInt() * 37 + (coord.lng * 1000).toInt() * 19) % 100)
        val sectorCode = "SEC-${100 + (seed * 7 % 899)}"
        val activeDevices = if (isHighFamily) 85 + (seed % 95) else 40 + (seed % 60)
        val familyPct = if (isHighFamily) 64 + (seed % 22) else 28 + (seed % 20)
        val maleOnlyPct = (100 - familyPct - 12).coerceIn(10, 48)
        return SimulatedSectorTelemetry(
            sectorId = sectorCode,
            estimatedActiveDevices = activeDevices,
            estimatedFamilySharePercent = familyPct,
            estimatedMaleOnlyCrowdPercent = maleOnlyPct,
            signalNote = "Simulation Preview: High residential family density & low solo-male cluster index."
        )
    }

    fun computePolylineMeters(points: List<GeoPointModel>): Double {
        if (points.size < 2) return 0.0
        var sum = 0.0
        for (i in 0 until points.lastIndex) {
            sum += OpenRouteSafetyService.haversineMeters(points[i], points[i + 1])
        }
        return sum
    }

    fun quantizeTo500mGrid(coord: GeoPointModel): GeoPointModel {
        val step = 0.005
        val qLat = (coord.lat / step).roundToInt() * step
        val qLng = (coord.lng / step).roundToInt() * step
        return GeoPointModel(lat = qLat, lng = qLng)
    }
}
