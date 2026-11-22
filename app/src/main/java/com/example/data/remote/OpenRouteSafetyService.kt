package com.example.data.remote

import android.util.Log
import com.example.data.model.FamilyPoiNode
import com.example.data.model.GeoPointModel
import com.example.data.model.GeocodedPlace
import com.example.data.model.RouteNavigationStep
import com.example.data.model.RouteTravelMode
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request
import org.json.JSONArray
import org.json.JSONObject
import java.net.URLEncoder
import java.util.Locale
import java.util.concurrent.TimeUnit
import kotlin.math.PI
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.math.sqrt

data class RawRoadRoute(
    val id: String,
    val points: List<GeoPointModel>,
    val distanceMeters: Double,
    val durationSeconds: Double,
    val isRealRoadGeometry: Boolean,
    val summaryRoad: String = "",
    val hasLiveTrafficEta: Boolean = false,
    val steps: List<RouteNavigationStep> = emptyList(),
    val routingSource: String = "OpenStreetMap"
)

data class RouteFetchResult(
    val routes: List<RawRoadRoute>,
    val sourceBadge: String
)

/**
 * Hybrid Google Maps Platform + Free OpenStreetMap/OSRM Routing & Safe-Haven Service:
 * - Uses Google Directions, Places, Geocoding & Nearby Safe Havens automatically whenever
 *   MAPS_API_KEY is configured in the .env file.
 * - Transparently falls back per-API to free OSRM, Nominatim, and Overpass if no key is set
 *   or if a specific Google API isn't enabled yet on the user's Cloud project.
 */
class OpenRouteSafetyService {

    private val client = OkHttpClient.Builder()
        .connectTimeout(12, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS)
        .build()

    private val googleMapsRest = GoogleMapsRestService(client)

    /**
     * Geocodes a user-typed address or landmark via Google Places/Geocoding first (when key is set),
     * automatically falling back to OpenStreetMap Nominatim and curated Indian city hubs.
     */
    suspend fun geocodePlaces(query: String, cityBias: String): List<GeocodedPlace> = withContext(Dispatchers.IO) {
        val trimmed = query.trim()
        if (trimmed.length < 2) return@withContext defaultHubsForCity(cityBias)

        val googleResults = googleMapsRest.searchPlaces(trimmed, cityBias)
        if (googleResults.isNotEmpty()) return@withContext googleResults

        try {
            val fullQuery = if (trimmed.contains(cityBias, ignoreCase = true) || trimmed.contains("India", ignoreCase = true)) {
                trimmed
            } else {
                "$trimmed, $cityBias, India"
            }
            val encoded = URLEncoder.encode(fullQuery, "UTF-8")
            val url = "https://nominatim.openstreetmap.org/search?q=$encoded&format=json&limit=6&countrycodes=in"
            val req = Request.Builder()
                .url(url)
                .header("User-Agent", USER_AGENT)
                .build()

            client.newCall(req).execute().use { resp ->
                if (!resp.isSuccessful) {
                    return@withContext defaultHubsForCity(cityBias).filter {
                        it.shortLabel.contains(trimmed, ignoreCase = true) ||
                            it.displayName.contains(trimmed, ignoreCase = true)
                    }.ifEmpty { defaultHubsForCity(cityBias) }
                }
                val body = resp.body?.string().orEmpty()
                val arr = JSONArray(body)
                val results = buildList {
                    for (i in 0 until arr.length()) {
                        val obj = arr.optJSONObject(i) ?: continue
                        val lat = obj.optString("lat").toDoubleOrNull() ?: continue
                        val lng = obj.optString("lon").toDoubleOrNull() ?: continue
                        val display = obj.optString("display_name", trimmed)
                        val short = display.split(",").take(2).joinToString(", ").trim().ifBlank { trimmed }
                        add(GeocodedPlace(displayName = display, shortLabel = short, lat = lat, lng = lng))
                    }
                }
                if (results.isNotEmpty()) results else defaultHubsForCity(cityBias)
            }
        } catch (e: Exception) {
            Log.w(TAG, "Nominatim geocode fallback for '$query': ${e.message}")
            defaultHubsForCity(cityBias)
        }
    }

