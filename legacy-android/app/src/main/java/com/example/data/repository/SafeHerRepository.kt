package com.example.data.repository

import android.content.Context
import android.util.Log
import com.example.R
import com.example.core.CryptoVault
import com.example.core.OperationType
import com.example.core.handleFirestoreError
import com.example.data.model.AreaPresence
import com.example.data.model.Booking
import com.example.data.model.CommunityMessage
import com.example.data.model.CommunityRoom
import com.example.data.model.CompanionConnection
import com.example.data.model.CompanionProfile
import com.example.data.model.ConsentRecord
import com.example.data.model.DirectMessage
import com.example.data.model.DirectThread
import com.example.data.model.GrievanceTicket
import com.example.data.model.SafeHerConstants
import com.example.data.model.SafetyArea
import com.example.data.model.SafetyReport
import com.example.data.model.SharedTrip
import com.example.data.model.SosEvent
import com.example.data.model.SubscriptionRecord
import com.example.data.model.Trip
import com.example.data.model.UserProfile
import com.example.data.model.UserPublicKey
import com.example.data.remote.SupabaseSyncService
import com.google.firebase.Firebase
import com.google.firebase.Timestamp
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.auth
import com.google.firebase.firestore.DocumentSnapshot
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.FirebaseFirestoreException
import com.google.firebase.firestore.snapshots
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.tasks.await
import java.security.SecureRandom
import java.util.UUID

