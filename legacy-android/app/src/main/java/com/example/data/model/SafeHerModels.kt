package com.example.data.model

import androidx.annotation.Keep
import com.google.firebase.Timestamp
import com.google.firebase.firestore.DocumentId
import com.google.firebase.firestore.IgnoreExtraProperties
import com.google.firebase.firestore.ServerTimestamp

@Keep
@IgnoreExtraProperties
data class UserProfile(
    @DocumentId val id: String = "",
    val userId: String = "",
    val displayName: String = "",
    val city: String = "Jaipur",
    val phoneHash: String = "",
    val emergencyContactName: String = "",
    val emergencyContactEnc: String = "",
    val consentVersion: String = "",
    val companionActive: Boolean = false,
    val verificationStatus: String = "unverified",
    val accountDeletionScheduledAt: Timestamp? = null,
    val supabaseSynced: Boolean = false,
    val homeAddress: String = "",
    val homeLat: Double? = null,
    val homeLng: Double? = null,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class ConsentRecord(
    @DocumentId val id: String = "",
    val userId: String = "",
    val purposeCode: String = "trip_planning",
    val legalBasis: String = "consent",
    val noticeVersion: String = "v1",
    @ServerTimestamp val grantedAt: Timestamp? = null,
    val withdrawnAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class SafetyArea(
    @DocumentId val id: String = "",
    val city: String = "",
    val areaName: String = "",
    val geohash: String = "",
    val latitude: Double = 26.9124,
    val longitude: Double = 75.7873,
    val safetyScore: Long = 80L,
    val incidentCount30d: Long = 0L,
    val safeHavens: List<String> = emptyList(),
    val publicCatalog: Boolean = true,
    @ServerTimestamp val lastUpdated: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class SafetyReport(
    @DocumentId val id: String = "",
    val userId: String = "",
    val areaId: String = "",
    val areaName: String = "",
    val city: String = "",
    val reportType: String = "poor_lighting",
    val severity: Long = 3L,
    val descriptionEnc: String = "",
    val aiClassification: String? = null,
    val latitude: Double = 0.0,
    val longitude: Double = 0.0,
    val verified: Boolean = false,
    val anonymized: Boolean = true,
    val publicFeed: Boolean = true,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class Trip(
    @DocumentId val id: String = "",
    val userId: String = "",
    val title: String = "",
    val city: String = "Jaipur",
    val startDate: String = "",
    val endDate: String = "",
    val status: String = "planned",
    val checkinIntervalHours: Long = 4L,
    val emergencyContactName: String = "",
    val emergencyContactEnc: String = "",
    val lastCheckInAt: Timestamp? = null,
    val shareToken: String = "",
    val escalationLog: List<String> = emptyList(),
    val aiAuditSummary: String? = null,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class SharedTrip(
    @DocumentId val id: String = "",
    val userId: String = "",
    val tripId: String = "",
    val travelerName: String = "",
    val title: String = "",
    val city: String = "",
    val startDate: String = "",
    val endDate: String = "",
    val status: String = "planned",
    val lastCheckInAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

enum class CompanionVerificationBadge(val label: String) {
    ID_VERIFIED("ID Verified"),
    BACKGROUND_CHECKED("Background Checked"),
    VOUCHED_SISTER("Vouched Sister"),
    PHONE_VERIFIED("Phone Verified")
}

@Keep
@IgnoreExtraProperties
data class CompanionProfile(
    @DocumentId val id: String = "",
    val userId: String = "",
    val displayName: String = "",
    val city: String = "",
    val bio: String = "",
    val languages: List<String> = emptyList(),
    val specialties: List<String> = emptyList(),
    val verificationStatus: String = "verified",
    val hourlyRateInr: Long = 600L,
    val avgRating: Double = 4.8,
    val vouchCount: Long = 10L,
    val idVerified: Boolean? = null,
    val backgroundChecked: Boolean? = null,
    val phoneVerified: Boolean? = null,
    val publicCatalog: Boolean = true,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
) {
    fun resolveVerificationBadges(): List<CompanionVerificationBadge> {
        val isVerifiedProfile = verificationStatus == "verified"
        return buildList {
            if (idVerified ?: isVerifiedProfile) add(CompanionVerificationBadge.ID_VERIFIED)
            if (backgroundChecked ?: isVerifiedProfile) add(CompanionVerificationBadge.BACKGROUND_CHECKED)
            if (vouchCount >= 10L) add(CompanionVerificationBadge.VOUCHED_SISTER)
            if (phoneVerified ?: isVerifiedProfile) add(CompanionVerificationBadge.PHONE_VERIFIED)
        }
    }
}

@Keep
@IgnoreExtraProperties
data class CompanionConnection(
    @DocumentId val id: String = "",
    val requesterUid: String = "",
    val requesterName: String = "",
    val companionId: String = "",
    val companionUserId: String = "",
    val companionName: String = "",
    val companionCity: String = "",
    val participantUids: List<String> = emptyList(),
    val note: String = "",
    val status: String = "pending",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class Booking(
    @DocumentId val id: String = "",
    val tripId: String = "",
    val tripTitle: String = "",
    val companionId: String = "",
    val companionName: String = "",
    val userId: String = "",
    val bookingDate: String = "",
    val durationHours: Long = 3L,
    val notes: String = "",
    val amountInr: Long = 0L,
    val platformFeeInr: Long = 199L,
    val razorpayOrderId: String = "",
    val paymentLinkUrl: String = "",
    val status: String = "pending",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class SosEvent(
    @DocumentId val id: String = "",
    val userId: String = "",
    val userName: String = "",
    val tripId: String? = null,
    val latitude: Double = 0.0,
    val longitude: Double = 0.0,
    val locationLabel: String = "",
    val voiceNoteTranscript: String? = null,
    val status: String = "open",
    val escalationLog: List<String> = emptyList(),
    @ServerTimestamp val triggeredAt: Timestamp? = null,
    val resolvedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class SubscriptionRecord(
    @DocumentId val id: String = "",
    val userId: String = "",
    val plan: String = "free",
    val razorpaySubscriptionId: String = "",
    val status: String = "inactive",
    val monthlyAmountInr: Long = 0L,
    val currentPeriodEnd: String = "",
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class GrievanceTicket(
    @DocumentId val id: String = "",
    val userId: String = "",
    val subject: String = "",
    val details: String = "",
    val status: String = "open",
    @ServerTimestamp val createdAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class CommunityRoom(
    @DocumentId val id: String = "",
    val name: String = "",
    val city: String = "All India",
    val description: String = "",
    val topicTag: String = "city_circle",
    val createdByUid: String = "",
    val createdByName: String = "",
    val memberCount: Long = 1L,
    val publicCommunity: Boolean = true,
    val lastMessagePreview: String = "",
    @ServerTimestamp val lastMessageAt: Timestamp? = null,
    @ServerTimestamp val createdAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class CommunityMessage(
    @DocumentId val id: String = "",
    val roomId: String = "",
    val senderUid: String = "",
    val senderName: String = "",
    val senderCity: String = "Jaipur",
    val senderTrusted: Boolean = true,
    val messageType: String = "text",
    val text: String = "",
    val flaggedCount: Long = 0L,
    val publicCommunity: Boolean = true,
    @ServerTimestamp val createdAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class UserPublicKey(
    @DocumentId val id: String = "",
    val userId: String = "",
    val displayName: String = "",
    val city: String = "Jaipur",
    val publicKeyX509: String = "",
    val keyFingerprint: String = "",
    val publicDirectory: Boolean = true,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class DirectThread(
    @DocumentId val id: String = "",
    val participantUids: List<String> = emptyList(),
    val participantNames: Map<String, String> = emptyMap(),
    val participantCities: Map<String, String> = emptyMap(),
    val participantPublicKeys: Map<String, String> = emptyMap(),
    val lastCiphertext: String = "",
    val lastIv: String = "",
    val lastSenderUid: String = "",
    @ServerTimestamp val lastMessageAt: Timestamp? = null,
    @ServerTimestamp val createdAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class DirectMessage(
    @DocumentId val id: String = "",
    val threadId: String = "",
    val participantUids: List<String> = emptyList(),
    val senderUid: String = "",
    val senderName: String = "",
    val ciphertext: String = "",
    val iv: String = "",
    val keyVersion: Long = 1L,
    @ServerTimestamp val createdAt: Timestamp? = null
)

data class DecryptedDirectMessage(
    val id: String,
    val threadId: String,
    val senderUid: String,
    val senderName: String,
    val plaintext: String,
    val decryptedSuccessfully: Boolean,
    val createdAt: Timestamp?
)

data class DirectThreadSummary(
    val threadId: String,
    val peerUid: String,
    val peerName: String,
    val peerCity: String,
    val peerPublicKeyX509: String,
    val lastDecryptedPreview: String,
    val lastMessageAt: Timestamp?
)

data class ActiveDirectSession(
    val threadId: String,
    val peerUid: String,
    val peerName: String,
    val peerCity: String,
    val ownPublicKeyX509: String,
    val peerPublicKeyX509: String,
    val ownKeyFingerprint: String,
    val peerKeyFingerprint: String,
    val safetyNumber: String
)

// --- SAFE HOME ROUTE MAP & GLOWING FAMILY-SAFE ZONES ---

@Keep
@IgnoreExtraProperties
data class AreaPresence(
    @DocumentId val id: String = "",
    val userId: String = "",
    val city: String = "Jaipur",
    val gridLat: Double = 0.0,
    val gridLng: Double = 0.0,
    val presenceMode: String = "woman_traveler",
    val active: Boolean = true,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

data class GeoPointModel(
    val lat: Double,
    val lng: Double
)

enum class RouteSafetyLevel(val label: String) {
    SAFE("Safe"),
    CAUTION("Caution"),
    UNSAFE("Unsafe")
}

data class ColoredRouteSegment(
    val id: String,
    val points: List<GeoPointModel>,
    val level: RouteSafetyLevel,
    val safetyScore: Int,
    val reason: String,
    val distanceMeters: Double
)

data class SimulatedSectorTelemetry(
    val sectorId: String,
    val estimatedActiveDevices: Int,
    val estimatedFamilySharePercent: Int,
    val estimatedMaleOnlyCrowdPercent: Int,
    val signalNote: String
)

enum class LocalNetworkTransport(val label: String) {
    WIFI("Wi-Fi"),
    CELLULAR("Cellular"),
    ETHERNET("Wired"),
    OFFLINE("Offline")
}

data class LocalNetworkActivitySnapshot(
    val transport: LocalNetworkTransport = LocalNetworkTransport.CELLULAR,
    val isValidatedInternet: Boolean = true,
    val signalBars: Int = 3,
    val downstreamKbps: Int = 18000,
    val sosSignalScore: Int = 78,
    val statusLabel: String = "Cellular • 3/4 bars",
    val detailLabel: String = "Live SOS network ready",
    val sampledAtMs: Long = System.currentTimeMillis()
)

enum class SafeZoneGlowTier(
    val badgeLabel: String,
    val shortLabel: String,
    val minScore: Int
) {
    GENTLE_SAFE("Gentle Safe Glow", "SAFE GLOW", 72),
    STRONG_BEACON("Strong Family Beacon", "STRONG BEACON", 80),
    RADIANT_SANCTUARY("Radiant Verified Sanctuary", "RADIANT SANCTUARY", 90);

    companion object {
        const val GLOW_TRIGGER_THRESHOLD = 72

        fun fromScore(score: Int): SafeZoneGlowTier = when {
            score >= 90 -> RADIANT_SANCTUARY
            score >= 80 -> STRONG_BEACON
            else -> GENTLE_SAFE
        }

        fun intensityFromScore(score: Int): Float =
            ((score - GLOW_TRIGGER_THRESHOLD) / 28f).coerceIn(0f, 1f)
    }
}

data class SafetyScoreBreakdown(
    val familyHotspotPoints: Int = 26,
    val familyHotspotMax: Int = 38,
    val deviceSignalPoints: Int = 11,
    val optInPulsePoints: Int = 6,
    val simulationPoints: Int = 0,
    val localNetworkMax: Int = 32,
    val communityTrustPoints: Int = 16,
    val communityTrustMax: Int = 20,
    val riskAndTimeAdjustment: Int = 0,
    val totalScore: Int = 78,
    val familyHotspotNote: String = "Active family-friendly public venues nearby",
    val networkActivityNote: String = "Reliable live SOS link & local community pulse",
    val communityTrustNote: String = "Verified neighborhood safety baseline",
    val riskNote: String = "No recent hazard spikes reported nearby"
) {
    val localNetworkTotalPoints: Int
        get() = (deviceSignalPoints + optInPulsePoints + simulationPoints).coerceIn(0, localNetworkMax)
}

data class GlowingSafeZone(
    val id: String,
    val name: String,
    val category: String,
    val coordinate: GeoPointModel,
    val safetyScore: Int,
    val familyPoiCount: Int,
    val optInPresenceCount: Int,
    val familyGroupPresenceCount: Int,
    val nearbyHazardReports: Int,
    val highlightReason: String,
    val simulatedSector: SimulatedSectorTelemetry,
    val isDesignatedSafeArea: Boolean = false,
    val glowIntensity: Float = SafeZoneGlowTier.intensityFromScore(safetyScore),
    val glowTier: SafeZoneGlowTier = SafeZoneGlowTier.fromScore(safetyScore),
    val scoreBreakdown: SafetyScoreBreakdown = SafetyScoreBreakdown(totalScore = safetyScore),
    val localNetworkSummary: String = "",
    val distanceFromOriginMeters: Double? = null
)

enum class RouteTravelMode(
    val label: String,
    val googleDirectionsMode: String,
    val osrmProfile: String,
    val externalMapsMode: String
) {
    WALKING("Walk", "walking", "foot", "walking"),
    TWO_WHEELER("2-Wheeler", "driving", "driving", "two-wheeler"),
    DRIVING("Drive", "driving", "driving", "driving"),
    TRANSIT("Transit", "transit", "driving", "transit")
}

enum class RouteStrategy(val label: String, val badge: String) {
    SAFEST("Safest", "SAFEST"),
    SHORTEST("Shortest", "SHORTEST"),
    FASTEST("Fastest", "FASTEST")
}

enum class MapLayerType(val label: String) {
    NORMAL("Standard"),
    SATELLITE("Satellite"),
    TERRAIN("Terrain"),
    HYBRID("Hybrid")
}

enum class MapPinDropMode {
    NONE,
    PICK_ORIGIN,
    PICK_DESTINATION
}

data class RouteNavigationStep(
    val index: Int,
    val instruction: String,
    val maneuver: String = "straight",
    val distanceText: String = "",
    val durationText: String = "",
    val startLocation: GeoPointModel = GeoPointModel(0.0, 0.0),
    val transitLineName: String? = null,
    val transitVehicle: String? = null,
    val transitStopsCount: Int = 0,
    val departureStop: String? = null,
    val arrivalStop: String? = null
)

data class SafeRouteOption(
    val id: String,
    val title: String,
    val subtitle: String,
    val totalDistanceKm: Double,
    val estimatedMinutes: Int,
    val overallSafetyScore: Int,
    val safePercent: Int,
    val cautionPercent: Int,
    val unsafePercent: Int,
    val isRecommendedSafest: Boolean,
    val segments: List<ColoredRouteSegment>,
    val glowingZones: List<GlowingSafeZone>,
    val isRealOsmRoadGeometry: Boolean,
    val travelMode: RouteTravelMode = RouteTravelMode.DRIVING,
    val summaryRoad: String = "",
    val strategies: List<RouteStrategy> = emptyList(),
    val isShortest: Boolean = false,
    val isFastest: Boolean = false,
    val hasLiveTrafficEta: Boolean = false,
    val comparisonNote: String = "",
    val steps: List<RouteNavigationStep> = emptyList(),
    val routingSource: String = "OpenStreetMap"
)

data class GeocodedPlace(
    val displayName: String,
    val shortLabel: String,
    val lat: Double,
    val lng: Double
)

data class FamilyPoiNode(
    val id: String,
    val name: String,
    val category: String,
    val lat: Double,
    val lng: Double,
    val safetyWeight: Int
)

object SafeHerConstants {
    val INDIAN_CITIES = listOf(
        "Jaipur", "Bengaluru", "Mumbai", "Delhi NCR", "Goa", "Kochi", "Udaipur", "Pune"
    )
    val COMMUNITY_TOPICS = listOf(
        "city_circle" to "City Circle",
        "solo_travel" to "Solo Travel",
        "commute_buddy" to "Commute Buddy",
        "safety_tips" to "Safety Tips",
        "night_commute" to "Night Commute",
        "stays_hostels" to "Stays & Hostels",
        "culture_food" to "Culture & Food"
    )
    val REPORT_TYPES = listOf(
        "poor_lighting" to "Poor Street Lighting",
        "unsafe_transit" to "Unsafe Transit / Cab",
        "harassment" to "Harassment / Staring",
        "scam" to "Tourist Scam / Overcharge",
        "safe_spot" to "Verified Safe Haven",
        "other" to "Other Safety Note"
    )
    val DPDP_PURPOSES = listOf(
        "trip_planning" to "Trip planning & live check-in safety alerts",
        "safety_alerts" to "Community neighborhood safety intelligence",
        "companion_matching" to "Verified women companion discovery & bookings"
    )
    const val BOOTSTRAPPED_ADMIN_EMAIL = "ratuldas1245@gmail.com"
}