    /**
     * Reverse-geocodes a tapped map pin into a readable street/colony name via Google Geocoding first,
     * falling back to Nominatim reverse geocoding and coordinate formatting.
     */
    suspend fun reverseGeocode(coord: GeoPointModel, cityBias: String): String = withContext(Dispatchers.IO) {
        googleMapsRest.reverseGeocode(coord)?.let { return@withContext it }

        try {
            val url = "https://nominatim.openstreetmap.org/reverse?format=json&lat=${coord.lat}&lon=${coord.lng}&zoom=16"
            val req = Request.Builder()
                .url(url)
                .header("User-Agent", USER_AGENT)
                .build()
            client.newCall(req).execute().use { resp ->
                if (resp.isSuccessful) {
                    val obj = JSONObject(resp.body?.string().orEmpty())
                    val display = obj.optString("display_name").trim()
                    if (display.isNotBlank()) {
                        return@withContext display.split(",").take(2).joinToString(", ").trim()
                    }
                }
            }
        } catch (e: Exception) {
            Log.w(TAG, "Nominatim reverse geocode skipped: ${e.message}")
        }

        "Pinned ($cityBias • ${String.format(Locale.US, "%.4f, %.4f", coord.lat, coord.lng)})"
    }

    /**
     * Fetches up to 3 real road/transit routes for the chosen travel mode:
     * 1. Google Directions API (live traffic, transit lines, real maneuvers) when MAPS_API_KEY is active.
     * 2. Free OSRM multi-route fallback with turn-by-turn steps & realistic mode ETA calibration.
     * 3. Resilient curved corridor fallback if completely offline.
     */
    suspend fun fetchRealRoutes(
        origin: GeoPointModel,
        destination: GeoPointModel,
        mode: RouteTravelMode = RouteTravelMode.DRIVING
    ): RouteFetchResult = withContext(Dispatchers.IO) {
        // 1. Try Google Directions API first when MAPS_API_KEY is configured in Secrets
        val googleRes = googleMapsRest.fetchDirections(origin, destination, mode)
        if (googleRes.routes.isNotEmpty()) {
            val badge = when {
                googleRes.routes.any { it.hasLiveTrafficEta } -> "Google Live + Traffic"
                else -> "Google Directions Live"
            }
            return@withContext RouteFetchResult(routes = googleRes.routes, sourceBadge = badge)
        }

        // 2. Fallback to OSRM with turn-by-turn steps
        val fetched = mutableListOf<RawRoadRoute>()
        val osrmProfile = mode.osrmProfile
        val hasGoogleKey = googleMapsRest.activeApiKeyOrNull() != null
        val fallbackSource = if (hasGoogleKey) "Google Map + OSRM Routing" else "OpenStreetMap + OSRM"

        try {
            val url = "https://router.project-osrm.org/route/v1/$osrmProfile/" +
                "${origin.lng},${origin.lat};${destination.lng},${destination.lat}" +
                "?alternatives=3&overview=full&geometries=geojson&steps=true"
            val req = Request.Builder()
                .url(url)
                .header("User-Agent", USER_AGENT)
                .build()

            client.newCall(req).execute().use { resp ->
                if (resp.isSuccessful) {
                    val root = JSONObject(resp.body?.string().orEmpty())
                    val routes = root.optJSONArray("routes")
                    if (routes != null) {
                        for (i in 0 until routes.length().coerceAtMost(3)) {
                            val r = routes.optJSONObject(i) ?: continue
                            parseOsrmRoute(
                                routeObj = r,
                                id = "osrm_${mode.name.lowercase()}_${i + 1}",
                                origin = origin,
                                destination = destination,
                                mode = mode,
                                sourceLabel = fallbackSource
                            )?.let { fetched.add(it) }
                        }
                    }
                }
            }
        } catch (e: Exception) {
            Log.w(TAG, "OSRM route fetch fallback: ${e.message}")
        }

        // If OSRM returned only 1 route, fetch a real perpendicular via-waypoint alternative
        if (fetched.size == 1) {
            val offsetMeters = if (mode == RouteTravelMode.WALKING) 320.0 else 650.0
            val altWaypoint = computePerpendicularOffsetPoint(origin, destination, fraction = 0.5, offsetMeters = offsetMeters)
            fetchSingleOsrmViaWaypoint(origin, altWaypoint, destination, mode, "osrm_${mode.name.lowercase()}_alt", fallbackSource)?.let {
                fetched.add(it)
            }
        }

        if (fetched.isEmpty()) {
            // Resilient offline curved corridors so the map never breaks
            val baseDist = haversineMeters(origin, destination).coerceAtLeast(1200.0)
            val modeSpeedMps = speedMetersPerSecond(mode)
            val offlineSource = if (hasGoogleKey) "Google Map (Offline Corridor)" else "Offline Safe Corridor"
            fetched.add(
                RawRoadRoute(
                    id = "corridor_family",
                    points = buildCurvedCorridor(origin, destination, offsetMeters = 420.0, steps = 36),
                    distanceMeters = baseDist * 1.14,
                    durationSeconds = (baseDist * 1.14) / modeSpeedMps,
                    isRealRoadGeometry = false,
                    summaryRoad = "Main Family Arterial",
                    routingSource = offlineSource
                )
            )
            fetched.add(
                RawRoadRoute(
                    id = "corridor_direct",
                    points = buildCurvedCorridor(origin, destination, offsetMeters = -90.0, steps = 36),
                    distanceMeters = baseDist * 1.02,
                    durationSeconds = (baseDist * 1.02) / (modeSpeedMps * 1.06),
                    isRealRoadGeometry = false,
                    summaryRoad = "Direct Central Connector",
                    routingSource = offlineSource
                )
            )
            fetched.add(
                RawRoadRoute(
                    id = "corridor_outer",
                    points = buildCurvedCorridor(origin, destination, offsetMeters = -460.0, steps = 36),
                    distanceMeters = baseDist * 1.21,
                    durationSeconds = (baseDist * 1.21) / (modeSpeedMps * 0.96),
                    isRealRoadGeometry = false,
                    summaryRoad = "Outer Bypass Lane",
                    routingSource = offlineSource
                )
            )
        }

        RouteFetchResult(routes = fetched, sourceBadge = fallbackSource)
    }