class SafeHerRepository(
    private val db: FirebaseFirestore,
    private val auth: FirebaseAuth = Firebase.auth,
    val supabaseSync: SupabaseSyncService = SupabaseSyncService()
) {
    constructor(context: Context) : this(
        FirebaseFirestore.getInstance(
            context.applicationContext.getString(R.string.firestore_database_id)
        )
    )

    private fun requireUserId(): String =
        auth.currentUser?.uid
            ?: throw IllegalStateException("Sign in with Google before accessing SafeHer data.")

    fun isCurrentUserAdmin(): Boolean {
        val user = auth.currentUser ?: return false
        return user.email.equals(SafeHerConstants.BOOTSTRAPPED_ADMIN_EMAIL, ignoreCase = true) &&
            user.isEmailVerified
    }

    private fun <T> Flow<T>.logFirestoreErrors(
        uid: String,
        op: OperationType,
        path: String
    ): Flow<T> = catch { error ->
        val firestoreErr = generateSequence(error) { it.cause }
            .filterIsInstance<FirebaseFirestoreException>()
            .firstOrNull()
        if (firestoreErr == null && error is CancellationException) throw error
        val errToLog = firestoreErr ?: (error as? Exception)
        if (errToLog != null && auth.currentUser?.uid == uid) {
            handleFirestoreError(errToLog, op, path)
        }
        throw error
    }

    // --- USER PROFILE & DPDP ONBOARDING ---

    fun observeUserProfile(userId: String): Flow<UserProfile?> =
        db.collection("users").document(userId)
            .snapshots()
            .map { snap ->
                if (snap.exists()) snap.toObject(UserProfile::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                else null
            }
            .logFirestoreErrors(userId, OperationType.GET, "users/$userId")

    fun observeConsentRecords(userId: String): Flow<List<ConsentRecord>> =
        db.collection("users").document(userId).collection("consent_records")
            .snapshots()
            .map { snap -> snap.toObjects(ConsentRecord::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE) }
            .logFirestoreErrors(userId, OperationType.LIST, "users/$userId/consent_records")

    suspend fun completeOnboarding(
        displayName: String,
        city: String,
        userPhone: String,
        emergencyContactName: String,
        emergencyContactPhone: String,
        consentedPurposes: Set<String>
    ): Result<Unit> = runMutation(OperationType.CREATE, "users") {
        val uid = requireUserId()
        require(displayName.trim().length in 1..80) { "Display name must be 1–80 characters." }
        require(city.trim().length in 2..60) { "Select a valid city." }
        require(emergencyContactName.trim().length in 1..80) { "Enter emergency contact name." }
        require(emergencyContactPhone.filter { it.isDigit() }.length >= 10) { "Enter a valid 10+ digit emergency phone." }
        require(consentedPurposes.containsAll(listOf("trip_planning", "safety_alerts", "companion_matching"))) {
            "All three DPDP Act purpose consents are required to activate SafeHer Travel."
        }

        val encEmergency = CryptoVault.encrypt(emergencyContactPhone.trim(), uid)
        val phoneHash = CryptoVault.sha256Hex(userPhone.ifBlank { uid })
        val batch = db.batch()
        val userRef = db.collection("users").document(uid)
        val userPayload = mapOf(
            "userId" to uid,
            "displayName" to displayName.trim(),
            "city" to city.trim(),
            "phoneHash" to phoneHash,
            "emergencyContactName" to emergencyContactName.trim(),
            "emergencyContactEnc" to encEmergency,
            "consentVersion" to "v1",
            "companionActive" to false,
            "verificationStatus" to "unverified",
            "supabaseSynced" to supabaseSync.isConfigured,
            "createdAt" to FieldValue.serverTimestamp(),
            "updatedAt" to FieldValue.serverTimestamp()
        )
        batch.set(userRef, userPayload)

        consentedPurposes.forEach { purpose ->
            val consentRef = userRef.collection("consent_records").document(purpose)
            batch.set(
                consentRef,
                mapOf(
                    "userId" to uid,
                    "purposeCode" to purpose,
                    "legalBasis" to "consent",
                    "noticeVersion" to "v1",
                    "grantedAt" to FieldValue.serverTimestamp()
                )
            )
        }
        batch.commit().await()

        supabaseSync.mirrorRecord(
            "users",
            mapOf(
                "display_name" to displayName.trim(),
                "city" to city.trim(),
                "phone_hash" to phoneHash,
                "emergency_contact_enc" to encEmergency,
                "consent_version" to "v1"
            )
        )
    }

    suspend fun updateUserCityAndContact(
        displayName: String,
        city: String,
        emergencyContactName: String,
        emergencyContactPhone: String
    ): Result<Unit> = runMutation(OperationType.UPDATE, "users") {
        val uid = requireUserId()
        val updates = mutableMapOf<String, Any>(
            "displayName" to displayName.trim().take(80),
            "city" to city.trim().take(60),
            "emergencyContactName" to emergencyContactName.trim().take(80),
            "updatedAt" to FieldValue.serverTimestamp()
        )
        if (emergencyContactPhone.isNotBlank()) {
            updates["emergencyContactEnc"] = CryptoVault.encrypt(emergencyContactPhone.trim(), uid)
        }
        db.collection("users").document(uid).update(updates).await()
    }

    suspend fun withdrawConsent(purposeCode: String): Result<Unit> =
        runMutation(OperationType.UPDATE, "users/consent_records/$purposeCode") {
            val uid = requireUserId()
            db.collection("users").document(uid)
                .collection("consent_records").document(purposeCode)
                .update(mapOf("withdrawnAt" to FieldValue.serverTimestamp()))
                .await()
        }

    suspend fun scheduleSoftAccountDeletion(): Result<Unit> =
        runMutation(OperationType.UPDATE, "users") {
            val uid = requireUserId()
            val graceMillis = System.currentTimeMillis() + 30L * 24L * 60L * 60L * 1000L
            db.collection("users").document(uid).update(
                mapOf(
                    "accountDeletionScheduledAt" to Timestamp(graceMillis / 1000L, 0),
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
        }

    fun isCurrentUserPhoneVerified(): Boolean =
        !auth.currentUser?.phoneNumber.isNullOrBlank()

    suspend fun refreshCurrentUserPhoneVerified(): Boolean {
        val user = auth.currentUser ?: return false
        runCatching {
            user.reload().await()
            user.getIdToken(true).await()
        }.onFailure { err ->
            Log.w(TAG, "Auth token refresh skipped: ${err.message}")
        }
        return !auth.currentUser?.phoneNumber.isNullOrBlank()
    }

    suspend fun requestAccountVerification(): Result<Unit> =
        runMutation(OperationType.UPDATE, "users") {
            val uid = requireUserId()
            db.collection("users").document(uid).update(
                mapOf(
                    "verificationStatus" to "pending",
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
        }

    fun observePendingUserVerifications(userId: String): Flow<List<UserProfile>> =
        db.collection("users")
            .whereEqualTo("verificationStatus", "pending")
            .snapshots()
            .map { snap ->
                snap.toObjects(UserProfile::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedByDescending { it.updatedAt ?: Timestamp(0, 0) }
            }
            .logFirestoreErrors(userId, OperationType.LIST, "users/pending")

    suspend fun adminSetUserVerificationStatus(targetUid: String, status: String): Result<Unit> =
        runMutation(OperationType.UPDATE, "users/$targetUid") {
            requireUserId()
            require(status in setOf("verified", "rejected", "unverified")) { "Invalid verification status." }
            db.collection("users").document(targetUid).update(
                mapOf(
                    "verificationStatus" to status,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
        }

    // --- SAFETY AREAS & REPORTS ---

    fun observeSafetyAreas(userId: String): Flow<List<SafetyArea>> =
        db.collection("safety_areas")
            .whereEqualTo("publicCatalog", true)
            .snapshots()
            .map { snap ->
                snap.toObjects(SafetyArea::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedByDescending { it.safetyScore }
            }
            .logFirestoreErrors(userId, OperationType.LIST, "safety_areas")

    fun observeSafetyReports(userId: String): Flow<List<SafetyReport>> =
        db.collection("safety_reports")
            .whereEqualTo("publicFeed", true)
            .snapshots()
            .map { snap ->
                snap.toObjects(SafetyReport::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedByDescending { it.createdAt ?: Timestamp(0, 0) }
            }
            .logFirestoreErrors(userId, OperationType.LIST, "safety_reports")

    suspend fun seedInitialCatalogIfEmpty() {
        try {
            val uid = auth.currentUser?.uid ?: return
            val existingAreas = db.collection("safety_areas")
                .whereEqualTo("publicCatalog", true)
                .limit(1)
                .get()
                .await()
            if (existingAreas.isEmpty && isCurrentUserAdmin()) {
                val seedAreas = listOf(
                    "jaipur_c_scheme" to mapOf(
                        "city" to "Jaipur",
                        "areaName" to "C-Scheme & MI Road",
                        "geohash" to "tsj5e3",
                        "latitude" to 26.9124,
                        "longitude" to 75.7873,
                        "safetyScore" to 86,
                        "incidentCount30d" to 3,
                        "safeHavens" to listOf("SMS Hospital 24/7", "MI Road Metro Hub", "Ashok Marg Police Chowki"),
                        "publicCatalog" to true,
                        "lastUpdated" to FieldValue.serverTimestamp()
                    ),
                    "jaipur_bapu_nagar" to mapOf(
                        "city" to "Jaipur",
                        "areaName" to "Bapu Nagar & JLN Marg",
                        "geohash" to "tsj5ds",
                        "latitude" to 26.8851,
                        "longitude" to 75.8069,
                        "safetyScore" to 89,
                        "incidentCount30d" to 2,
                        "safeHavens" to listOf("Fortis Escorts Hospital", "JLN Marg Women Helpline Booth"),
                        "publicCatalog" to true,
                        "lastUpdated" to FieldValue.serverTimestamp()
                    ),
                    "bengaluru_indiranagar" to mapOf(
                        "city" to "Bengaluru",
                        "areaName" to "Indiranagar 100ft Road",
                        "geohash" to "tdr1y9",
                        "latitude" to 12.9784,
                        "longitude" to 77.6408,
                        "safetyScore" to 90,
                        "incidentCount30d" to 2,
                        "safeHavens" to listOf("Indiranagar Metro Station", "Chinmaya Mission Hospital", "Pink Hoysala Patrol Point"),
                        "publicCatalog" to true,
                        "lastUpdated" to FieldValue.serverTimestamp()
                    ),
                    "mumbai_bandra_west" to mapOf(
                        "city" to "Mumbai",
                        "areaName" to "Bandra West & Pali Hill",
                        "geohash" to "te7u2f",
                        "latitude" to 19.0596,
                        "longitude" to 72.8295,
                        "safetyScore" to 92,
                        "incidentCount30d" to 1,
                        "safeHavens" to listOf("Lilavati Hospital", "Bandra Police Station", "Hill Road 24h Pharmacy"),
                        "publicCatalog" to true,
                        "lastUpdated" to FieldValue.serverTimestamp()
                    ),
                    "delhi_hauz_khas" to mapOf(
                        "city" to "Delhi NCR",
                        "areaName" to "Hauz Khas & Green Park",
                        "geohash" to "ttnfc4",
                        "latitude" to 28.5494,
                        "longitude" to 77.2001,
                        "safetyScore" to 82,
                        "incidentCount30d" to 4,
                        "safeHavens" to listOf("Hauz Khas Metro Interchange", "AIIMS Trauma Center", "Hauz Khas Police Station"),
                        "publicCatalog" to true,
                        "lastUpdated" to FieldValue.serverTimestamp()
                    ),
                    "goa_panaji" to mapOf(
                        "city" to "Goa",
                        "areaName" to "Panaji & Fontainhas",
                        "geohash" to "tdn6e1",
                        "latitude" to 15.4989,
                        "longitude" to 73.8278,
                        "safetyScore" to 88,
                        "incidentCount30d" to 2,
                        "safeHavens" to listOf("Goa Medical College", "Panaji Women Police Station"),
                        "publicCatalog" to true,
                        "lastUpdated" to FieldValue.serverTimestamp()
                    )
                )
                val batch = db.batch()
                seedAreas.forEach { (id, map) ->
                    batch.set(db.collection("safety_areas").document(id), map)
                }
                batch.commit().await()
            }

            val existingCompanions = db.collection("companions")
                .whereEqualTo("publicCatalog", true)
                .limit(1)
                .get()
                .await()
            if (existingCompanions.isEmpty && isCurrentUserAdmin()) {
                seedVerifiedCompanions(uid)
            }

            val existingRooms = db.collection("community_rooms")
                .whereEqualTo("publicCommunity", true)
                .get()
                .await()
            val existingIds = existingRooms.documents.map { it.id }.toSet()
            if (existingRooms.isEmpty || (isCurrentUserAdmin() && existingIds.size < 8)) {
                seedDefaultCommunityRooms(uid, existingIds)
            }
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Log.w(TAG, "Catalog seed check skipped: ${e.message}")
        }
    }

    private suspend fun seedDefaultCommunityRooms(uid: String, existingIds: Set<String> = emptySet()) {
        val rooms = listOf(
            "circle_all_india_sisters" to mapOf(
                "name" to "All-India SafeHer Sisters",
                "city" to "All India",
                "description" to "Welcoming space for registered women across India to check in, share live safety updates, and support solo travelers.",
                "topicTag" to "city_circle",
                "createdByUid" to uid,
                "createdByName" to "SafeHer Community",
                "memberCount" to 124,
                "publicCommunity" to true,
                "lastMessagePreview" to "Welcome sisters! Tap to share a check-in or ask for local travel tips.",
                "lastMessageAt" to FieldValue.serverTimestamp(),
                "createdAt" to FieldValue.serverTimestamp()
            ),
            "circle_jaipur_solo" to mapOf(
                "name" to "Jaipur Solo Sisters",
                "city" to "Jaipur",
                "description" to "Trusted women exploring Jaipur — coordinate heritage walks, safe evening cabs, and cafe meetups.",
                "topicTag" to "solo_travel",
                "createdByUid" to uid,
                "createdByName" to "SafeHer Community",
                "memberCount" to 46,
                "publicCommunity" to true,
                "lastMessagePreview" to "C-Scheme & MI Road cafes are lively and well-lit this evening.",
                "lastMessageAt" to FieldValue.serverTimestamp(),
                "createdAt" to FieldValue.serverTimestamp()
            ),
            "circle_bengaluru_commute" to mapOf(
                "name" to "Bengaluru Safe Commute",
                "city" to "Bengaluru",
                "description" to "Find trusted women commute buddies for Indiranagar, Koramangala, Whitefield metro & airport rides.",
                "topicTag" to "commute_buddy",
                "createdByUid" to uid,
                "createdByName" to "SafeHer Community",
                "memberCount" to 78,
                "publicCommunity" to true,
                "lastMessagePreview" to "Anyone sharing an airport cab from Indiranagar around 7 PM?",
                "lastMessageAt" to FieldValue.serverTimestamp(),
                "createdAt" to FieldValue.serverTimestamp()
            ),
            "circle_mumbai_goa" to mapOf(
                "name" to "Mumbai & Goa Women Circle",
                "city" to "Mumbai",
                "description" to "Coastal solo travel tips, Bandra & South Mumbai safe spots, and Panaji hostel recommendations.",
                "topicTag" to "safety_tips",
                "createdByUid" to uid,
                "createdByName" to "SafeHer Community",
                "memberCount" to 63,
                "publicCommunity" to true,
                "lastMessagePreview" to "Bandra West ladies special local & Pali Hill routes updated.",
                "lastMessageAt" to FieldValue.serverTimestamp(),
                "createdAt" to FieldValue.serverTimestamp()
            ),
            "circle_delhi_ncr" to mapOf(
                "name" to "Delhi NCR Women Support",
                "city" to "Delhi NCR",
                "description" to "Delhi Metro women's coach tips, Hauz Khas & Gurugram safe transit buddies, and real-time area check-ins.",
                "topicTag" to "commute_buddy",
                "createdByUid" to uid,
                "createdByName" to "SafeHer Community",
                "memberCount" to 92,
                "publicCommunity" to true,
                "lastMessagePreview" to "Hauz Khas interchange gate 3 is brightly lit & patrolled.",
                "lastMessageAt" to FieldValue.serverTimestamp(),
                "createdAt" to FieldValue.serverTimestamp()
            ),
            "circle_interest_night_commute" to mapOf(
                "name" to "Night Shift & Late Commute",
                "city" to "All India",
                "description" to "Interest group for women working late shifts or catching overnight trains & flights — live check-ins and verified cab sharing.",
                "topicTag" to "night_commute",
                "createdByUid" to uid,
                "createdByName" to "SafeHer Community",
                "memberCount" to 85,
                "publicCommunity" to true,
                "lastMessagePreview" to "Airport express shuttle is running smoothly every 15 mins tonight.",
                "lastMessageAt" to FieldValue.serverTimestamp(),
                "createdAt" to FieldValue.serverTimestamp()
            ),
            "circle_interest_stays_hostels" to mapOf(
                "name" to "Verified Women Hostels & Stays",
                "city" to "All India",
                "description" to "Peer-vetted women-only hostels, boutique homestays, and safe PGs reviewed directly by SafeHer travelers.",
                "topicTag" to "stays_hostels",
                "createdByUid" to uid,
                "createdByName" to "SafeHer Community",
                "memberCount" to 108,
                "publicCommunity" to true,
                "lastMessagePreview" to "Added 3 verified female-run homestays near Fort Kochi & Panaji!",
                "lastMessageAt" to FieldValue.serverTimestamp(),
                "createdAt" to FieldValue.serverTimestamp()
            ),
            "circle_interest_culture_food" to mapOf(
                "name" to "Culture, Heritage & Food Walks",
                "city" to "All India",
                "description" to "Meet verified sisters who love local street-food trails, heritage photowalks, museums, and weekend group outings.",
                "topicTag" to "culture_food",
                "createdByUid" to uid,
                "createdByName" to "SafeHer Community",
                "memberCount" to 74,
                "publicCommunity" to true,
                "lastMessagePreview" to "Planning a Sunday morning Udaipur Old City chai & sketch walk!",
                "lastMessageAt" to FieldValue.serverTimestamp(),
                "createdAt" to FieldValue.serverTimestamp()
            )
        )
        val missingRooms = rooms.filter { (id, _) -> id !in existingIds }
        if (missingRooms.isEmpty()) return
        val batch = db.batch()
        missingRooms.forEach { (id, data) ->
            batch.set(db.collection("community_rooms").document(id), data)
        }
        batch.commit().await()
    }

    suspend fun seedVerifiedCompanions(uid: String) {
        val companions = listOf(
            "comp_kavya_jaipur" to mapOf(
                "userId" to uid,
                "displayName" to "Kavya Rathore",
                "city" to "Jaipur",
                "bio" to "Licensed Rajasthan heritage storyteller & solo women travel companion specializing in safe evening bazaar walks and airport pickups.",
                "languages" to listOf("English", "Hindi", "Rajasthani"),
                "specialties" to listOf("Heritage Walks", "Airport Transfer", "Evening Market Escort"),
                "verificationStatus" to "verified",
                "hourlyRateInr" to 650,
                "avgRating" to 4.9,
                "vouchCount" to 28,
                "idVerified" to true,
                "backgroundChecked" to true,
                "phoneVerified" to true,
                "publicCatalog" to true,
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            ),
            "comp_meera_bengaluru" to mapOf(
                "userId" to uid,
                "displayName" to "Meera Krishnan",
                "city" to "Bengaluru",
                "bio" to "Tech community host and neighborhood local across Indiranagar and Koramangala. Great for late-evening metro transitions and cafe coworking.",
                "languages" to listOf("English", "Kannada", "Tamil", "Hindi"),
                "specialties" to listOf("Late-Night Commute", "Cafe & Transit Guide", "Solo First-Timer Support"),
                "verificationStatus" to "verified",
                "hourlyRateInr" to 700,
                "avgRating" to 4.8,
                "vouchCount" to 22,
                "idVerified" to true,
                "backgroundChecked" to true,
                "phoneVerified" to true,
                "publicCatalog" to true,
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            ),
            "comp_roshni_mumbai" to mapOf(
                "userId" to uid,
                "displayName" to "Roshni Deshmukh",
                "city" to "Mumbai",
                "bio" to "Bandra & South Mumbai cultural curator with 4+ years guiding solo female travelers across local trains, art districts, and coastal walks.",
                "languages" to listOf("English", "Marathi", "Hindi"),
                "specialties" to listOf("Local Rail Navigation", "Art & Food Trails", "Hotel Check-In Support"),
                "verificationStatus" to "verified",
                "hourlyRateInr" to 750,
                "avgRating" to 5.0,
                "vouchCount" to 34,
                "idVerified" to true,
                "backgroundChecked" to true,
                "phoneVerified" to true,
                "publicCatalog" to true,
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            ),
            "comp_tanya_delhi" to mapOf(
                "userId" to uid,
                "displayName" to "Tanya Mehra",
                "city" to "Delhi NCR",
                "bio" to "Delhi Metro expert & photography companion covering Hauz Khas, Lodhi Art District, and Old Delhi daytime excursions.",
                "languages" to listOf("English", "Hindi", "Punjabi"),
                "specialties" to listOf("Delhi Metro Safety", "Daytime Old Delhi", "Airport Pickup"),
                "verificationStatus" to "pending",
                "hourlyRateInr" to 600,
                "avgRating" to 4.7,
                "vouchCount" to 11,
                "idVerified" to true,
                "backgroundChecked" to false,
                "phoneVerified" to true,
                "publicCatalog" to true,
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
        )
        val batch = db.batch()
        companions.forEach { (id, data) ->
            batch.set(db.collection("companions").document(id), data)
        }
        batch.commit().await()
    }

    suspend fun submitSafetyReport(
        area: SafetyArea,
        reportType: String,
        severity: Int,
        plainDescription: String,
        aiClassification: String?,
        lat: Double,
        lng: Double
    ): Result<Unit> = runMutation(OperationType.CREATE, "safety_reports") {
        val uid = requireUserId()
        require(plainDescription.trim().length in 5..1200) { "Describe what you observed (5–1200 chars)." }
        val encrypted = CryptoVault.encrypt(plainDescription.trim(), uid)
        val reportRef = db.collection("safety_reports").document()
        val areaRef = db.collection("safety_areas").document(area.id)

        val payload = buildMap<String, Any> {
            put("userId", uid)
            put("areaId", area.id)
            put("areaName", area.areaName)
            put("city", area.city)
            put("reportType", reportType)
            put("severity", severity.coerceIn(1, 5))
            put("descriptionEnc", encrypted)
            if (!aiClassification.isNullOrBlank()) put("aiClassification", aiClassification.take(500))
            put("latitude", lat)
            put("longitude", lng)
            put("verified", false)
            put("anonymized", true)
            put("publicFeed", true)
            put("createdAt", FieldValue.serverTimestamp())
            put("updatedAt", FieldValue.serverTimestamp())
        }

        val batch = db.batch()
        batch.set(reportRef, payload)
        batch.update(
            areaRef,
            mapOf(
                "incidentCount30d" to FieldValue.increment(1),
                "lastUpdated" to FieldValue.serverTimestamp()
            )
        )
        batch.commit().await()

        supabaseSync.mirrorRecord(
            "safety_reports",
            mapOf(
                "report_type" to reportType,
                "severity" to severity.coerceIn(1, 5),
                "description_enc" to encrypted,
                "is_verified" to false
            )
        )
    }

    // --- TRIPS, LIVE CHECK-IN & PUBLIC SHARE TOKEN ---

    fun observeTrips(userId: String): Flow<List<Trip>> =
        db.collection("trips")
            .whereEqualTo("userId", userId)
            .snapshots()
            .map { snap ->
                snap.toObjects(Trip::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedByDescending { it.updatedAt ?: it.createdAt ?: Timestamp(0, 0) }
            }
            .logFirestoreErrors(userId, OperationType.LIST, "trips")

    suspend fun createTrip(
        title: String,
        city: String,
        startDate: String,
        endDate: String,
        checkinIntervalHours: Int,
        emergencyContactName: String,
        emergencyContactEnc: String
    ): Result<String> = runMutation(OperationType.CREATE, "trips") {
        val uid = requireUserId()
        require(title.trim().length in 2..100) { "Trip title must be 2–100 characters." }
        val tokenBytes = ByteArray(16).also { SecureRandom().nextBytes(it) }
        val shareToken = "sh_" + tokenBytes.joinToString("") { "%02x".format(it) }
        val docRef = db.collection("trips").document()
        val payload = mapOf(
            "userId" to uid,
            "title" to title.trim(),
            "city" to city.trim(),
            "startDate" to startDate.trim(),
            "endDate" to endDate.trim(),
            "status" to "planned",
            "checkinIntervalHours" to checkinIntervalHours.coerceIn(1, 24),
            "emergencyContactName" to emergencyContactName.ifBlank { "Trusted Contact" },
            "emergencyContactEnc" to emergencyContactEnc.ifBlank { CryptoVault.encrypt("Not set", uid) },
            "shareToken" to shareToken,
            "escalationLog" to listOf("Trip safety plan created ($checkinIntervalHours h check-in)"),
            "createdAt" to FieldValue.serverTimestamp(),
            "updatedAt" to FieldValue.serverTimestamp()
        )
        docRef.set(payload).await()
        docRef.id
    }

    suspend fun updateTripStatus(
        trip: Trip,
        newStatus: String,
        travelerName: String,
        logEntry: String
    ): Result<Unit> = runMutation(OperationType.UPDATE, "trips/${trip.id}") {
        val uid = requireUserId()
        val updatedLog = (trip.escalationLog + logEntry).takeLast(45)
        val updates = mutableMapOf<String, Any>(
            "status" to newStatus,
            "escalationLog" to updatedLog,
            "updatedAt" to FieldValue.serverTimestamp()
        )
        if (newStatus == "active") {
            updates["lastCheckInAt"] = FieldValue.serverTimestamp()
        }
        db.collection("trips").document(trip.id).update(updates).await()
        publishSharedTripProjection(trip.copy(status = newStatus), travelerName, uid)
    }

    suspend fun recordCheckInSafe(trip: Trip, travelerName: String): Result<Unit> =
        runMutation(OperationType.UPDATE, "trips/${trip.id}") {
            val uid = requireUserId()
            val updatedLog = (trip.escalationLog + "Traveler tapped I'm Safe").takeLast(45)
            db.collection("trips").document(trip.id).update(
                mapOf(
                    "lastCheckInAt" to FieldValue.serverTimestamp(),
                    "escalationLog" to updatedLog,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            publishSharedTripProjection(trip, travelerName, uid)
        }

    suspend fun logTripEscalation(trip: Trip, message: String): Result<Unit> =
        runMutation(OperationType.UPDATE, "trips/${trip.id}") {
            requireUserId()
            val updatedLog = (trip.escalationLog + message).takeLast(45)
            db.collection("trips").document(trip.id).update(
                mapOf(
                    "escalationLog" to updatedLog,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
        }

    suspend fun saveTripAiAudit(tripId: String, summary: String): Result<Unit> =
        runMutation(OperationType.UPDATE, "trips/$tripId") {
            requireUserId()
            db.collection("trips").document(tripId).update(
                mapOf(
                    "aiAuditSummary" to summary.take(3950),
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
        }

    suspend fun publishSharedTripProjection(trip: Trip, travelerName: String, uid: String): Result<SharedTrip> =
        runMutation(OperationType.WRITE, "shared_trips/${trip.shareToken}") {
            val payload = mapOf(
                "userId" to uid,
                "tripId" to trip.id,
                "travelerName" to travelerName.ifBlank { "SafeHer Traveler" }.take(80),
                "title" to trip.title,
                "city" to trip.city,
                "startDate" to trip.startDate,
                "endDate" to trip.endDate,
                "status" to trip.status,
                "lastCheckInAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
            db.collection("shared_trips").document(trip.shareToken).set(payload).await()
            SharedTrip(
                id = trip.shareToken,
                userId = uid,
                tripId = trip.id,
                travelerName = travelerName,
                title = trip.title,
                city = trip.city,
                startDate = trip.startDate,
                endDate = trip.endDate,
                status = trip.status
            )
        }

    suspend fun lookupSharedTripByToken(token: String): Result<SharedTrip?> =
        runMutation(OperationType.GET, "shared_trips/$token") {
            requireUserId()
            val clean = token.trim()
            require(clean.matches(Regex("^[a-zA-Z0-9_\\-]{6,64}$"))) { "Invalid share token format." }
            val snap = db.collection("shared_trips").document(clean).get().await()
            if (snap.exists()) snap.toObject(SharedTrip::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
            else null
        }

    // --- COMPANIONS & BOOKINGS ---

    fun observeCompanions(userId: String): Flow<List<CompanionProfile>> =
        db.collection("companions")
            .whereEqualTo("publicCatalog", true)
            .snapshots()
            .map { snap ->
                snap.toObjects(CompanionProfile::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedByDescending { it.avgRating }
            }
            .logFirestoreErrors(userId, OperationType.LIST, "companions")

    suspend fun applyAsCompanion(
        displayName: String,
        city: String,
        bio: String,
        languages: List<String>,
        specialties: List<String>,
        hourlyRateInr: Int
    ): Result<Unit> = runMutation(OperationType.CREATE, "companions") {
        val uid = requireUserId()
        require(displayName.trim().length >= 2) { "Enter your name (at least 2 characters)." }
        require(city.trim().length >= 2) { "Select a valid city." }
        require(bio.trim().length >= 5) { "Write a short bio (at least 5 characters)." }
        val ref = db.collection("companions").document()
        ref.set(
            mapOf(
                "userId" to uid,
                "displayName" to displayName.trim().take(80),
                "city" to city.trim().take(60),
                "bio" to bio.trim().take(600),
                "languages" to languages.ifEmpty { listOf("English", "Hindi") }.take(10),
                "specialties" to specialties.ifEmpty { listOf("Local Guide") }.take(10),
                "verificationStatus" to "pending",
                "hourlyRateInr" to hourlyRateInr.coerceIn(100, 25000),
                "avgRating" to 5.0,
                "vouchCount" to 0,
                "publicCatalog" to true,
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
        ).await()
    }

    fun buildCompanionConnectionId(requesterUid: String, companionId: String): String {
        val raw = "conn_${requesterUid.trim()}_${companionId.trim()}"
        val sanitized = raw.replace(Regex("[^a-zA-Z0-9_\\-]"), "_")
        return if (sanitized.length <= 120) sanitized else "conn_${CryptoVault.sha256Hex(raw).take(40)}"
    }

    fun observeCompanionConnections(userId: String): Flow<List<CompanionConnection>> =
        db.collection("companion_connections")
            .whereArrayContains("participantUids", userId)
            .snapshots()
            .map { snap ->
                snap.toObjects(CompanionConnection::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedByDescending { it.updatedAt ?: it.createdAt ?: Timestamp(0, 0) }
            }
            .logFirestoreErrors(userId, OperationType.LIST, "companion_connections")

    suspend fun sendCompanionConnectionRequest(
        companion: CompanionProfile,
        requesterName: String,
        note: String
    ): Result<CompanionConnection> = runMutation(OperationType.CREATE, "companion_connections") {
        val uid = requireUserId()
        require(companion.id.isNotBlank()) { "Invalid companion profile." }
        require(companion.userId.isNotBlank()) { "Companion account is not linked yet." }
        val cleanNote = note.trim().take(240)
        val cleanRequesterName = requesterName.trim().ifBlank { "SafeHer Traveler" }.take(80)
        val cleanCompanionName = companion.displayName.trim().ifBlank { "Vetted Companion" }.take(80)
        val cleanCity = companion.city.trim().ifBlank { "India" }.take(60)
        val participants = listOf(uid, companion.userId).filter { it.isNotBlank() }.distinct()
        val connId = buildCompanionConnectionId(uid, companion.id)

        val payload = mapOf(
            "requesterUid" to uid,
            "requesterName" to cleanRequesterName,
            "companionId" to companion.id,
            "companionUserId" to companion.userId,
            "companionName" to cleanCompanionName,
            "companionCity" to cleanCity,
            "participantUids" to participants,
            "note" to cleanNote,
            "status" to "pending",
            "createdAt" to FieldValue.serverTimestamp(),
            "updatedAt" to FieldValue.serverTimestamp()
        )
        db.collection("companion_connections").document(connId).set(payload).await()
        CompanionConnection(
            id = connId,
            requesterUid = uid,
            requesterName = cleanRequesterName,
            companionId = companion.id,
            companionUserId = companion.userId,
            companionName = cleanCompanionName,
            companionCity = cleanCity,
            participantUids = participants,
            note = cleanNote,
            status = "pending"
        )
    }

    suspend fun respondToCompanionConnection(connectionId: String, accept: Boolean): Result<Unit> =
        runMutation(OperationType.UPDATE, "companion_connections/$connectionId") {
            requireUserId()
            val targetStatus = if (accept) "accepted" else "declined"
            db.collection("companion_connections").document(connectionId).update(
                mapOf(
                    "status" to targetStatus,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
        }

    suspend fun cancelCompanionConnection(connectionId: String): Result<Unit> =
        runMutation(OperationType.DELETE, "companion_connections/$connectionId") {
            requireUserId()
            db.collection("companion_connections").document(connectionId).delete().await()
        }

    fun observeBookings(userId: String): Flow<List<Booking>> =
        db.collection("bookings")
            .whereEqualTo("userId", userId)
            .snapshots()
            .map { snap ->
                snap.toObjects(Booking::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedByDescending { it.createdAt ?: Timestamp(0, 0) }
            }
            .logFirestoreErrors(userId, OperationType.LIST, "bookings")

    suspend fun createBookingRequest(
        tripId: String,
        tripTitle: String,
        companion: CompanionProfile,
        bookingDate: String,
        durationHours: Int,
        notes: String
    ): Result<Booking> = runMutation(OperationType.CREATE, "bookings") {
        val uid = requireUserId()
        val hours = durationHours.coerceIn(1, 24)
        val companionAmount = (companion.hourlyRateInr * hours).toInt()
        val platformFee = 0
        val orderId = "upi_ref_${UUID.randomUUID().toString().replace("-", "").take(10)}"
        val paymentUrl = com.example.data.device.DeviceSafetyHelpers.buildFreeUpiPaymentUri(
            payeeName = companion.displayName,
            amountInr = companionAmount,
            note = "SafeHer ${companion.city} Companion (${hours}h)",
            refId = orderId
        )
        val docRef = db.collection("bookings").document()

        val payload = mapOf(
            "tripId" to tripId,
            "tripTitle" to tripTitle.ifBlank { "Standalone Companion Session" }.take(100),
            "companionId" to companion.id,
            "companionName" to companion.displayName,
            "userId" to uid,
            "bookingDate" to bookingDate.trim().take(30),
            "durationHours" to hours,
            "notes" to notes.trim().take(500),
            "amountInr" to companionAmount,
            "platformFeeInr" to platformFee,
            "razorpayOrderId" to orderId,
            "paymentLinkUrl" to paymentUrl,
            "status" to "pending",
            "createdAt" to FieldValue.serverTimestamp(),
            "updatedAt" to FieldValue.serverTimestamp()
        )
        docRef.set(payload).await()
        Booking(
            id = docRef.id,
            tripId = tripId,
            tripTitle = tripTitle,
            companionId = companion.id,
            companionName = companion.displayName,
            userId = uid,
            bookingDate = bookingDate,
            durationHours = hours.toLong(),
            notes = notes,
            amountInr = companionAmount.toLong(),
            platformFeeInr = platformFee.toLong(),
            razorpayOrderId = orderId,
            paymentLinkUrl = paymentUrl,
            status = "pending"
        )
    }

    suspend fun markBookingConfirmed(bookingId: String): Result<Unit> =
        runMutation(OperationType.UPDATE, "bookings/$bookingId") {
            requireUserId()
            db.collection("bookings").document(bookingId).update(
                mapOf(
                    "status" to "confirmed",
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
        }

    // --- SOS EVENTS ---

    fun observeUserSosEvents(userId: String): Flow<List<SosEvent>> =
        db.collection("sos_events")
            .whereEqualTo("userId", userId)
            .snapshots()
            .map { snap ->
                snap.toObjects(SosEvent::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedByDescending { it.triggeredAt ?: Timestamp(0, 0) }
            }
            .logFirestoreErrors(userId, OperationType.LIST, "sos_events")

    fun observeAllSosEventsForAdmin(userId: String): Flow<List<SosEvent>> =
        db.collection("sos_events")
            .snapshots()
            .map { snap ->
                snap.toObjects(SosEvent::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedByDescending { it.triggeredAt ?: Timestamp(0, 0) }
            }
            .logFirestoreErrors(userId, OperationType.LIST, "sos_events")

    suspend fun triggerSosEvent(
        userName: String,
        activeTripId: String?,
        lat: Double,
        lng: Double,
        locationLabel: String,
        voiceTranscript: String? = null
    ): Result<String> = runMutation(OperationType.CREATE, "sos_events") {
        val uid = requireUserId()
        val ref = db.collection("sos_events").document()
        val payload = buildMap<String, Any> {
            put("userId", uid)
            put("userName", userName.ifBlank { "SafeHer Traveler" }.take(80))
            if (!activeTripId.isNullOrBlank()) put("tripId", activeTripId)
            put("latitude", lat)
            put("longitude", lng)
            put("locationLabel", locationLabel.take(200))
            if (!voiceTranscript.isNullOrBlank()) put("voiceNoteTranscript", voiceTranscript.take(1000))
            put("status", "open")
            put("escalationLog", listOf("SOS activated via 3-second hold at $locationLabel"))
            put("triggeredAt", FieldValue.serverTimestamp())
        }
        ref.set(payload).await()
        ref.id
    }

    suspend fun updateSosEventStatus(
        sosId: String,
        newStatus: String,
        currentLog: List<String>,
        note: String
    ): Result<Unit> = runMutation(OperationType.UPDATE, "sos_events/$sosId") {
        requireUserId()
        db.collection("sos_events").document(sosId).update(
            mapOf(
                "status" to newStatus,
                "escalationLog" to (currentLog + note).takeLast(45),
                "resolvedAt" to FieldValue.serverTimestamp()
            )
        ).await()
    }

    // --- SUBSCRIPTIONS & DPDP GRIEVANCES ---

    fun observeSubscription(userId: String): Flow<SubscriptionRecord?> =
        db.collection("subscriptions").document(userId)
            .snapshots()
            .map { snap ->
                if (snap.exists()) snap.toObject(SubscriptionRecord::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                else null
            }
            .logFirestoreErrors(userId, OperationType.GET, "subscriptions/$userId")

    suspend fun updateSubscriptionPlan(activatePlus: Boolean): Result<Unit> =
        runMutation(OperationType.WRITE, "subscriptions") {
            val uid = requireUserId()
            val payload = mapOf(
                "userId" to uid,
                "plan" to if (activatePlus) "safeher_plus" else "free",
                "razorpaySubscriptionId" to if (activatePlus) "free_community_${uid.take(8)}" else "none",
                "status" to if (activatePlus) "active" else "cancelled",
                "monthlyAmountInr" to 0,
                "currentPeriodEnd" to if (activatePlus) "Free Forever" else "Standard Free",
                "updatedAt" to FieldValue.serverTimestamp()
            )
            db.collection("subscriptions").document(uid).set(payload).await()
        }

    fun observeGrievances(userId: String): Flow<List<GrievanceTicket>> =
        db.collection("grievance_tickets")
            .whereEqualTo("userId", userId)
            .snapshots()
            .map { snap ->
                snap.toObjects(GrievanceTicket::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedByDescending { it.createdAt ?: Timestamp(0, 0) }
            }
            .logFirestoreErrors(userId, OperationType.LIST, "grievance_tickets")

    suspend fun submitGrievanceTicket(subject: String, details: String): Result<Unit> =
        runMutation(OperationType.CREATE, "grievance_tickets") {
            val uid = requireUserId()
            require(subject.trim().length in 3..120) { "Subject must be 3–120 characters." }
            require(details.trim().length in 10..2000) { "Details must be at least 10 characters." }
            db.collection("grievance_tickets").document().set(
                mapOf(
                    "userId" to uid,
                    "subject" to subject.trim(),
                    "details" to details.trim(),
                    "status" to "open",
                    "createdAt" to FieldValue.serverTimestamp()
                )
            ).await()
        }

    // --- ADMIN OPS MUTATIONS ---

    suspend fun adminSetCompanionStatus(companionId: String, newStatus: String): Result<Unit> =
        runMutation(OperationType.UPDATE, "companions/$companionId") {
            requireUserId()
            db.collection("companions").document(companionId).update(
                mapOf(
                    "verificationStatus" to newStatus,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
        }

    suspend fun adminVerifySafetyReport(report: SafetyReport, currentAreaScore: Long): Result<Unit> =
        runMutation(OperationType.UPDATE, "safety_reports/${report.id}") {
            requireUserId()
            val delta = if (report.reportType == "safe_spot") 2L else -(report.severity.coerceIn(1L, 5L))
            val recalculatedScore = (currentAreaScore + delta).coerceIn(25L, 99L)
            val batch = db.batch()
            batch.update(
                db.collection("safety_reports").document(report.id),
                mapOf(
                    "verified" to true,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            )
            batch.update(
                db.collection("safety_areas").document(report.areaId),
                mapOf(
                    "safetyScore" to recalculatedScore,
                    "lastUpdated" to FieldValue.serverTimestamp()
                )
            )
            batch.commit().await()
        }

    // --- WOMEN'S TRUSTED COMMUNITY CHAT CIRCLES ---

    fun observeCommunityRooms(userId: String): Flow<List<CommunityRoom>> =
        db.collection("community_rooms")
            .whereEqualTo("publicCommunity", true)
            .snapshots()
            .map { snap ->
                snap.toObjects(CommunityRoom::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedByDescending { it.lastMessageAt ?: it.createdAt ?: Timestamp(0, 0) }
            }
            .logFirestoreErrors(userId, OperationType.LIST, "community_rooms")

    fun observeCommunityMessages(userId: String, roomId: String): Flow<List<CommunityMessage>> =
        db.collection("community_messages")
            .whereEqualTo("publicCommunity", true)
            .whereEqualTo("roomId", roomId)
            .snapshots()
            .map { snap ->
                snap.toObjects(CommunityMessage::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .filter { it.flaggedCount < 3L }
                    .sortedBy { it.createdAt ?: Timestamp(0, 0) }
            }
            .logFirestoreErrors(userId, OperationType.LIST, "community_messages/$roomId")

    suspend fun createCommunityRoom(
        name: String,
        city: String,
        description: String,
        topicTag: String,
        creatorName: String
    ): Result<String> = runMutation(OperationType.CREATE, "community_rooms") {
        val uid = requireUserId()
        require(name.trim().length in 3..80) { "Circle name must be 3–80 characters." }
        require(description.trim().length in 5..300) { "Write a short description (at least 5 characters)." }
        val ref = db.collection("community_rooms").document()
        ref.set(
            mapOf(
                "name" to name.trim(),
                "city" to city.trim().take(60),
                "description" to description.trim(),
                "topicTag" to topicTag,
                "createdByUid" to uid,
                "createdByName" to creatorName.ifBlank { "SafeHer Sister" }.take(80),
                "memberCount" to 1,
                "publicCommunity" to true,
                "lastMessagePreview" to "Circle created by ${creatorName.ifBlank { "SafeHer Sister" }} — say hello!",
                "lastMessageAt" to FieldValue.serverTimestamp(),
                "createdAt" to FieldValue.serverTimestamp()
            )
        ).await()
        ref.id
    }

    suspend fun sendCommunityMessage(
        roomId: String,
        senderName: String,
        senderCity: String,
        senderTrusted: Boolean,
        messageType: String,
        text: String
    ): Result<Unit> = runMutation(OperationType.CREATE, "community_messages") {
        val uid = requireUserId()
        val cleanText = text.trim()
        require(cleanText.length in 1..1000) { "Message must be between 1 and 1000 characters." }
        val displaySender = senderName.ifBlank { "SafeHer Sister" }.take(80)
        val preview = "$displaySender: $cleanText".take(180)

        val msgRef = db.collection("community_messages").document()
        val roomRef = db.collection("community_rooms").document(roomId)

        val batch = db.batch()
        batch.set(
            msgRef,
            mapOf(
                "roomId" to roomId,
                "senderUid" to uid,
                "senderName" to displaySender,
                "senderCity" to senderCity.ifBlank { "India" }.take(60),
                "senderTrusted" to senderTrusted,
                "messageType" to messageType,
                "text" to cleanText,
                "flaggedCount" to 0,
                "publicCommunity" to true,
                "createdAt" to FieldValue.serverTimestamp()
            )
        )
        batch.update(
            roomRef,
            mapOf(
                "lastMessagePreview" to preview,
                "lastMessageAt" to FieldValue.serverTimestamp()
            )
        )
        batch.commit().await()
    }

    suspend fun flagCommunityMessage(messageId: String): Result<Unit> =
        runMutation(OperationType.UPDATE, "community_messages/$messageId") {
            requireUserId()
            db.collection("community_messages").document(messageId).update(
                mapOf("flaggedCount" to FieldValue.increment(1))
            ).await()
        }

    suspend fun deleteCommunityMessage(messageId: String): Result<Unit> =
        runMutation(OperationType.DELETE, "community_messages/$messageId") {
            requireUserId()
            db.collection("community_messages").document(messageId).delete().await()
        }

    // --- PRIVATE E2EE 1-ON-1 DIRECT MESSAGING ---

    fun buildDirectThreadId(uid1: String, uid2: String): String {
        val sorted = listOf(uid1.trim(), uid2.trim()).sorted()
        val raw = "dm_${sorted[0]}_${sorted[1]}"
        return if (raw.length <= 120) raw else "dm_${CryptoVault.sha256Hex(raw).take(40)}"
    }

    suspend fun publishPublicKey(
        displayName: String,
        city: String,
        publicKeyX509: String,
        keyFingerprint: String
    ): Result<Unit> = runMutation(OperationType.WRITE, "public_keys") {
        val uid = requireUserId()
        db.collection("public_keys").document(uid).set(
            mapOf(
                "userId" to uid,
                "displayName" to displayName.ifBlank { "SafeHer Member" }.take(80),
                "city" to city.ifBlank { "Jaipur" }.take(60),
                "publicKeyX509" to publicKeyX509,
                "keyFingerprint" to keyFingerprint,
                "publicDirectory" to true,
                "updatedAt" to FieldValue.serverTimestamp()
            )
        ).await()
    }

    fun observeVerifiedPublicKeys(userId: String): Flow<List<UserPublicKey>> =
        db.collection("public_keys")
            .whereEqualTo("publicDirectory", true)
            .snapshots()
            .map { snap ->
                snap.toObjects(UserPublicKey::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedBy { it.displayName.lowercase() }
            }
            .logFirestoreErrors(userId, OperationType.LIST, "public_keys")

    suspend fun getPublicKeyForUser(targetUid: String): Result<UserPublicKey?> =
        runMutation(OperationType.GET, "public_keys/$targetUid") {
            requireUserId()
            val snap = db.collection("public_keys").document(targetUid).get().await()
            if (snap.exists()) snap.toObject(UserPublicKey::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
            else null
        }

    fun observeDirectThreads(userId: String): Flow<List<DirectThread>> =
        db.collection("direct_threads")
            .whereArrayContains("participantUids", userId)
            .snapshots()
            .map { snap ->
                snap.toObjects(DirectThread::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedByDescending { it.lastMessageAt ?: it.createdAt ?: Timestamp(0, 0) }
            }
            .logFirestoreErrors(userId, OperationType.LIST, "direct_threads")

    fun observeDirectMessages(userId: String, threadId: String): Flow<List<DirectMessage>> =
        db.collection("direct_threads")
            .document(threadId)
            .collection("messages")
            .whereArrayContains("participantUids", userId)
            .snapshots()
            .map { snap ->
                snap.toObjects(DirectMessage::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    .sortedBy { it.createdAt ?: Timestamp(0, 0) }
            }
            .logFirestoreErrors(userId, OperationType.LIST, "direct_threads/$threadId/messages")

    suspend fun openOrCreateDirectThread(
        ownName: String,
        ownCity: String,
        ownPublicKeyX509: String,
        peerUid: String,
        peerName: String,
        peerCity: String,
        peerPublicKeyX509: String
    ): Result<DirectThread> = runMutation(OperationType.WRITE, "direct_threads") {
        val ownUid = requireUserId()
        require(ownUid != peerUid) { "Cannot start a private chat with yourself." }
        val threadId = buildDirectThreadId(ownUid, peerUid)
        val sortedUids = listOf(ownUid, peerUid).sorted()
        val ref = db.collection("direct_threads").document(threadId)
        val existing = ref.get().await()

        val namesMap = mapOf(
            ownUid to ownName.ifBlank { "SafeHer Member" }.take(80),
            peerUid to peerName.ifBlank { "SafeHer Member" }.take(80)
        )
        val citiesMap = mapOf(
            ownUid to ownCity.ifBlank { "India" }.take(60),
            peerUid to peerCity.ifBlank { "India" }.take(60)
        )
        val keysMap = mapOf(
            ownUid to ownPublicKeyX509,
            peerUid to peerPublicKeyX509
        )

        if (!existing.exists()) {
            ref.set(
                mapOf(
                    "participantUids" to sortedUids,
                    "participantNames" to namesMap,
                    "participantCities" to citiesMap,
                    "participantPublicKeys" to keysMap,
                    "lastCiphertext" to "",
                    "lastIv" to "",
                    "lastSenderUid" to "",
                    "lastMessageAt" to FieldValue.serverTimestamp(),
                    "createdAt" to FieldValue.serverTimestamp()
                )
            ).await()
            DirectThread(
                id = threadId,
                participantUids = sortedUids,
                participantNames = namesMap,
                participantCities = citiesMap,
                participantPublicKeys = keysMap
            )
        } else {
            val parsed = existing.toObject(DirectThread::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                ?: DirectThread(id = threadId, participantUids = sortedUids)
            // Keep public keys refreshed if either participant updated their device key
            val mergedKeys = parsed.participantPublicKeys.toMutableMap().apply {
                put(ownUid, ownPublicKeyX509)
                put(peerUid, peerPublicKeyX509)
            }
            if (mergedKeys != parsed.participantPublicKeys) {
                ref.update(mapOf("participantPublicKeys" to mergedKeys)).await()
            }
            parsed.copy(participantPublicKeys = mergedKeys)
        }
    }

    suspend fun sendEncryptedDirectMessage(
        threadId: String,
        participantUids: List<String>,
        senderName: String,
        ciphertext: String,
        iv: String
    ): Result<Unit> = runMutation(OperationType.CREATE, "direct_threads/$threadId/messages") {
        val uid = requireUserId()
        require(ciphertext.isNotBlank() && iv.isNotBlank()) { "Encrypted payload cannot be empty." }
        val threadRef = db.collection("direct_threads").document(threadId)
        val msgRef = threadRef.collection("messages").document()
        val batch = db.batch()
        batch.set(
            msgRef,
            mapOf(
                "threadId" to threadId,
                "participantUids" to participantUids,
                "senderUid" to uid,
                "senderName" to senderName.ifBlank { "SafeHer Member" }.take(80),
                "ciphertext" to ciphertext,
                "iv" to iv,
                "keyVersion" to 1,
                "createdAt" to FieldValue.serverTimestamp()
            )
        )
        batch.update(
            threadRef,
            mapOf(
                "lastCiphertext" to ciphertext,
                "lastIv" to iv,
                "lastSenderUid" to uid,
                "lastMessageAt" to FieldValue.serverTimestamp()
            )
        )
        batch.commit().await()
    }

    suspend fun deleteDirectMessage(threadId: String, messageId: String): Result<Unit> =
        runMutation(OperationType.DELETE, "direct_threads/$threadId/messages/$messageId") {
            requireUserId()
            db.collection("direct_threads")
                .document(threadId)
                .collection("messages")
                .document(messageId)
                .delete()
                .await()
        }

    // --- SAFE HOME ROUTE: SAVED HOME & OPT-IN COARSE AREA PRESENCE ---

    suspend fun saveUserHomeLocation(
        homeAddress: String,
        homeLat: Double,
        homeLng: Double
    ): Result<Unit> = runMutation(OperationType.UPDATE, "users") {
        val uid = requireUserId()
        require(homeAddress.trim().length in 2..180) { "Enter a valid home address." }
        require(homeLat in -90.0..90.0 && homeLng in -180.0..180.0) { "Invalid home coordinates." }
        db.collection("users").document(uid).update(
            mapOf(
                "homeAddress" to homeAddress.trim(),
                "homeLat" to homeLat,
                "homeLng" to homeLng,
                "updatedAt" to FieldValue.serverTimestamp()
            )
        ).await()
    }

    fun observeActiveAreaPresence(userId: String): Flow<List<AreaPresence>> =
        db.collection("area_presence")
            .whereEqualTo("active", true)
            .snapshots()
            .map { snap ->
                snap.toObjects(AreaPresence::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
            }
            .logFirestoreErrors(userId, OperationType.LIST, "area_presence")

    suspend fun upsertAreaPresence(
        city: String,
        gridLat: Double,
        gridLng: Double,
        presenceMode: String
    ): Result<Unit> = runMutation(OperationType.WRITE, "area_presence") {
        val uid = requireUserId()
        val safeMode = if (presenceMode == "family_group") "family_group" else "woman_traveler"
        db.collection("area_presence").document(uid).set(
            mapOf(
                "userId" to uid,
                "city" to city.ifBlank { "Jaipur" }.take(60),
                "gridLat" to gridLat.coerceIn(-90.0, 90.0),
                "gridLng" to gridLng.coerceIn(-180.0, 180.0),
                "presenceMode" to safeMode,
                "active" to true,
                "updatedAt" to FieldValue.serverTimestamp()
            )
        ).await()
    }

    suspend fun disableAreaPresence(): Result<Unit> =
        runMutation(OperationType.DELETE, "area_presence") {
            val uid = requireUserId()
            db.collection("area_presence").document(uid).delete().await()
        }

    private suspend inline fun <T> runMutation(
        op: OperationType,
        path: String,
        block: () -> T
    ): Result<T> = try {
        Result.success(block())
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        handleFirestoreError(e, op, path)
        Result.failure(e)
    }

    private companion object {
        const val TAG = "SafeHerRepository"
    }
}
