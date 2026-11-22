package com.example.data.remote

import android.util.Log
import com.example.BuildConfig
import com.example.data.model.FamilyPoiNode
import com.example.data.model.GeoPointModel
import com.example.data.model.GeocodedPlace
import com.example.data.model.RouteNavigationStep
import com.example.data.model.RouteTravelMode
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request
import org.json.JSONObject
import java.net.URLEncoder
import java.util.Locale

data class GoogleDirectionsResult(
    val routes: List<RawRoadRoute>,
    val status: String,
    val errorMessage: String? = null
)

/**
 * Google Maps Platform REST integration powered by BuildConfig.MAPS_API_KEY
 * (configured via .env file or build properties). Supports:
 * - Directions API (Walking, Driving, Two-Wheeler, Public Transit + alternatives + live traffic ETA + turn-by-turn steps)
 * - Places Text Search & Geocoding API (address search + tap-to-pin reverse geocoding)
 * - Places Nearby Search for verified safe havens (police, hospitals, transit hubs, family plazas & parks)
 * Gracefully reports status so OpenRouteSafetyService can fall back to OSRM/OSM per API without breaking UX.
 */
class GoogleMapsRestService(
    private val client: OkHttpClient
) {

    fun activeApiKeyOrNull(): String? {
        val key = BuildConfig.MAPS_API_KEY.trim()
        return key.takeIf { it.isNotEmpty() && it != "YOUR_GOOGLE_MAPS_API_KEY" && !it.startsWith("YOUR_") }
    }

    suspend fun fetchDirections(
        origin: GeoPointModel,
        destination: GeoPointModel,
        mode: RouteTravelMode
    ): GoogleDirectionsResult = withContext(Dispatchers.IO) {
        val apiKey = activeApiKeyOrNull() ?: return@withContext GoogleDirectionsResult(
            routes = emptyList(),
            status = "NO_KEY"
        )

        val collected = mutableListOf<RawRoadRoute>()
        var lastStatus = "UNKNOWN"
        var lastError: String? = null

        try {
            val primary = requestDirectionsBatch(
                apiKey = apiKey,
                origin = origin,
                destination = destination,
                viaWaypoint = null,
                mode = mode,
                avoidHighways = false,
                idPrefix = "gmaps_${mode.name.lowercase()}"
            )
            lastStatus = primary.status
            lastError = primary.errorMessage
            collected.addAll(primary.routes)

            // For Two-Wheeler, also probe a highway-avoiding urban arterial alternative if needed
            if (mode == RouteTravelMode.TWO_WHEELER && collected.size < 2 && primary.status == "OK") {
                val urbanAlt = requestDirectionsBatch(
                    apiKey = apiKey,
                    origin = origin,
                    destination = destination,
                    viaWaypoint = null,
                    mode = mode,
                    avoidHighways = true,
                    idPrefix = "gmaps_2w_urban"
                )
                urbanAlt.routes.firstOrNull()?.let { alt ->
                    if (isDistinctRoute(alt, collected)) collected.add(alt)
                }
            }

            // If Google returned only 1 route for non-transit, request a safe perpendicular via-waypoint
            // so travelers always have distinct alternatives to compare Safest vs Shortest vs Fastest.
            if (collected.size == 1 && mode != RouteTravelMode.TRANSIT && primary.status == "OK") {
                val offsetMeters = if (mode == RouteTravelMode.WALKING) 320.0 else 680.0
                val via = OpenRouteSafetyService.computePerpendicularOffsetPoint(
                    origin = origin,
                    destination = destination,
                    fraction = 0.5,
                    offsetMeters = offsetMeters
                )
                val viaAlt = requestDirectionsBatch(
                    apiKey = apiKey,
                    origin = origin,
                    destination = destination,
                    viaWaypoint = via,
                    mode = mode,
                    avoidHighways = false,
                    idPrefix = "gmaps_${mode.name.lowercase()}_alt"
                )
                viaAlt.routes.firstOrNull()?.let { alt ->
                    if (isDistinctRoute(alt, collected)) collected.add(alt)
                }
            }
        } catch (e: Exception) {
            Log.w(TAG, "Google Directions request error: ${sanitizeErrorMessage(e)}")
            lastStatus = "NETWORK_ERROR"
            lastError = sanitizeErrorMessage(e)
        }

        GoogleDirectionsResult(
            routes = collected.take(3),
            status = lastStatus,
            errorMessage = lastError
        )
    }

    private fun requestDirectionsBatch(
        apiKey: String,
        origin: GeoPointModel,
        destination: GeoPointModel,
        viaWaypoint: GeoPointModel?,
        mode: RouteTravelMode,
        avoidHighways: Boolean,
        idPrefix: String
    ): GoogleDirectionsResult {
        if (!isValidCoord(origin) || !isValidCoord(destination)) {
            return GoogleDirectionsResult(emptyList(), "INVALID_COORDS", "Invalid coordinates")
        }
        val urlBuilder = StringBuilder("https://maps.googleapis.com/maps/api/directions/json?")
            .append("origin=${origin.lat},${origin.lng}")
            .append("&destination=${destination.lat},${destination.lng}")
            .append("&mode=${mode.googleDirectionsMode}")
            .append("&alternatives=true")
            .append("&departure_time=now")
            .append("&region=in")
            .append("&key=$apiKey")

        if (viaWaypoint != null) {
            urlBuilder.append("&waypoints=via:${viaWaypoint.lat},${viaWaypoint.lng}")
        }
        if (avoidHighways) {
            urlBuilder.append("&avoid=highways")
        }

        val req = Request.Builder().url(urlBuilder.toString()).build()
        client.newCall(req).execute().use { resp ->
            if (!resp.isSuccessful) {
                return GoogleDirectionsResult(emptyList(), "HTTP_${resp.code}", "HTTP ${resp.code}")
            }
            val root = JSONObject(resp.body?.string().orEmpty())
            val status = root.optString("status", "UNKNOWN")
            val errMsg = root.optString("error_message")
                .takeIf { it.isNotBlank() }
                ?.let { sanitizeErrorString(it) }
            if (status != "OK") {
                return GoogleDirectionsResult(emptyList(), status, errMsg)
            }

            val routesJson = root.optJSONArray("routes") ?: return GoogleDirectionsResult(emptyList(), "ZERO_RESULTS")
            val parsed = mutableListOf<RawRoadRoute>()

            for (i in 0 until routesJson.length().coerceAtMost(3)) {
                val r = routesJson.optJSONObject(i) ?: continue
                val summary = r.optString("summary").trim()
                val legs = r.optJSONArray("legs") ?: continue
                val leg = legs.optJSONObject(0) ?: continue

                val distMeters = leg.optJSONObject("distance")?.optDouble("value", 0.0) ?: 0.0
                val trafficDur = leg.optJSONObject("duration_in_traffic")?.optDouble("value", Double.NaN) ?: Double.NaN
                val normalDur = leg.optJSONObject("duration")?.optDouble("value", 0.0) ?: 0.0
                val hasTraffic = !trafficDur.isNaN() && trafficDur > 0.0
                var durSeconds = if (hasTraffic) trafficDur else normalDur

                // Calibrate Two-Wheeler ETA slightly faster in congested urban Indian traffic
                if (mode == RouteTravelMode.TWO_WHEELER && durSeconds > 0.0) {
                    durSeconds = (durSeconds * 0.84).coerceAtLeast(180.0)
                }

                // Parse rich turn-by-turn steps (including Public Transit lines & stop names)
                val stepsJson = leg.optJSONArray("steps")
                val steps = mutableListOf<RouteNavigationStep>()
                val detailedPoints = mutableListOf<GeoPointModel>()

                if (stepsJson != null) {
                    for (sIdx in 0 until stepsJson.length()) {
                        val st = stepsJson.optJSONObject(sIdx) ?: continue
                        val htmlInstr = st.optString("html_instructions", "Continue on route")
                        val cleanInstr = stripHtmlTags(htmlInstr)
                        val stepMode = st.optString("travel_mode", "").uppercase(Locale.US)
                        val maneuver = st.optString("maneuver").ifBlank {
                            if (stepMode == "TRANSIT") "transit" else "straight"
                        }
                        val stepDistText = st.optJSONObject("distance")?.optString("text", "").orEmpty()
                        val stepDurText = st.optJSONObject("duration")?.optString("text", "").orEmpty()
                        val startLocObj = st.optJSONObject("start_location")
                        val startLoc = if (startLocObj != null) {
                            GeoPointModel(startLocObj.optDouble("lat", origin.lat), startLocObj.optDouble("lng", origin.lng))
                        } else {
                            origin
                        }

                        val transitDetails = st.optJSONObject("transit_details")
                        val lineObj = transitDetails?.optJSONObject("line")
                        val lineName = lineObj?.optString("short_name")?.ifBlank {
                            lineObj.optString("name")
                        }?.takeIf { it.isNotBlank() }
                        val vehicleName = lineObj?.optJSONObject("vehicle")?.optString("name")?.takeIf { it.isNotBlank() }
                        val depStop = transitDetails?.optJSONObject("departure_stop")?.optString("name")?.takeIf { it.isNotBlank() }
                        val arrStop = transitDetails?.optJSONObject("arrival_stop")?.optString("name")?.takeIf { it.isNotBlank() }
                        val numStops = transitDetails?.optInt("num_stops", 0) ?: 0

                        steps.add(
                            RouteNavigationStep(
                                index = sIdx + 1,
                                instruction = cleanInstr,
                                maneuver = maneuver,
                                distanceText = stepDistText,
                                durationText = stepDurText,
                                startLocation = startLoc,
                                transitLineName = lineName,
                                transitVehicle = vehicleName,
                                transitStopsCount = numStops,
                                departureStop = depStop,
                                arrivalStop = arrStop
                            )
                        )

                        val stepPoly = st.optJSONObject("polyline")?.optString("points").orEmpty()
                        if (stepPoly.isNotBlank()) {
                            val decoded = decodeGooglePolyline(stepPoly)
                            if (detailedPoints.isEmpty()) detailedPoints.addAll(decoded)
                            else detailedPoints.addAll(decoded.drop(1))
                        }
                    }
                }

                val overviewPoly = r.optJSONObject("overview_polyline")?.optString("points").orEmpty()
                val rawPts = if (detailedPoints.size >= 4) {
                    detailedPoints
                } else {
                    decodeGooglePolyline(overviewPoly)
                }

                if (rawPts.size >= 2) {
                    parsed.add(
                        RawRoadRoute(
                            id = "${idPrefix}_${i + 1}",
                            points = OpenRouteSafetyService.downsampleRoute(rawPts, maxPoints = 110),
                            distanceMeters = distMeters.coerceAtLeast(150.0),
                            durationSeconds = durSeconds.coerceAtLeast(120.0),
                            isRealRoadGeometry = true,
                            summaryRoad = summary,
                            hasLiveTrafficEta = hasTraffic,
                            steps = steps,
                            routingSource = if (hasTraffic) "Google Directions + Traffic" else "Google Directions Live"
                        )
                    )
                }
            }

            return GoogleDirectionsResult(parsed, "OK")
        }
    }

    suspend fun searchPlaces(query: String, cityBias: String): List<GeocodedPlace> = withContext(Dispatchers.IO) {
        val apiKey = activeApiKeyOrNull() ?: return@withContext emptyList()
        val trimmed = query.trim()
        if (trimmed.length < 2) return@withContext emptyList()

        val fullQuery = if (trimmed.contains(cityBias, ignoreCase = true) || trimmed.contains("India", ignoreCase = true)) {
            trimmed
        } else {
            "$trimmed, $cityBias, India"
        }
        val encoded = URLEncoder.encode(fullQuery, "UTF-8")

        // 1. Try Google Places Text Search first (best for landmarks, malls, hospitals, colonies)
        try {
            val placesUrl = "https://maps.googleapis.com/maps/api/place/textsearch/json?query=$encoded&region=in&key=$apiKey"
            client.newCall(Request.Builder().url(placesUrl).build()).execute().use { resp ->
                if (resp.isSuccessful) {
                    val root = JSONObject(resp.body?.string().orEmpty())
                    if (root.optString("status") == "OK") {
                        val arr = root.optJSONArray("results")
                        if (arr != null && arr.length() > 0) {
                            return@withContext buildList {
                                for (i in 0 until arr.length().coerceAtMost(6)) {
                                    val obj = arr.optJSONObject(i) ?: continue
                                    val loc = obj.optJSONObject("geometry")?.optJSONObject("location") ?: continue
                                    val lat = loc.optDouble("lat", Double.NaN)
                                    val lng = loc.optDouble("lng", Double.NaN)
                                    if (lat.isNaN() || lng.isNaN()) continue
                                    val name = obj.optString("name", trimmed)
                                    val formatted = obj.optString("formatted_address", name)
                                    add(GeocodedPlace(displayName = formatted, shortLabel = name, lat = lat, lng = lng))
                                }
                            }
                        }
                    }
                }
            }
        } catch (e: Exception) {
            Log.w(TAG, "Google Places text search skipped: ${sanitizeErrorMessage(e)}")
        }

        // 2. Try Google Geocoding API
        try {
            val geoUrl = "https://maps.googleapis.com/maps/api/geocode/json?address=$encoded&region=in&key=$apiKey"
            client.newCall(Request.Builder().url(geoUrl).build()).execute().use { resp ->
                if (resp.isSuccessful) {
                    val root = JSONObject(resp.body?.string().orEmpty())
                    if (root.optString("status") == "OK") {
                        val arr = root.optJSONArray("results")
                        if (arr != null && arr.length() > 0) {
                            return@withContext buildList {
                                for (i in 0 until arr.length().coerceAtMost(6)) {
                                    val obj = arr.optJSONObject(i) ?: continue
                                    val loc = obj.optJSONObject("geometry")?.optJSONObject("location") ?: continue
                                    val lat = loc.optDouble("lat", Double.NaN)
                                    val lng = loc.optDouble("lng", Double.NaN)
                                    if (lat.isNaN() || lng.isNaN()) continue
                                    val formatted = obj.optString("formatted_address", trimmed)
                                    val short = formatted.split(",").take(2).joinToString(", ").trim().ifBlank { trimmed }
                                    add(GeocodedPlace(displayName = formatted, shortLabel = short, lat = lat, lng = lng))
                                }
                            }
                        }
                    }
                }
            }
        } catch (e: Exception) {
            Log.w(TAG, "Google Geocoding skipped: ${sanitizeErrorMessage(e)}")
        }

        emptyList()
    }

    suspend fun reverseGeocode(coord: GeoPointModel): String? = withContext(Dispatchers.IO) {
        val apiKey = activeApiKeyOrNull() ?: return@withContext null
        if (!isValidCoord(coord)) return@withContext null
        try {
            val url = "https://maps.googleapis.com/maps/api/geocode/json?latlng=${coord.lat},${coord.lng}&key=$apiKey"
            client.newCall(Request.Builder().url(url).build()).execute().use { resp ->
                if (!resp.isSuccessful) return@withContext null
                val root = JSONObject(resp.body?.string().orEmpty())
                if (root.optString("status") != "OK") return@withContext null
                val first = root.optJSONArray("results")?.optJSONObject(0) ?: return@withContext null
                val formatted = first.optString("formatted_address").trim()
                if (formatted.isBlank()) return@withContext null
                formatted.split(",").take(2).joinToString(", ").trim().ifBlank { formatted }
            }
        } catch (e: Exception) {
            Log.w(TAG, "Google reverse geocode skipped: ${sanitizeErrorMessage(e)}")
            null
        }
    }

    /**
     * Queries Google Places Nearby Search for real verified police stations, 24/7 hospitals,
     * transit hubs, family parks, and busy shopping hubs near the corridor midpoint.
     */
    suspend fun fetchNearbySafeHavens(
        origin: GeoPointModel,
        destination: GeoPointModel
    ): List<FamilyPoiNode> = withContext(Dispatchers.IO) {
        val apiKey = activeApiKeyOrNull() ?: return@withContext emptyList()
        if (!isValidCoord(origin) || !isValidCoord(destination)) return@withContext emptyList()
        val midLat = (origin.lat + destination.lat) / 2.0
        val midLng = (origin.lng + destination.lng) / 2.0
        val corridorDist = OpenRouteSafetyService.haversineMeters(origin, destination)
        val radius = (corridorDist * 0.65).toInt().coerceIn(1500, 4500)

        val keyword = URLEncoder.encode("police OR hospital OR metro OR park OR mall", "UTF-8")
        val url = "https://maps.googleapis.com/maps/api/place/nearbysearch/json?" +
            "location=$midLat,$midLng&radius=$radius&keyword=$keyword&key=$apiKey"

        try {
            client.newCall(Request.Builder().url(url).build()).execute().use { resp ->
                if (!resp.isSuccessful) return@withContext emptyList()
                val root = JSONObject(resp.body?.string().orEmpty())
                if (root.optString("status") != "OK") return@withContext emptyList()
                val arr = root.optJSONArray("results") ?: return@withContext emptyList()
                buildList {
                    for (i in 0 until arr.length().coerceAtMost(20)) {
                        val obj = arr.optJSONObject(i) ?: continue
                        val loc = obj.optJSONObject("geometry")?.optJSONObject("location") ?: continue
                        val lat = loc.optDouble("lat", Double.NaN)
                        val lng = loc.optDouble("lng", Double.NaN)
                        if (lat.isNaN() || lng.isNaN()) continue
                        val name = obj.optString("name").trim().ifBlank { continue }
                        val typesJson = obj.optJSONArray("types")
                        val types = buildList {
                            if (typesJson != null) {
                                for (t in 0 until typesJson.length()) add(typesJson.optString(t))
                            }
                        }
                        val (category, weight) = when {
                            "police" in types -> "Google Verified Police Haven" to 24
                            "hospital" in types || "doctor" in types -> "24/7 Medical & Family Hub" to 20
                            "transit_station" in types || "subway_station" in types || "train_station" in types -> "Monitored Transit Hub" to 16
                            "park" in types -> "Family Park & Promenade" to 16
                            "shopping_mall" in types || "department_store" in types -> "Busy Family Market Hub" to 15
                            else -> "Verified Public Safe Haven" to 13
                        }
                        add(
                            FamilyPoiNode(
                                id = "gplace_${obj.optString("place_id", i.toString())}",
                                name = name,
                                category = category,
                                lat = lat,
                                lng = lng,
                                safetyWeight = weight
                            )
                        )
                    }
                }
            }
        } catch (e: Exception) {
            Log.w(TAG, "Google Nearby Safe Havens skipped: ${sanitizeErrorMessage(e)}")
            emptyList()
        }
    }

    private fun isDistinctRoute(candidate: RawRoadRoute, existing: List<RawRoadRoute>): Boolean {
        if (existing.isEmpty()) return true
        val candMid = candidate.points[candidate.points.size / 2]
        return existing.none { prev ->
            val prevMid = prev.points[prev.points.size / 2]
            val midDiff = OpenRouteSafetyService.haversineMeters(candMid, prevMid)
            val distDiff = kotlin.math.abs(prev.distanceMeters - candidate.distanceMeters)
            midDiff < 120.0 && distDiff < 120.0
        }
    }

    companion object {
        private const val TAG = "GoogleMapsRestService"
        private val KEY_PARAM_REGEX = Regex("([?&]key=)[^&\\s]+", RegexOption.IGNORE_CASE)
        private val GOOGLE_API_KEY_REGEX = Regex("AIza[0-9A-Za-z_-]{20,}")

        internal fun isValidCoord(point: GeoPointModel): Boolean =
            point.lat.isFinite() && point.lng.isFinite() &&
                point.lat in -90.0..90.0 && point.lng in -180.0..180.0

        internal fun sanitizeErrorString(raw: String): String {
            val paramRedacted = KEY_PARAM_REGEX.replace(raw, "$1REDACTED")
            return GOOGLE_API_KEY_REGEX.replace(paramRedacted, "REDACTED_API_KEY")
        }

        internal fun sanitizeErrorMessage(error: Throwable): String {
            val raw = error.message.orEmpty()
            if (raw.isBlank()) return error.javaClass.simpleName
            return sanitizeErrorString(raw)
        }

        /**
         * Standard Google Encoded Polyline Algorithm decoder.
         */
        fun decodeGooglePolyline(encoded: String): List<GeoPointModel> {
            if (encoded.isBlank()) return emptyList()
            val poly = mutableListOf<GeoPointModel>()
            var index = 0
            val len = encoded.length
            var lat = 0
            var lng = 0

            while (index < len) {
                var b: Int
                var shift = 0
                var result = 0
                do {
                    if (index >= len) break
                    b = encoded[index++].code - 63
                    result = result or ((b and 0x1f) shl shift)
                    shift += 5
                } while (b >= 0x20)
                val dLat = if ((result and 1) != 0) (result shr 1).inv() else (result shr 1)
                lat += dLat

                shift = 0
                result = 0
                do {
                    if (index >= len) break
                    b = encoded[index++].code - 63
                    result = result or ((b and 0x1f) shl shift)
                    shift += 5
                } while (b >= 0x20)
                val dLng = if ((result and 1) != 0) (result shr 1).inv() else (result shr 1)
                lng += dLng

                poly.add(GeoPointModel(lat = lat / 1E5, lng = lng / 1E5))
            }
            return poly
        }

        fun stripHtmlTags(raw: String): String {
            return raw
                .replace(Regex("<div[^>]*>"), " — ")
                .replace(Regex("<[^>]+>"), " ")
                .replace("&nbsp;", " ")
                .replace("&amp;", "&")
                .replace("&quot;", "\"")
                .replace("&#39;", "'")
                .replace(Regex("\\s+"), " ")
                .trim()
        }
    }
}