    private fun parseOsrmRoute(
        routeObj: JSONObject,
        id: String,
        origin: GeoPointModel,
        destination: GeoPointModel,
        mode: RouteTravelMode,
        sourceLabel: String
    ): RawRoadRoute? {
        val geom = routeObj.optJSONObject("geometry") ?: return null
        val coords = geom.optJSONArray("coordinates") ?: return null
        val pts = buildList {
            for (j in 0 until coords.length()) {
                val pair = coords.optJSONArray(j) ?: continue
                val lng = pair.optDouble(0, Double.NaN)
                val lat = pair.optDouble(1, Double.NaN)
                if (!lat.isNaN() && !lng.isNaN()) add(GeoPointModel(lat = lat, lng = lng))
            }
        }
        if (pts.size < 4) return null

        val dist = routeObj.optDouble("distance", haversineMeters(origin, destination)).coerceAtLeast(150.0)
        val rawDur = routeObj.optDouble("duration", dist / speedMetersPerSecond(mode))
        val calibratedDur = calibrateDurationForMode(dist, rawDur, mode)

        val legs = routeObj.optJSONArray("legs")
        val firstLeg = legs?.optJSONObject(0)
        val summary = firstLeg?.optString("summary").orEmpty().trim()
        val steps = parseOsrmSteps(firstLeg, mode, origin)

        return RawRoadRoute(
            id = id,
            points = downsampleRoute(pts, maxPoints = 96),
            distanceMeters = dist,
            durationSeconds = calibratedDur,
            isRealRoadGeometry = true,
            summaryRoad = summary,
            hasLiveTrafficEta = false,
            steps = steps,
            routingSource = sourceLabel
        )
    }

