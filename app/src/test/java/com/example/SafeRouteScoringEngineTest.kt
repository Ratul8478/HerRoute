package com.example

import com.example.core.SafeRouteScoringEngine
import com.example.data.model.AreaPresence
import com.example.data.model.FamilyPoiNode
import com.example.data.model.GeoPointModel
import com.example.data.model.LocalNetworkActivitySnapshot
import com.example.data.model.LocalNetworkTransport
import com.example.data.model.RouteStrategy
import com.example.data.model.RouteTravelMode
import com.example.data.model.SafeZoneGlowTier
import com.example.data.model.SafetyArea
import com.example.data.model.SafetyReport
import com.example.data.remote.RawRoadRoute
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class SafeRouteScoringEngineTest {

    private fun buildLinePoints(
        startLat: Double,
        startLng: Double,
        endLat: Double,
        endLng: Double,
        count: Int = 12
    ): List<GeoPointModel> = (0 until count).map { i ->
        val t = i.toDouble() / (count - 1)
        GeoPointModel(
            lat = startLat + (endLat - startLat) * t,
            lng = startLng + (endLng - startLng) * t
        )
    }

    @Test
    fun `glow tier and intensity scale dynamically from threshold 72 to 100`() {
        assertEquals(72, SafeZoneGlowTier.GLOW_TRIGGER_THRESHOLD)
        assertEquals(0f, SafeZoneGlowTier.intensityFromScore(70), 0.001f)
        assertEquals(0f, SafeZoneGlowTier.intensityFromScore(72), 0.001f)

        val gentle = SafeZoneGlowTier.fromScore(74)
        val strong = SafeZoneGlowTier.fromScore(84)
        val radiant = SafeZoneGlowTier.fromScore(94)

        assertEquals(SafeZoneGlowTier.GENTLE_SAFE, gentle)
        assertEquals(SafeZoneGlowTier.STRONG_BEACON, strong)
        assertEquals(SafeZoneGlowTier.RADIANT_SANCTUARY, radiant)

        val intensity74 = SafeZoneGlowTier.intensityFromScore(74)
        val intensity84 = SafeZoneGlowTier.intensityFromScore(84)
        val intensity94 = SafeZoneGlowTier.intensityFromScore(94)
        assertTrue(intensity94 > intensity84)
        assertTrue(intensity84 > intensity74)
        assertEquals(1f, SafeZoneGlowTier.intensityFromScore(100), 0.001f)
    }

    @Test
    fun `scoreAndSegmentRoutes identifies safest, shortest, and fastest routes accurately`() {
        val safeCorridorPts = buildLinePoints(26.9124, 75.7873, 26.8851, 75.8069)
        val shortUnsafePts = buildLinePoints(26.9124, 75.7873, 26.8900, 75.7500)

        val rawRoutes = listOf(
            RawRoadRoute(
                id = "route_safe_longer",
                points = safeCorridorPts,
                distanceMeters = 4200.0,
                durationSeconds = 900.0,
                isRealRoadGeometry = true,
                summaryRoad = "MI Road & JLN Marg"
            ),
            RawRoadRoute(
                id = "route_short_fast",
                points = shortUnsafePts,
                distanceMeters = 2800.0,
                durationSeconds = 540.0,
                isRealRoadGeometry = true,
                summaryRoad = "Outer Bypass Lane"
            )
        )

        val safeAreas = listOf(
            SafetyArea(
                id = "jaipur_c_scheme",
                city = "Jaipur",
                areaName = "C-Scheme & MI Road",
                latitude = 26.9124,
                longitude = 75.7873,
                safetyScore = 90L,
                incidentCount30d = 1L,
                safeHavens = listOf("SMS Hospital 24/7", "Ashok Marg Police Chowki"),
                publicCatalog = true
            )
        )

        val dangerReports = listOf(
            SafetyReport(
                id = "rep_1",
                city = "Jaipur",
                areaName = "Outer Bypass Lane",
                reportType = "poor_lighting",
                severity = 5L,
                latitude = 26.9012,
                longitude = 75.7686,
                publicFeed = true
            ),
            SafetyReport(
                id = "rep_2",
                city = "Jaipur",
                areaName = "Outer Bypass Lane",
                reportType = "harassment",
                severity = 5L,
                latitude = 26.8950,
                longitude = 75.7580,
                publicFeed = true
            )
        )

        val familyPois = listOf(
            FamilyPoiNode(
                id = "poi_1",
                name = "SMS Hospital 24/7",
                category = "24/7 Medical & Family Hub",
                lat = 26.9050,
                lng = 75.7920,
                safetyWeight = 22
            ),
            FamilyPoiNode(
                id = "poi_2",
                name = "Central Park Jaipur",
                category = "Family Park & Promenade",
                lat = 26.8980,
                lng = 75.7980,
                safetyWeight = 18
            )
        )

        val presences = listOf(
            AreaPresence(
                id = "p1",
                userId = "u1",
                city = "Jaipur",
                gridLat = 26.9050,
                gridLng = 75.7920,
                presenceMode = "family_group",
                active = true
            ),
            AreaPresence(
                id = "p2",
                userId = "u2",
                city = "Jaipur",
                gridLat = 26.8980,
                gridLng = 75.7980,
                presenceMode = "woman_traveler",
                active = true
            )
        )

        val strongNetwork = LocalNetworkActivitySnapshot(
            transport = LocalNetworkTransport.CELLULAR,
            isValidatedInternet = true,
            signalBars = 4,
            downstreamKbps = 45_000,
            sosSignalScore = 92,
            statusLabel = "Cellular • 4/4 bars"
        )

        val results = SafeRouteScoringEngine.scoreAndSegmentRoutes(
            rawRoutes = rawRoutes,
            city = "Jaipur",
            travelMode = RouteTravelMode.WALKING,
            safetyAreas = safeAreas,
            safetyReports = dangerReports,
            activePresences = presences,
            familyPois = familyPois,
            networkSnapshot = strongNetwork,
            includeSimulationPreview = false,
            originCoord = GeoPointModel(26.9124, 75.7873)
        )

        assertEquals(2, results.size)
        // Safest route is ranked first
        val safest = results.first()
        assertEquals("route_safe_longer", safest.id)
        assertTrue(safest.isRecommendedSafest)
        assertTrue(RouteStrategy.SAFEST in safest.strategies)

        val shortest = results.first { it.id == "route_short_fast" }
        assertTrue(shortest.isShortest)
        assertTrue(shortest.isFastest)
        assertTrue(safest.overallSafetyScore > shortest.overallSafetyScore)

        // Segment percentages always sum to 100 and fallback steps are generated
        results.forEach { route ->
            assertEquals(100, route.safePercent + route.cautionPercent + route.unsafePercent)
            assertTrue(route.segments.isNotEmpty())
            assertTrue(route.steps.isNotEmpty())
        }
    }

    @Test
    fun `detectDesignatedAndRouteGlowingZones filters zones below threshold 72`() {
        val highSafeArea = SafetyArea(
            id = "jaipur_bapu_nagar",
            city = "Jaipur",
            areaName = "Bapu Nagar & JLN Marg",
            latitude = 26.8851,
            longitude = 75.8069,
            safetyScore = 91L,
            incidentCount30d = 0L,
            safeHavens = listOf("Fortis Escorts Hospital", "Women Helpline Booth"),
            publicCatalog = true
        )
        val lowScoreArea = SafetyArea(
            id = "jaipur_dark_lane",
            city = "Jaipur",
            areaName = "Unlit Industrial Strip",
            latitude = 26.9500,
            longitude = 75.7000,
            safetyScore = 35L,
            incidentCount30d = 18L,
            safeHavens = emptyList(),
            publicCatalog = true
        )

        val zones = SafeRouteScoringEngine.detectDesignatedAndRouteGlowingZones(
            city = "Jaipur",
            originCoord = GeoPointModel(26.8851, 75.8069),
            routeGlowingZones = emptyList(),
            safetyAreas = listOf(highSafeArea, lowScoreArea),
            safetyReports = emptyList(),
            activePresences = listOf(
                AreaPresence(
                    id = "p1",
                    userId = "u1",
                    city = "Jaipur",
                    gridLat = 26.8851,
                    gridLng = 75.8069,
                    presenceMode = "family_group",
                    active = true
                )
            ),
            familyPois = listOf(
                FamilyPoiNode(
                    id = "hosp_1",
                    name = "Fortis Escorts Hospital",
                    category = "24/7 Medical & Family Hub",
                    lat = 26.8855,
                    lng = 75.8070,
                    safetyWeight = 22
                )
            ),
            networkSnapshot = LocalNetworkActivitySnapshot(
                transport = LocalNetworkTransport.WIFI,
                isValidatedInternet = true,
                signalBars = 4,
                downstreamKbps = 60_000,
                sosSignalScore = 95,
                statusLabel = "Wi-Fi • 4/4 bars"
            ),
            includeSimulationPreview = false
        )

        assertTrue("High-scoring designated safe area should trigger glowing feedback", zones.any { it.name.contains("Bapu Nagar") })
        assertTrue("Every glowing zone must score >= 72", zones.all { it.safetyScore >= SafeRouteScoringEngine.SAFE_THRESHOLD })
        assertTrue("Low-scoring industrial area must NOT glow green", zones.none { it.name.contains("Industrial") })
    }
}