    private fun parseOsrmSteps(
        leg: JSONObject?,
        mode: RouteTravelMode,
        fallbackCoord: GeoPointModel
    ): List<RouteNavigationStep> {
        val arr = leg?.optJSONArray("steps") ?: return emptyList()
        val result = mutableListOf<RouteNavigationStep>()
        for (i in 0 until arr.length()) {
            val st = arr.optJSONObject(i) ?: continue
            val maneuverObj = st.optJSONObject("maneuver")
            val type = maneuverObj?.optString("type").orEmpty()
            val modifier = maneuverObj?.optString("modifier").orEmpty()
            val name = st.optString("name").trim()
            val distM = st.optDouble("distance", 0.0)
            val durS = calibrateDurationForMode(distM, st.optDouble("duration", 0.0), mode)
            val locArr = maneuverObj?.optJSONArray("location")
            val coord = if (locArr != null && locArr.length() >= 2) {
                GeoPointModel(lat = locArr.optDouble(1, fallbackCoord.lat), lng = locArr.optDouble(0, fallbackCoord.lng))
            } else {
                fallbackCoord
            }

            val maneuverKey = when {
                type == "depart" -> "depart"
                type == "arrive" -> "arrive"
                type == "roundabout" || type == "rotary" -> "roundabout"
                modifier.contains("left") -> "turn-left"
                modifier.contains("right") -> "turn-right"
                else -> "straight"
            }

            val roadSuffix = if (name.isNotBlank()) " onto $name" else ""
            val instruction = when (type) {
                "depart" -> if (mode == RouteTravelMode.TRANSIT) {
                    "Walk to nearest transit corridor${roadSuffix}"
                } else {
                    "Head ${modifier.ifBlank { "forward" }}$roadSuffix"
                }
                "arrive" -> "Arrive at your destination"
                "roundabout", "rotary" -> "Take the roundabout$roadSuffix"
                "merge" -> "Merge ${modifier.ifBlank { "ahead" }}$roadSuffix"
                "turn", "end of road", "fork", "on ramp", "off ramp" -> {
                    val dir = modifier.replaceFirstChar { it.uppercase(Locale.US) }.ifBlank { "Ahead" }
                    "Turn $dir$roadSuffix"
                }
                else -> if (name.isNotBlank()) "Continue on $name" else "Continue straight ahead"
            }

            result.add(
                RouteNavigationStep(
                    index = i + 1,
                    instruction = instruction,
                    maneuver = maneuverKey,
                    distanceText = formatDistance(distM),
                    durationText = formatDuration(durS),
                    startLocation = coord
                )
            )
        }
        return result
    }

    private fun fetchSingleOsrmViaWaypoint(
        origin: GeoPointModel,
        via: GeoPointModel,
        destination: GeoPointModel,
        mode: RouteTravelMode,
        id: String,
        sourceLabel: String
    ): RawRoadRoute? {
        return try {
            val url = "https://router.project-osrm.org/route/v1/${mode.osrmProfile}/" +
                "${origin.lng},${origin.lat};${via.lng},${via.lat};${destination.lng},${destination.lat}" +
                "?overview=full&geometries=geojson&steps=true"
            val req = Request.Builder()
                .url(url)
                .header("User-Agent", USER_AGENT)
                .build()
            client.newCall(req).execute().use { resp ->
                if (!resp.isSuccessful) return null
                val root = JSONObject(resp.body?.string().orEmpty())
                val r = root.optJSONArray("routes")?.optJSONObject(0) ?: return null
                parseOsrmRoute(r, id, origin, destination, mode, sourceLabel)
            }
        } catch (_: Exception) {
            null
        }
    }

    /**
     * Combines Google Places Nearby Safe Havens (when MAPS_API_KEY is active) with
     * OpenStreetMap Overpass API family-friendly safe-haven POIs along the route corridor.
     */
    suspend fun fetchFamilySafePois(
        origin: GeoPointModel,
        destination: GeoPointModel
    ): List<FamilyPoiNode> = withContext(Dispatchers.IO) {
        val combined = mutableListOf<FamilyPoiNode>()
        combined.addAll(googleMapsRest.fetchNearbySafeHavens(origin, destination))

        val minLat = minOf(origin.lat, destination.lat) - 0.015
        val maxLat = maxOf(origin.lat, destination.lat) + 0.015
        val minLng = minOf(origin.lng, destination.lng) - 0.015
        val maxLng = maxOf(origin.lng, destination.lng) + 0.015

        try {
            val overpassQuery = """
                [out:json][timeout:8];
                (
                  node["amenity"~"police|hospital|clinic|pharmacy|school|college|marketplace|community_centre"]($minLat,$minLng,$maxLat,$maxLng);
                  node["leisure"~"park|playground"]($minLat,$minLng,$maxLat,$maxLng);
                  node["railway"~"station|subway_entrance"]($minLat,$minLng,$maxLat,$maxLng);
                );
                out body 40;
            """.trimIndent()
            val encoded = URLEncoder.encode(overpassQuery, "UTF-8")
            val url = "https://overpass-api.de/api/interpreter?data=$encoded"
            val req = Request.Builder()
                .url(url)
                .header("User-Agent", USER_AGENT)
                .build()

            client.newCall(req).execute().use { resp ->
                if (resp.isSuccessful) {
                    val root = JSONObject(resp.body?.string().orEmpty())
                    val elements = root.optJSONArray("elements")
                    if (elements != null) {
                        for (i in 0 until elements.length()) {
                            val el = elements.optJSONObject(i) ?: continue
                            val lat = el.optDouble("lat", Double.NaN)
                            val lng = el.optDouble("lon", Double.NaN)
                            if (lat.isNaN() || lng.isNaN()) continue
                            val tags = el.optJSONObject("tags") ?: continue
                            val amenity = tags.optString("amenity")
                            val leisure = tags.optString("leisure")
                            val railway = tags.optString("railway")
                            val name = tags.optString("name").trim().ifBlank {
                                when {
                                    amenity == "police" -> "Local Police Outpost"
                                    amenity == "hospital" -> "24/7 Medical Center"
                                    amenity == "school" || amenity == "college" -> "Family Campus Zone"
                                    leisure == "park" || leisure == "playground" -> "Family Park & Promenade"
                                    railway.isNotBlank() -> "Well-Lit Transit Hub"
                                    else -> "Family Neighborhood Hub"
                                }
                            }
                            val (category, weight) = when {
                                amenity == "police" -> "24/7 Police Safe Haven" to 22
                                amenity == "hospital" || amenity == "clinic" -> "24/7 Medical & Family Hub" to 18
                                leisure == "park" || leisure == "playground" -> "Family Residential Zone" to 15
                                amenity == "school" || amenity == "college" -> "Family & Student Corridor" to 14
                                amenity == "marketplace" || amenity == "community_centre" -> "Busy Family Market" to 14
                                railway.isNotBlank() -> "Monitored Transit Hub" to 12
                                else -> "Neighborhood Safe Haven" to 10
                            }
                            val candidate = FamilyPoiNode(
                                id = "osm_${el.optLong("id", i.toLong())}",
                                name = name,
                                category = category,
                                lat = lat,
                                lng = lng,
                                safetyWeight = weight
                            )
                            val duplicate = combined.any { existing ->
                                haversineMeters(GeoPointModel(existing.lat, existing.lng), GeoPointModel(lat, lng)) < 80.0
                            }
                            if (!duplicate) combined.add(candidate)
                        }
                    }
                }
            }
        } catch (e: Exception) {
            Log.w(TAG, "Overpass POI fetch skipped (using Google Places / Firestore SafeAreas): ${e.message}")
        }

        combined
    }

    private fun speedMetersPerSecond(mode: RouteTravelMode): Double = when (mode) {
        RouteTravelMode.WALKING -> 1.35 // ~4.8 km/h
        RouteTravelMode.TWO_WHEELER -> 7.6 // ~27 km/h urban
        RouteTravelMode.DRIVING -> 6.8 // ~24.5 km/h urban
        RouteTravelMode.TRANSIT -> 6.0 // ~21.5 km/h avg including stops
    }

    private fun calibrateDurationForMode(distanceMeters: Double, osrmSeconds: Double, mode: RouteTravelMode): Double {
        return when (mode) {
            RouteTravelMode.WALKING -> (distanceMeters / 1.35).coerceAtLeast(60.0)
            RouteTravelMode.TWO_WHEELER -> (osrmSeconds * 0.86).coerceAtLeast(distanceMeters / 9.5).coerceAtLeast(120.0)
            RouteTravelMode.DRIVING -> osrmSeconds.coerceAtLeast(120.0)
            RouteTravelMode.TRANSIT -> (distanceMeters / 5.8 + 300.0).coerceAtLeast(360.0)
        }
    }

    private fun formatDistance(meters: Double): String {
        return if (meters >= 1000.0) {
            "${String.format(Locale.US, "%.1f", meters / 1000.0)} km"
        } else {
            "${meters.roundToInt().coerceAtLeast(20)} m"
        }
    }

    private fun formatDuration(seconds: Double): String {
        val mins = (seconds / 60.0).roundToInt().coerceAtLeast(1)
        return "$mins min"
    }

    private fun buildCurvedCorridor(
        origin: GeoPointModel,
        destination: GeoPointModel,
        offsetMeters: Double,
        steps: Int
    ): List<GeoPointModel> {
        return List(steps + 1) { i ->
            val t = i.toDouble() / steps.toDouble()
            val arc = sin(t * PI) * offsetMeters
            computePerpendicularOffsetPoint(origin, destination, fraction = t, offsetMeters = arc)
        }
    }

    companion object {
        private const val TAG = "OpenRouteSafetyService"
        private const val USER_AGENT = "SafeHerTravelAndroid/1.0 (WomenSafetyRouting)"

        fun downsampleRoute(points: List<GeoPointModel>, maxPoints: Int): List<GeoPointModel> {
            if (points.size <= maxPoints) return points
            val step = (points.size - 1).toDouble() / (maxPoints - 1).toDouble()
            return List(maxPoints) { idx ->
                val targetIdx = (idx * step).toInt().coerceIn(0, points.lastIndex)
                points[targetIdx]
            }
        }

        fun computePerpendicularOffsetPoint(
            origin: GeoPointModel,
            destination: GeoPointModel,
            fraction: Double,
            offsetMeters: Double
        ): GeoPointModel {
            val baseLat = origin.lat + (destination.lat - origin.lat) * fraction
            val baseLng = origin.lng + (destination.lng - origin.lng) * fraction
            val dLat = destination.lat - origin.lat
            val dLng = destination.lng - origin.lng
            val len = sqrt(dLat * dLat + dLng * dLng).coerceAtLeast(1e-6)
            val perpLat = -dLng / len
            val perpLng = dLat / len
            val metersPerDegLat = 111_320.0
            val metersPerDegLng = (111_320.0 * cos(Math.toRadians(baseLat))).coerceAtLeast(10_000.0)
            return GeoPointModel(
                lat = baseLat + (perpLat * offsetMeters) / metersPerDegLat,
                lng = baseLng + (perpLng * offsetMeters) / metersPerDegLng
            )
        }

        fun haversineMeters(a: GeoPointModel, b: GeoPointModel): Double {
            val r = 6_371_000.0
            val dLat = Math.toRadians(b.lat - a.lat)
            val dLng = Math.toRadians(b.lng - a.lng)
            val sinLat = sin(dLat / 2)
            val sinLng = sin(dLng / 2)
            val h = sinLat * sinLat +
                cos(Math.toRadians(a.lat)) * cos(Math.toRadians(b.lat)) * sinLng * sinLng
            return 2 * r * atan2(sqrt(h), sqrt(1 - h))
        }

        fun defaultHubsForCity(city: String): List<GeocodedPlace> = when (city.lowercase()) {
            "bengaluru" -> listOf(
                GeocodedPlace("Indiranagar 100 Feet Road, Bengaluru, Karnataka", "Indiranagar, Bengaluru", 12.9784, 77.6408),
                GeocodedPlace("Koramangala 4th Block, Bengaluru, Karnataka", "Koramangala, Bengaluru", 12.9352, 77.6245),
                GeocodedPlace("Jayanagar 4th Block, Bengaluru, Karnataka", "Jayanagar, Bengaluru", 12.9279, 77.5838),
                GeocodedPlace("MG Road Metro Station, Bengaluru, Karnataka", "MG Road Metro, Bengaluru", 12.9756, 77.6066)
            )
            "mumbai" -> listOf(
                GeocodedPlace("Bandra West Pali Hill, Mumbai, Maharashtra", "Bandra West, Mumbai", 19.0596, 72.8295),
                GeocodedPlace("Powai Hiranandani Gardens, Mumbai, Maharashtra", "Powai, Mumbai", 19.1197, 72.9051),
                GeocodedPlace("Juhu Tara Road, Mumbai, Maharashtra", "Juhu, Mumbai", 19.0988, 72.8264),
                GeocodedPlace("Dadar Shivaji Park, Mumbai, Maharashtra", "Shivaji Park, Mumbai", 19.0283, 72.8384)
            )
            "delhi ncr" -> listOf(
                GeocodedPlace("Hauz Khas Enclave, New Delhi", "Hauz Khas, Delhi", 28.5494, 77.2001),
                GeocodedPlace("Connaught Place Rajiv Chowk, New Delhi", "Connaught Place, Delhi", 28.6315, 77.2167),
                GeocodedPlace("Saket Select Citywalk, New Delhi", "Saket, Delhi", 28.5285, 77.2190),
                GeocodedPlace("Vasant Kunj Sector B, New Delhi", "Vasant Kunj, Delhi", 28.5293, 77.1530)
            )
            "goa" -> listOf(
                GeocodedPlace("Panjim Fontainhas Latin Quarter, Goa", "Panjim, Goa", 15.4989, 73.8278),
                GeocodedPlace("Miramar Beach Promenade, Goa", "Miramar, Goa", 15.4820, 73.8075),
                GeocodedPlace("Porvorim Residential Colony, Goa", "Porvorim, Goa", 15.5343, 73.8235)
            )
            "kochi" -> listOf(
                GeocodedPlace("Fort Kochi Princess Street, Kerala", "Fort Kochi, Kochi", 9.9658, 76.2421),
                GeocodedPlace("Panampilly Nagar Family Avenue, Kochi", "Panampilly Nagar, Kochi", 9.9616, 76.2981),
                GeocodedPlace("Edappally Lulu Mall Metro, Kochi", "Edappally, Kochi", 10.0261, 76.3083)
            )
            "udaipur" -> listOf(
                GeocodedPlace("Fateh Sagar Promenade, Udaipur, Rajasthan", "Fateh Sagar, Udaipur", 24.6005, 73.6780),
                GeocodedPlace("Saheliyon Ki Bari Colony, Udaipur, Rajasthan", "Saheliyon Ki Bari, Udaipur", 24.6029, 73.6852),
                GeocodedPlace("Hiran Magri Sector 4, Udaipur, Rajasthan", "Hiran Magri, Udaipur", 24.5608, 73.7192)
            )
            "pune" -> listOf(
                GeocodedPlace("Koregaon Park Lane 5, Pune, Maharashtra", "Koregaon Park, Pune", 18.5362, 73.8940),
                GeocodedPlace("Kothrud Karve Statue, Pune, Maharashtra", "Kothrud, Pune", 18.5074, 73.8077),
                GeocodedPlace("Aundh ITI Road, Pune, Maharashtra", "Aundh, Pune", 18.5580, 73.8075)
            )
            else -> listOf(
                GeocodedPlace("C-Scheme Ashok Marg, Jaipur, Rajasthan", "C-Scheme, Jaipur", 26.9124, 75.7873),
                GeocodedPlace("Malviya Nagar GT Central, Jaipur, Rajasthan", "Malviya Nagar, Jaipur", 26.8549, 75.8065),
                GeocodedPlace("Vaishali Nagar Amrapali Circle, Jaipur, Rajasthan", "Vaishali Nagar, Jaipur", 26.9114, 75.7418),
                GeocodedPlace("Bapu Nagar University Marg, Jaipur, Rajasthan", "Bapu Nagar, Jaipur", 26.8828, 75.8054)
            )
        }
    }
}
