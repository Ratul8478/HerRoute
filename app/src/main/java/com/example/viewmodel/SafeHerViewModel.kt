package com.example.viewmodel

import android.graphics.Bitmap
import android.util.Log
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.ViewModelProvider.AndroidViewModelFactory.Companion.APPLICATION_KEY
import androidx.lifecycle.viewModelScope
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import com.example.R
import com.example.core.CryptoVault
import com.example.core.E2eeCryptoManager
import com.example.core.SafeRouteScoringEngine
import com.example.core.UiState
import com.example.data.ai.GeminiSafetyService
import com.example.data.ai.GroundedSafetyBrief
import com.example.data.ai.ReportClassification
import com.example.data.ai.TripCardResolution
import com.example.data.ai.VoiceTranscriptionResult
import com.example.data.device.LocalNetworkActivityMonitor
import com.example.data.model.ActiveDirectSession
import com.example.data.model.AreaPresence
import com.example.data.model.Booking
import com.example.data.model.CommunityMessage
import com.example.data.model.CommunityRoom
import com.example.data.model.CompanionConnection
import com.example.data.model.CompanionProfile
import com.example.data.model.ConsentRecord
import com.example.data.model.DecryptedDirectMessage
import com.example.data.model.DirectThread
import com.example.data.model.DirectThreadSummary
import com.example.data.model.FamilyPoiNode
import com.example.data.model.GeoPointModel
import com.example.data.model.GeocodedPlace
import com.example.data.model.GlowingSafeZone
import com.example.data.model.GrievanceTicket
import com.example.data.model.LocalNetworkActivitySnapshot
import com.example.data.model.MapLayerType
import com.example.data.model.MapPinDropMode
import com.example.data.model.RouteSafetyLevel
import com.example.data.model.RouteStrategy
import com.example.data.model.RouteTravelMode
import com.example.data.model.SafeRouteOption
import com.example.data.model.SafetyArea
import com.example.data.model.SafetyReport
import com.example.data.model.SharedTrip
import com.example.data.model.SosEvent
import com.example.data.model.SubscriptionRecord
import com.example.data.model.Trip
import com.example.data.model.UserProfile
import com.example.data.model.UserPublicKey
import com.example.data.remote.OpenRouteSafetyService
import com.example.data.remote.RawRoadRoute
import com.example.data.repository.SafeHerRepository
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.FirebaseFirestoreException
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

sealed interface AiTaskState<out T> {
    data object Idle : AiTaskState<Nothing>
    data object Loading : AiTaskState<Nothing>
    data class Streaming(val partialText: String) : AiTaskState<Nothing>
    data class Success<T>(val data: T) : AiTaskState<T>
    data class Error(val message: String) : AiTaskState<Nothing>
}

data class ActiveSosBannerState(
    val sosId: String,
    val latitude: Double,
    val longitude: Double,
    val locationLabel: String,
    val emergencyPhone: String,
    val emergencyName: String,
    val voiceTranscript: String? = null,
    val escalationLog: List<String> = emptyList(),
    val dispatchedVia: String? = null
)

class SafeHerViewModel(
    val repository: SafeHerRepository,
    private val aiService: GeminiSafetyService,
    private val e2eeCrypto: E2eeCryptoManager,
    val currentUserId: String,
    private val routeService: OpenRouteSafetyService = OpenRouteSafetyService(),
    private val networkMonitor: LocalNetworkActivityMonitor? = null
) : ViewModel() {

    val isAdmin: Boolean = repository.isCurrentUserAdmin()

    private val _isPhoneVerified = MutableStateFlow(repository.isCurrentUserPhoneVerified())
    val isPhoneVerifiedState: StateFlow<Boolean> = _isPhoneVerified.asStateFlow()
    val isPhoneVerified: Boolean
        get() = _isPhoneVerified.value

    fun refreshAuthVerificationState() {
        viewModelScope.launch {
            _isPhoneVerified.value = repository.refreshCurrentUserPhoneVerified()
        }
    }

    private fun <T> Flow<T>.toUiState(tag: String, fallbackError: String): StateFlow<UiState<T>> =
        this.map<T, UiState<T>> { UiState.Success(it) }
            .catch { error ->
                val firestoreError = generateSequence(error) { it.cause }
                    .filterIsInstance<FirebaseFirestoreException>()
                    .firstOrNull()
                if (firestoreError == null && error is CancellationException) throw error
                val root = firestoreError ?: error
                Log.w(TAG, "$tag stream failed", root)
                emit(UiState.Error(root.message ?: fallbackError))
            }
            .stateIn(
                scope = viewModelScope,
                started = SharingStarted.WhileSubscribed(STOP_TIMEOUT_MS),
                initialValue = UiState.Loading
            )

    val userProfileState: StateFlow<UiState<UserProfile?>> =
        repository.observeUserProfile(currentUserId)
            .toUiState("Profile", "Could not load your profile.")

    val isVerifiedForCommunity: StateFlow<Boolean> =
        combine(userProfileState, _isPhoneVerified) { state, phoneVerified ->
            val profile = (state as? UiState.Success)?.data
            isAdmin || phoneVerified || profile?.verificationStatus == "verified"
        }.stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(STOP_TIMEOUT_MS),
            initialValue = isAdmin || _isPhoneVerified.value
        )

    val pendingUserVerificationsState: StateFlow<UiState<List<UserProfile>>> =
        (if (isAdmin) repository.observePendingUserVerifications(currentUserId) else flowOf(emptyList()))
            .toUiState("PendingUsers", "Could not load pending member verifications.")

    val consentRecordsState: StateFlow<UiState<List<ConsentRecord>>> =
        repository.observeConsentRecords(currentUserId)
            .toUiState("Consents", "Could not load DPDP consent records.")

    val safetyAreasState: StateFlow<UiState<List<SafetyArea>>> =
        repository.observeSafetyAreas(currentUserId)
            .toUiState("SafetyAreas", "Could not load neighborhood safety scores.")

    val safetyReportsState: StateFlow<UiState<List<SafetyReport>>> =
        repository.observeSafetyReports(currentUserId)
            .toUiState("SafetyReports", "Could not load safety reports.")

    val areaPresenceState: StateFlow<UiState<List<AreaPresence>>> =
        repository.observeActiveAreaPresence(currentUserId)
            .toUiState("AreaPresence", "Could not load opt-in community presence.")

    // --- SAFE HOME ROUTE MAP STATE ---
    private val _preferredSafetySubTab = MutableStateFlow(0) // 0 = Safe Route Map, 1 = Neighborhood Intel
    val preferredSafetySubTab: StateFlow<Int> = _preferredSafetySubTab.asStateFlow()

    private val _routeOriginLabel = MutableStateFlow("Current Area")
    val routeOriginLabel: StateFlow<String> = _routeOriginLabel.asStateFlow()

    private val _routeOriginCoord = MutableStateFlow<GeoPointModel?>(null)
    val routeOriginCoord: StateFlow<GeoPointModel?> = _routeOriginCoord.asStateFlow()

    private val _routeDestLabel = MutableStateFlow("")
    val routeDestLabel: StateFlow<String> = _routeDestLabel.asStateFlow()

    private val _routeDestCoord = MutableStateFlow<GeoPointModel?>(null)
    val routeDestCoord: StateFlow<GeoPointModel?> = _routeDestCoord.asStateFlow()

    private val _safeRoutesState = MutableStateFlow<UiState<List<SafeRouteOption>>>(UiState.Loading)
    val safeRoutesState: StateFlow<UiState<List<SafeRouteOption>>> = _safeRoutesState.asStateFlow()

    private val _selectedRouteId = MutableStateFlow<String?>(null)
    val selectedRouteId: StateFlow<String?> = _selectedRouteId.asStateFlow()

    private val _selectedGlowingZone = MutableStateFlow<GlowingSafeZone?>(null)
    val selectedGlowingZone: StateFlow<GlowingSafeZone?> = _selectedGlowingZone.asStateFlow()

    private val _towerSimulationPreview = MutableStateFlow(false)
    val towerSimulationPreview: StateFlow<Boolean> = _towerSimulationPreview.asStateFlow()

    private val _presenceMode = MutableStateFlow("woman_traveler")
    val presenceMode: StateFlow<String> = _presenceMode.asStateFlow()

    private val _routeAiVerdictState = MutableStateFlow<AiTaskState<String>>(AiTaskState.Idle)
    val routeAiVerdictState: StateFlow<AiTaskState<String>> = _routeAiVerdictState.asStateFlow()

    private val _placeSearchResults = MutableStateFlow<List<GeocodedPlace>>(emptyList())
    val placeSearchResults: StateFlow<List<GeocodedPlace>> = _placeSearchResults.asStateFlow()

    private val _placeSearching = MutableStateFlow(false)
    val placeSearching: StateFlow<Boolean> = _placeSearching.asStateFlow()

    private val _routeTravelMode = MutableStateFlow(RouteTravelMode.DRIVING)
    val routeTravelMode: StateFlow<RouteTravelMode> = _routeTravelMode.asStateFlow()

    private val _selectedRouteStrategy = MutableStateFlow(RouteStrategy.SAFEST)
    val selectedRouteStrategy: StateFlow<RouteStrategy> = _selectedRouteStrategy.asStateFlow()

    private val _mapLayerType = MutableStateFlow(MapLayerType.NORMAL)
    val mapLayerType: StateFlow<MapLayerType> = _mapLayerType.asStateFlow()

    private val _trafficLayerEnabled = MutableStateFlow(true)
    val trafficLayerEnabled: StateFlow<Boolean> = _trafficLayerEnabled.asStateFlow()

    private val _pinDropMode = MutableStateFlow(MapPinDropMode.NONE)
    val pinDropMode: StateFlow<MapPinDropMode> = _pinDropMode.asStateFlow()

    private val _focusedStepCoord = MutableStateFlow<GeoPointModel?>(null)
    val focusedStepCoord: StateFlow<GeoPointModel?> = _focusedStepCoord.asStateFlow()

    private val _routingSourceBadge = MutableStateFlow("OpenStreetMap")
    val routingSourceBadge: StateFlow<String> = _routingSourceBadge.asStateFlow()

    private val _chimeSoundEnabled = MutableStateFlow(true)
    val chimeSoundEnabled: StateFlow<Boolean> = _chimeSoundEnabled.asStateFlow()

    private val _cachedRawRoutes = MutableStateFlow<List<RawRoadRoute>>(emptyList())
    private val _cachedFamilyPois = MutableStateFlow<List<FamilyPoiNode>>(emptyList())

    val liveNetworkSnapshot: StateFlow<LocalNetworkActivitySnapshot> =
        (networkMonitor?.observeNetworkActivity() ?: flowOf(LocalNetworkActivitySnapshot()))
            .stateIn(
                scope = viewModelScope,
                started = SharingStarted.WhileSubscribed(STOP_TIMEOUT_MS),
                initialValue = networkMonitor?.sampleCurrentSnapshot() ?: LocalNetworkActivitySnapshot()
            )

    private val _designatedGlowingZones = MutableStateFlow<List<GlowingSafeZone>>(emptyList())
    val designatedGlowingZones: StateFlow<List<GlowingSafeZone>> = _designatedGlowingZones.asStateFlow()

    val activeEnteredSafeZone: StateFlow<GlowingSafeZone?> =
        combine(_routeOriginCoord, _designatedGlowingZones) { origin, zones ->
            SafeRouteScoringEngine.findEnteredGlowingSafeZone(origin, zones)
        }.stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(STOP_TIMEOUT_MS),
            initialValue = null
        )

    val isSharingAreaPresence: StateFlow<Boolean> =
        areaPresenceState.map { state ->
            (state as? UiState.Success)?.data.orEmpty().any { it.userId == currentUserId && it.active }
        }.stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(STOP_TIMEOUT_MS),
            initialValue = false
        )

    val tripsState: StateFlow<UiState<List<Trip>>> =
        repository.observeTrips(currentUserId)
            .toUiState("Trips", "Could not load trips.")

    val companionsState: StateFlow<UiState<List<CompanionProfile>>> =
        repository.observeCompanions(currentUserId)
            .toUiState("Companions", "Could not load companion directory.")

    val companionConnectionsState: StateFlow<UiState<List<CompanionConnection>>> =
        repository.observeCompanionConnections(currentUserId)
            .toUiState("CompanionConnections", "Could not load companion connections.")

    val bookingsState: StateFlow<UiState<List<Booking>>> =
        repository.observeBookings(currentUserId)
            .toUiState("Bookings", "Could not load bookings.")

    val sosEventsState: StateFlow<UiState<List<SosEvent>>> =
        repository.observeUserSosEvents(currentUserId)
            .toUiState("SosEvents", "Could not load SOS log.")

    val adminSosEventsState: StateFlow<UiState<List<SosEvent>>> =
        (if (isAdmin) repository.observeAllSosEventsForAdmin(currentUserId) else flowOf(emptyList()))
            .toUiState("AdminSos", "Could not load admin SOS queue.")

    val subscriptionState: StateFlow<UiState<SubscriptionRecord?>> =
        repository.observeSubscription(currentUserId)
            .toUiState("Subscription", "Could not load subscription status.")

    val grievancesState: StateFlow<UiState<List<GrievanceTicket>>> =
        repository.observeGrievances(currentUserId)
            .toUiState("Grievances", "Could not load grievance tickets.")

    val communityRoomsState: StateFlow<UiState<List<CommunityRoom>>> =
        repository.observeCommunityRooms(currentUserId)
            .toUiState("CommunityRooms", "Could not load Women's Community circles.")

    private val _activeCommunityRoomId = MutableStateFlow<String?>(null)
    val activeCommunityRoomId: StateFlow<String?> = _activeCommunityRoomId.asStateFlow()

    @OptIn(ExperimentalCoroutinesApi::class)
    val activeRoomMessagesState: StateFlow<UiState<List<CommunityMessage>>> =
        _activeCommunityRoomId.flatMapLatest { roomId ->
            if (roomId.isNullOrBlank()) {
                flowOf(emptyList())
            } else {
                repository.observeCommunityMessages(currentUserId, roomId)
            }
        }.toUiState("CommunityMessages", "Could not load community messages.")

    // --- PRIVATE E2EE 1-ON-1 DIRECT MESSAGING STATE ---

    val verifiedPublicKeysState: StateFlow<UiState<List<UserPublicKey>>> =
        repository.observeVerifiedPublicKeys(currentUserId)
            .toUiState("PublicKeys", "Could not load verified E2EE directory.")

    private val rawDirectThreadsState: StateFlow<UiState<List<DirectThread>>> =
        repository.observeDirectThreads(currentUserId)
            .toUiState("DirectThreads", "Could not load encrypted direct chats.")

    val directThreadsState: StateFlow<UiState<List<DirectThreadSummary>>> =
        combine(rawDirectThreadsState, verifiedPublicKeysState) { threadsUi, keysUi ->
            val keyLookup = (keysUi as? UiState.Success)?.data.orEmpty().associateBy { it.userId }
            when (threadsUi) {
                is UiState.Loading -> UiState.Loading
                is UiState.Error -> UiState.Error(threadsUi.message)
                is UiState.Success -> UiState.Success(
                    threadsUi.data.map { thread ->
                        val peerUid = thread.participantUids.firstOrNull { it != currentUserId }.orEmpty()
                        val peerName = thread.participantNames[peerUid]
                            ?: keyLookup[peerUid]?.displayName
                            ?: "Verified Member"
                        val peerCity = thread.participantCities[peerUid]
                            ?: keyLookup[peerUid]?.city
                            ?: "India"
                        val peerPub = thread.participantPublicKeys[peerUid]
                            ?: keyLookup[peerUid]?.publicKeyX509
                            ?: ""
                        val preview = if (thread.lastCiphertext.isBlank()) {
                            "Encrypted chat started — say hello"
                        } else {
                            val decrypted = e2eeCrypto.decryptMessage(
                                ownUid = currentUserId,
                                peerPublicKeyX509Base64 = peerPub,
                                threadId = thread.id,
                                senderUid = thread.lastSenderUid,
                                ciphertextBase64 = thread.lastCiphertext,
                                ivBase64 = thread.lastIv
                            )
                            decrypted ?: "Encrypted message"
                        }
                        DirectThreadSummary(
                            threadId = thread.id,
                            peerUid = peerUid,
                            peerName = peerName,
                            peerCity = peerCity,
                            peerPublicKeyX509 = peerPub,
                            lastDecryptedPreview = preview,
                            lastMessageAt = thread.lastMessageAt ?: thread.createdAt
                        )
                    }
                )
            }
        }.stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(STOP_TIMEOUT_MS),
            initialValue = UiState.Loading
        )

    private val _activeDirectThreadId = MutableStateFlow<String?>(null)
    val activeDirectThreadId: StateFlow<String?> = _activeDirectThreadId.asStateFlow()

    private val _activeDirectSession = MutableStateFlow<ActiveDirectSession?>(null)
    val activeDirectSession: StateFlow<ActiveDirectSession?> = _activeDirectSession.asStateFlow()

    @OptIn(ExperimentalCoroutinesApi::class)
    val activeDirectMessagesState: StateFlow<UiState<List<DecryptedDirectMessage>>> =
        combine(_activeDirectThreadId, _activeDirectSession) { threadId, session ->
            threadId to session
        }.flatMapLatest { (threadId, session) ->
            if (threadId.isNullOrBlank()) {
                flowOf(emptyList())
            } else {
                repository.observeDirectMessages(currentUserId, threadId).map { encryptedList ->
                    val peerPub = session?.peerPublicKeyX509.orEmpty()
                    encryptedList.map { msg ->
                        val plain = e2eeCrypto.decryptMessage(
                            ownUid = currentUserId,
                            peerPublicKeyX509Base64 = peerPub,
                            threadId = threadId,
                            senderUid = msg.senderUid,
                            ciphertextBase64 = msg.ciphertext,
                            ivBase64 = msg.iv
                        )
                        DecryptedDirectMessage(
                            id = msg.id,
                            threadId = msg.threadId,
                            senderUid = msg.senderUid,
                            senderName = msg.senderName,
                            plaintext = plain ?: "Encrypted on another device (key mismatch)",
                            decryptedSuccessfully = plain != null,
                            createdAt = msg.createdAt
                        )
                    }
                }
            }
        }.toUiState("DirectMessages", "Could not load encrypted messages.")

    private var lastPublishedPublicKeySignature: String? = null

    // --- UI Feedback & AI States ---
    private val _statusBanner = MutableStateFlow<String?>(null)
    val statusBanner: StateFlow<String?> = _statusBanner.asStateFlow()

    private val _selectedCity = MutableStateFlow("Jaipur")
    val selectedCity: StateFlow<String> = _selectedCity.asStateFlow()

    private val _groundedBriefState = MutableStateFlow<AiTaskState<GroundedSafetyBrief>>(AiTaskState.Idle)
    val groundedBriefState: StateFlow<AiTaskState<GroundedSafetyBrief>> = _groundedBriefState.asStateFlow()

    private val _voiceTranscribeState = MutableStateFlow<AiTaskState<VoiceTranscriptionResult>>(AiTaskState.Idle)
    val voiceTranscribeState: StateFlow<AiTaskState<VoiceTranscriptionResult>> = _voiceTranscribeState.asStateFlow()

    private val _classificationState = MutableStateFlow<AiTaskState<ReportClassification>>(AiTaskState.Idle)
    val classificationState: StateFlow<AiTaskState<ReportClassification>> = _classificationState.asStateFlow()

    private val _tripAuditState = MutableStateFlow<AiTaskState<String>>(AiTaskState.Idle)
    val tripAuditState: StateFlow<AiTaskState<String>> = _tripAuditState.asStateFlow()

    private val _tripCardState = MutableStateFlow<AiTaskState<Bitmap>>(AiTaskState.Idle)
    val tripCardState: StateFlow<AiTaskState<Bitmap>> = _tripCardState.asStateFlow()

    private val _selectedCardResolution = MutableStateFlow(TripCardResolution.RES_1K)
    val selectedCardResolution: StateFlow<TripCardResolution> = _selectedCardResolution.asStateFlow()

    private val _sharedTripLookupState = MutableStateFlow<AiTaskState<SharedTrip?>>(AiTaskState.Idle)
    val sharedTripLookupState: StateFlow<AiTaskState<SharedTrip?>> = _sharedTripLookupState.asStateFlow()

    private val _activeSosOverlay = MutableStateFlow<ActiveSosBannerState?>(null)
    val activeSosOverlay: StateFlow<ActiveSosBannerState?> = _activeSosOverlay.asStateFlow()

    private val _actionBusy = MutableStateFlow(false)
    val actionBusy: StateFlow<Boolean> = _actionBusy.asStateFlow()

    init {
        viewModelScope.launch {
            repository.seedInitialCatalogIfEmpty()
        }
        viewModelScope.launch {
            combine(isVerifiedForCommunity, userProfileState) { verified, profileUi ->
                verified to (profileUi as? UiState.Success)?.data
            }.collect { (verified, profile) ->
                if (verified && profile != null) {
                    ensureAndPublishOwnPublicKey(profile.displayName, profile.city)
                }
            }
        }
        // Re-score cached routes & designated safe areas live whenever network telemetry,
        // Simulation Preview toggle, opt-in community presence, or Firestore safety areas update.
        viewModelScope.launch {
            combine(
                liveNetworkSnapshot,
                _towerSimulationPreview,
                safetyAreasState,
                safetyReportsState,
                areaPresenceState
            ) { network, simEnabled, areasUi, reportsUi, presenceUi ->
                QuintSignal(
                    network = network,
                    simEnabled = simEnabled,
                    areas = (areasUi as? UiState.Success)?.data.orEmpty(),
                    reports = (reportsUi as? UiState.Success)?.data.orEmpty(),
                    presences = (presenceUi as? UiState.Success)?.data.orEmpty()
                )
            }.collect { signals ->
                recomputeSafetyScoresFromCache(signals)
            }
        }
    }

    private data class QuintSignal(
        val network: LocalNetworkActivitySnapshot,
        val simEnabled: Boolean,
        val areas: List<SafetyArea>,
        val reports: List<SafetyReport>,
        val presences: List<AreaPresence>
    )

    private fun recomputeSafetyScoresFromCache(signals: QuintSignal) {
        val city = _selectedCity.value
        val origin = _routeOriginCoord.value
        val pois = _cachedFamilyPois.value
        val rawRoutes = _cachedRawRoutes.value

        var activeRouteZones: List<GlowingSafeZone> = emptyList()
        if (rawRoutes.isNotEmpty()) {
            val rescored = SafeRouteScoringEngine.scoreAndSegmentRoutes(
                rawRoutes = rawRoutes,
                city = city,
                travelMode = _routeTravelMode.value,
                safetyAreas = signals.areas,
                safetyReports = signals.reports,
                activePresences = signals.presences,
                familyPois = pois,
                networkSnapshot = signals.network,
                includeSimulationPreview = signals.simEnabled,
                originCoord = origin
            )
            _safeRoutesState.value = UiState.Success(rescored)
            val currentSelected = rescored.firstOrNull { it.id == _selectedRouteId.value } ?: rescored.firstOrNull()
            if (currentSelected != null) {
                _selectedRouteId.value = currentSelected.id
                activeRouteZones = currentSelected.glowingZones
            }
        }

        val mergedZones = SafeRouteScoringEngine.detectDesignatedAndRouteGlowingZones(
            city = city,
            originCoord = origin,
            routeGlowingZones = activeRouteZones,
            safetyAreas = signals.areas,
            safetyReports = signals.reports,
            activePresences = signals.presences,
            familyPois = pois,
            networkSnapshot = signals.network,
            includeSimulationPreview = signals.simEnabled
        )
        _designatedGlowingZones.value = mergedZones
        // Keep currently inspected hotspot synchronized with updated live breakdown scores
        val openZoneId = _selectedGlowingZone.value?.id
        if (openZoneId != null) {
            _selectedGlowingZone.value = mergedZones.firstOrNull { it.id == openZoneId } ?: _selectedGlowingZone.value
        }
    }

    private suspend fun ensureAndPublishOwnPublicKey(displayName: String, city: String) {
        try {
            val localKey = e2eeCrypto.ensureIdentityKey(currentUserId)
            val signature = "${localKey.publicKeyX509Base64}|$displayName|$city"
            if (lastPublishedPublicKeySignature == signature) return
            repository.publishPublicKey(
                displayName = displayName,
                city = city,
                publicKeyX509 = localKey.publicKeyX509Base64,
                keyFingerprint = localKey.keyFingerprint
            ).onSuccess {
                lastPublishedPublicKeySignature = signature
            }
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Log.w(TAG, "Public key auto-publish skipped: ${e.message}")
        }
    }

    fun clearBanner() {
        _statusBanner.value = null
    }

    fun selectCity(city: String) {
        _selectedCity.value = city
        _groundedBriefState.value = AiTaskState.Idle
    }

    fun setTripCardResolution(resolution: TripCardResolution) {
        _selectedCardResolution.value = resolution
    }

    fun resetVoiceAndClassification() {
        _voiceTranscribeState.value = AiTaskState.Idle
        _classificationState.value = AiTaskState.Idle
    }

    fun resetTripAiStates() {
        _tripAuditState.value = AiTaskState.Idle
        _tripCardState.value = AiTaskState.Idle
    }

    fun decryptForCurrentUser(enc: String): String =
        CryptoVault.decrypt(enc, currentUserId)

    fun isSafeHerPlusActive(): Boolean {
        val sub = (subscriptionState.value as? UiState.Success)?.data
        return sub?.plan == "safeher_plus" && sub.status == "active"
    }

    // --- ONBOARDING & PRIVACY ---

    fun completeOnboarding(
        displayName: String,
        city: String,
        phone: String,
        emergencyName: String,
        emergencyPhone: String,
        consents: Set<String>
    ) {
        viewModelScope.launch {
            _actionBusy.value = true
            val result = repository.completeOnboarding(
                displayName = displayName,
                city = city,
                userPhone = phone,
                emergencyContactName = emergencyName,
                emergencyContactPhone = emergencyPhone,
                consentedPurposes = consents
            )
            _actionBusy.value = false
            result.onSuccess {
                _selectedCity.value = city
                _statusBanner.value = "Welcome to SafeHer Travel! Your DPDP consents are securely recorded."
            }.onFailure {
                _statusBanner.value = it.localizedMessage ?: "Onboarding failed. Please check all fields."
            }
        }
    }

    fun withdrawConsent(purposeCode: String) {
        viewModelScope.launch {
            repository.withdrawConsent(purposeCode)
                .onSuccess { _statusBanner.value = "Consent withdrawn for $purposeCode. Audit trail updated." }
                .onFailure { _statusBanner.value = it.localizedMessage ?: "Could not withdraw consent." }
        }
    }

    fun scheduleAccountDeletion() {
        viewModelScope.launch {
            repository.scheduleSoftAccountDeletion()
                .onSuccess { _statusBanner.value = "Account deletion scheduled with a 30-day DPDP grace period." }
                .onFailure { _statusBanner.value = it.localizedMessage ?: "Could not schedule deletion." }
        }
    }

    fun submitGrievance(subject: String, details: String, onSuccess: () -> Unit) {
        viewModelScope.launch {
            _actionBusy.value = true
            val res = repository.submitGrievanceTicket(subject, details)
            _actionBusy.value = false
            res.onSuccess {
                _statusBanner.value = "Grievance ticket logged for our DPDP Grievance Officer."
                onSuccess()
            }.onFailure {
                _statusBanner.value = it.localizedMessage ?: "Please provide a valid subject and details."
            }
        }
    }

    fun buildDpdpExportJson(): String {
        val profile = (userProfileState.value as? UiState.Success)?.data
        val consents = (consentRecordsState.value as? UiState.Success)?.data.orEmpty()
        val trips = (tripsState.value as? UiState.Success)?.data.orEmpty()
        val myReports = (safetyReportsState.value as? UiState.Success)?.data.orEmpty()
            .filter { it.userId == currentUserId }
        val sos = (sosEventsState.value as? UiState.Success)?.data.orEmpty()

        val root = JSONObject().apply {
            put("exportedAt", System.currentTimeMillis())
            put("dpdpComplianceNotice", "SafeHer Travel India DPDP Act Data Export")
            put("profile", JSONObject().apply {
                put("userId", currentUserId)
                put("displayName", profile?.displayName.orEmpty())
                put("city", profile?.city.orEmpty())
                put("emergencyContactName", profile?.emergencyContactName.orEmpty())
                put("consentVersion", profile?.consentVersion.orEmpty())
            })
            put("consentRecords", JSONArray().apply {
                consents.forEach { c ->
                    put(JSONObject().apply {
                        put("purposeCode", c.purposeCode)
                        put("legalBasis", c.legalBasis)
                        put("noticeVersion", c.noticeVersion)
                        put("withdrawn", c.withdrawnAt != null)
                    })
                }
            })
            put("trips", JSONArray().apply {
                trips.forEach { t ->
                    put(JSONObject().apply {
                        put("title", t.title)
                        put("city", t.city)
                        put("status", t.status)
                        put("startDate", t.startDate)
                        put("endDate", t.endDate)
                    })
                }
            })
            put("submittedSafetyReportsCount", myReports.size)
            put("sosEventsCount", sos.size)
        }
        return root.toString(2)
    }

    // --- SAFETY INTEL & GEMINI GROUNDING / VOICE ---

    fun fetchGroundedSafetyBrief(city: String, area: SafetyArea?) {
        viewModelScope.launch {
            _groundedBriefState.value = AiTaskState.Loading
            val lat = area?.latitude ?: 26.9124
            val lng = area?.longitude ?: 75.7873
            val result = aiService.fetchGroundedSafetyBrief(city, area?.areaName, lat, lng)
            _groundedBriefState.value = result.fold(
                onSuccess = { AiTaskState.Success(it) },
                onFailure = { AiTaskState.Error(it.localizedMessage ?: "Live safety brief failed.") }
            )
        }
    }

    fun transcribeVoiceReport(audioBytes: ByteArray) {
        viewModelScope.launch {
            _voiceTranscribeState.value = AiTaskState.Loading
            val result = aiService.transcribeVoiceReport(audioBytes)
            _voiceTranscribeState.value = result.fold(
                onSuccess = { AiTaskState.Success(it) },
                onFailure = { AiTaskState.Error(it.localizedMessage ?: "Audio transcription failed.") }
            )
        }
    }

    fun classifyReportWithAi(description: String, city: String) {
        viewModelScope.launch {
            _classificationState.value = AiTaskState.Loading
            val result = aiService.classifySafetyReport(description, city)
            _classificationState.value = result.fold(
                onSuccess = { AiTaskState.Success(it) },
                onFailure = { AiTaskState.Error(it.localizedMessage ?: "AI classification failed.") }
            )
        }
    }

    fun submitSafetyReport(
        area: SafetyArea,
        reportType: String,
        severity: Int,
        description: String,
        aiNote: String?,
        lat: Double,
        lng: Double,
        onSuccess: () -> Unit
    ) {
        viewModelScope.launch {
            _actionBusy.value = true
            val res = repository.submitSafetyReport(area, reportType, severity, description, aiNote, lat, lng)
            _actionBusy.value = false
            res.onSuccess {
                _statusBanner.value = "Encrypted safety report submitted for ${area.areaName}."
                resetVoiceAndClassification()
                onSuccess()
            }.onFailure {
                _statusBanner.value = it.localizedMessage ?: "Failed to submit report."
            }
        }
    }

    // --- TRIPS, LIVE CHECK-IN & GEMINI DEEP THINKING / IMAGE GEN ---

    fun createTrip(
        title: String,
        city: String,
        startDate: String,
        endDate: String,
        intervalHours: Int,
        onSuccess: () -> Unit
    ) {
        val profile = (userProfileState.value as? UiState.Success)?.data
        viewModelScope.launch {
            _actionBusy.value = true
            val res = repository.createTrip(
                title = title,
                city = city,
                startDate = startDate,
                endDate = endDate,
                checkinIntervalHours = intervalHours,
                emergencyContactName = profile?.emergencyContactName.orEmpty(),
                emergencyContactEnc = profile?.emergencyContactEnc.orEmpty()
            )
            _actionBusy.value = false
            res.onSuccess {
                _statusBanner.value = "Trip '$title' planned with $intervalHours-hour check-ins."
                onSuccess()
            }.onFailure {
                _statusBanner.value = it.localizedMessage ?: "Failed to create trip."
            }
        }
    }

    fun startTrip(trip: Trip) {
        val name = (userProfileState.value as? UiState.Success)?.data?.displayName.orEmpty()
        viewModelScope.launch {
            repository.updateTripStatus(trip, "active", name, "Trip started — live check-in active")
                .onSuccess { _statusBanner.value = "Live check-in started for ${trip.title}." }
                .onFailure { _statusBanner.value = it.localizedMessage ?: "Could not start trip." }
        }
    }

    fun completeTrip(trip: Trip) {
        val name = (userProfileState.value as? UiState.Success)?.data?.displayName.orEmpty()
        viewModelScope.launch {
            repository.updateTripStatus(trip, "completed", name, "Trip completed safely")
                .onSuccess { _statusBanner.value = "Marked ${trip.title} as safely completed." }
                .onFailure { _statusBanner.value = it.localizedMessage ?: "Could not complete trip." }
        }
    }

    fun checkInSafe(trip: Trip) {
        val name = (userProfileState.value as? UiState.Success)?.data?.displayName.orEmpty()
        viewModelScope.launch {
            repository.recordCheckInSafe(trip, name)
                .onSuccess { _statusBanner.value = "Check-in logged! Next reminder in ${trip.checkinIntervalHours}h." }
                .onFailure { _statusBanner.value = it.localizedMessage ?: "Check-in failed." }
        }
    }

    fun publishShareLink(trip: Trip, onReady: (String) -> Unit) {
        val name = (userProfileState.value as? UiState.Success)?.data?.displayName.orEmpty()
        viewModelScope.launch {
            repository.publishSharedTripProjection(trip, name, currentUserId)
                .onSuccess { onReady(trip.shareToken) }
                .onFailure { _statusBanner.value = it.localizedMessage ?: "Could not publish share token." }
        }
    }

    fun lookupSharedTrip(token: String) {
        viewModelScope.launch {
            _sharedTripLookupState.value = AiTaskState.Loading
            val res = repository.lookupSharedTripByToken(token)
            _sharedTripLookupState.value = res.fold(
                onSuccess = { AiTaskState.Success(it) },
                onFailure = { AiTaskState.Error(it.localizedMessage ?: "Share token lookup failed.") }
            )
        }
    }

    fun runDeepTripSafetyAudit(trip: Trip) {
        viewModelScope.launch {
            _tripAuditState.value = AiTaskState.Loading
            var finalOutput = ""
            try {
                aiService.streamDeepTripSafetyAudit(
                    title = trip.title,
                    city = trip.city,
                    startDate = trip.startDate,
                    endDate = trip.endDate,
                    checkinIntervalHours = trip.checkinIntervalHours
                ).collect { accumulated ->
                    finalOutput = accumulated
                    _tripAuditState.value = AiTaskState.Streaming(accumulated)
                }
                if (finalOutput.isNotBlank()) {
                    _tripAuditState.value = AiTaskState.Success(finalOutput)
                    if (trip.status != "completed") {
                        repository.saveTripAiAudit(trip.id, finalOutput)
                    }
                } else {
                    _tripAuditState.value = AiTaskState.Error("Deep safety audit returned no text.")
                }
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                Log.e(TAG, "Deep trip audit error", e)
                _tripAuditState.value = AiTaskState.Error(e.localizedMessage ?: "Deep thinking audit failed.")
            }
        }
    }

    fun generateTripVisualCard(trip: Trip) {
        viewModelScope.launch {
            _tripCardState.value = AiTaskState.Loading
            val res = aiService.generateTripVisualCard(
                tripTitle = trip.title,
                city = trip.city,
                dateRange = "${trip.startDate} → ${trip.endDate}",
                resolution = _selectedCardResolution.value
            )
            _tripCardState.value = res.fold(
                onSuccess = { AiTaskState.Success(it) },
                onFailure = { AiTaskState.Error(it.localizedMessage ?: "Visual card generation failed.") }
            )
        }
    }

    // --- COMPANIONS & BOOKINGS ---

    fun requestCompanionBooking(
        trip: Trip?,
        companion: CompanionProfile,
        date: String,
        durationHours: Int,
        notes: String,
        onCreated: (Booking) -> Unit
    ) {
        viewModelScope.launch {
            _actionBusy.value = true
            val res = repository.createBookingRequest(
                tripId = trip?.id.orEmpty(),
                tripTitle = trip?.title ?: "Direct ${companion.city} Session",
                companion = companion,
                bookingDate = date,
                durationHours = durationHours,
                notes = notes
            )
            _actionBusy.value = false
            res.onSuccess { booking ->
                _statusBanner.value = "Booking request created with ₹0 platform fee. Free direct UPI ready."
                onCreated(booking)
            }.onFailure {
                _statusBanner.value = it.localizedMessage ?: "Booking request failed."
            }
        }
    }

    fun confirmBookingPayment(bookingId: String) {
        viewModelScope.launch {
            repository.markBookingConfirmed(bookingId)
                .onSuccess { _statusBanner.value = "Booking confirmed! Share confirmation with your companion." }
                .onFailure { _statusBanner.value = it.localizedMessage ?: "Could not confirm booking." }
        }
    }

    fun applyAsCompanion(
        bio: String,
        city: String,
        languagesCsv: String,
        specialtiesCsv: String,
        hourlyRate: Int,
        onSuccess: () -> Unit
    ) {
        val name = (userProfileState.value as? UiState.Success)?.data?.displayName ?: "Traveler"
        viewModelScope.launch {
            _actionBusy.value = true
            val langs = languagesCsv.split(",").map { it.trim() }.filter { it.isNotBlank() }
            val specs = specialtiesCsv.split(",").map { it.trim() }.filter { it.isNotBlank() }
            val res = repository.applyAsCompanion(name, city, bio, langs, specs, hourlyRate)
            _actionBusy.value = false
            res.onSuccess {
                _statusBanner.value = "Companion verification application submitted for Admin review."
                onSuccess()
            }.onFailure {
                _statusBanner.value = it.localizedMessage ?: "Application failed."
            }
        }
    }

    fun requestCompanionConnection(
        companion: CompanionProfile,
        note: String,
        onSent: () -> Unit = {}
    ) {
        val requesterName = (userProfileState.value as? UiState.Success)?.data?.displayName
            ?.ifBlank { "SafeHer Traveler" } ?: "SafeHer Traveler"
        viewModelScope.launch {
            _actionBusy.value = true
            val res = repository.sendCompanionConnectionRequest(
                companion = companion,
                requesterName = requesterName,
                note = note
            )
            _actionBusy.value = false
            res.onSuccess {
                _statusBanner.value = "Connection request sent to ${companion.displayName}!"
                onSent()
            }.onFailure {
                _statusBanner.value = it.localizedMessage ?: "Could not send connection request."
            }
        }
    }

    fun respondToCompanionConnection(connection: CompanionConnection, accept: Boolean) {
        viewModelScope.launch {
            _actionBusy.value = true
            val res = repository.respondToCompanionConnection(connection.id, accept)
            _actionBusy.value = false
            res.onSuccess {
                _statusBanner.value = if (accept) {
                    "Connected with ${connection.requesterName}! You can now open E2EE chat."
                } else {
                    "Declined connection request from ${connection.requesterName}."
                }
            }.onFailure {
                _statusBanner.value = it.localizedMessage ?: "Could not update connection request."
            }
        }
    }

    fun cancelCompanionConnection(connectionId: String, companionName: String) {
        viewModelScope.launch {
            _actionBusy.value = true
            val res = repository.cancelCompanionConnection(connectionId)
            _actionBusy.value = false
            res.onSuccess {
                _statusBanner.value = "Cancelled pending connection request to $companionName."
            }.onFailure {
                _statusBanner.value = it.localizedMessage ?: "Could not cancel connection request."
            }
        }
    }

    // --- GLOBAL 3-SECOND HOLD SOS ---

    fun triggerSos(lat: Double, lng: Double, locationLabel: String) {
        val profile = (userProfileState.value as? UiState.Success)?.data
        val activeTrip = (tripsState.value as? UiState.Success)?.data?.firstOrNull { it.status == "active" }
        val decryptedPhone = profile?.emergencyContactEnc?.let { decryptForCurrentUser(it) }.orEmpty()
        val emergencyName = profile?.emergencyContactName?.ifBlank { "Emergency Contact" } ?: "Emergency Contact"
        val userName = profile?.displayName?.ifBlank { "SafeHer Traveler" } ?: "SafeHer Traveler"

        viewModelScope.launch {
            val res = repository.triggerSosEvent(
                userName = userName,
                activeTripId = activeTrip?.id,
                lat = lat,
                lng = lng,
                locationLabel = locationLabel
            )
            res.onSuccess { sosId ->
                _activeSosOverlay.value = ActiveSosBannerState(
                    sosId = sosId,
                    latitude = lat,
                    longitude = lng,
                    locationLabel = locationLabel,
                    emergencyPhone = decryptedPhone,
                    emergencyName = emergencyName,
                    escalationLog = listOf("SOS event recorded ($locationLabel)")
                )
            }.onFailure {
                _statusBanner.value = it.localizedMessage ?: "SOS cloud log failed — use SMS/WhatsApp directly."
            }
        }
    }

    fun cancelActiveSos() {
        val current = _activeSosOverlay.value ?: return
        viewModelScope.launch {
            repository.updateSosEventStatus(
                sosId = current.sosId,
                newStatus = "cancelled",
                currentLog = current.escalationLog,
                note = "Cancelled by traveler during 10-second safety window"
            )
            _activeSosOverlay.value = null
            _statusBanner.value = "SOS alert cancelled safely."
        }
    }

    fun dismissSosOverlay(channelNote: String) {
        val current = _activeSosOverlay.value ?: return
        viewModelScope.launch {
            repository.updateSosEventStatus(
                sosId = current.sosId,
                newStatus = "open",
                currentLog = current.escalationLog,
                note = channelNote
            )
            _activeSosOverlay.value = null
            _statusBanner.value = "SOS remains open in cloud log. $channelNote"
        }
    }

    // --- BILLING & ADMIN OPS ---

    fun toggleSafeHerPlus(activate: Boolean) {
        viewModelScope.launch {
            _actionBusy.value = true
            val res = repository.updateSubscriptionPlan(activate)
            _actionBusy.value = false
            res.onSuccess {
                _statusBanner.value = if (activate) "SafeHer Community Plus activated at ₹0/month!"
                else "Switched back to Standard Free mode."
            }.onFailure {
                _statusBanner.value = it.localizedMessage ?: "Could not update subscription."
            }
        }
    }

    fun adminUpdateCompanion(companionId: String, status: String) {
        viewModelScope.launch {
            repository.adminSetCompanionStatus(companionId, status)
                .onSuccess { _statusBanner.value = "Companion status updated to $status." }
                .onFailure { _statusBanner.value = it.localizedMessage ?: "Admin action failed." }
        }
    }

    fun adminVerifyReport(report: SafetyReport) {
        val areas = (safetyAreasState.value as? UiState.Success)?.data.orEmpty()
        val currentScore = areas.firstOrNull { it.id == report.areaId }?.safetyScore ?: 80L
        viewModelScope.launch {
            repository.adminVerifySafetyReport(report, currentScore)
                .onSuccess { _statusBanner.value = "Report verified and ${report.areaName} safety score recalculated." }
                .onFailure { _statusBanner.value = it.localizedMessage ?: "Report verification failed." }
        }
    }

    fun adminResolveSos(sos: SosEvent) {
        viewModelScope.launch {
            repository.updateSosEventStatus(sos.id, "resolved", sos.escalationLog, "Resolved by SafeHer Admin Ops")
                .onSuccess { _statusBanner.value = "SOS event marked resolved." }
                .onFailure { _statusBanner.value = it.localizedMessage ?: "Could not resolve SOS." }
        }
    }

    // --- WOMEN'S TRUSTED COMMUNITY CHAT ---

    fun openCommunityRoom(roomId: String) {
        _activeCommunityRoomId.value = roomId
    }

    fun closeCommunityRoom() {
        _activeCommunityRoomId.value = null
    }

    fun createCommunityCircle(
        name: String,
        city: String,
        description: String,
        topicTag: String,
        onCreated: (String) -> Unit
    ) {
        if (!isVerifiedForCommunity.value) {
            _statusBanner.value = "Only verified members can create circles. Verify via Phone OTP or request verification."
            return
        }
        val profile = (userProfileState.value as? UiState.Success)?.data
        viewModelScope.launch {
            _actionBusy.value = true
            val res = repository.createCommunityRoom(
                name = name,
                city = city,
                description = description,
                topicTag = topicTag,
                creatorName = profile?.displayName.orEmpty()
            )
            _actionBusy.value = false
            res.onSuccess { newId ->
                _statusBanner.value = "Women's circle '$name' created! Registered sisters can join now."
                _activeCommunityRoomId.value = newId
                onCreated(newId)
            }.onFailure {
                _statusBanner.value = it.localizedMessage ?: "Could not create community circle."
            }
        }
    }

    fun requestCommunityVerification() {
        viewModelScope.launch {
            _actionBusy.value = true
            val res = repository.requestAccountVerification()
            _actionBusy.value = false
            res.onSuccess {
                _statusBanner.value = "Verification requested! A SafeHer Admin will approve your posting badge shortly."
            }.onFailure {
                _statusBanner.value = it.localizedMessage ?: "Could not submit verification request."
            }
        }
    }

    fun adminSetUserVerification(targetUid: String, status: String) {
        viewModelScope.launch {
            repository.adminSetUserVerificationStatus(targetUid, status)
                .onSuccess {
                    _statusBanner.value = if (status == "verified") "Member verified! Community posting unlocked."
                    else "Member verification updated to $status."
                }
                .onFailure { _statusBanner.value = it.localizedMessage ?: "Could not update member verification." }
        }
    }

    fun sendCommunityMessage(
        roomId: String,
        text: String,
        messageType: String = "text",
        onSent: () -> Unit = {}
    ) {
        if (!isVerifiedForCommunity.value) {
            _statusBanner.value = "Only verified members can post. Verify via Phone OTP or request verification."
            return
        }
        val profile = (userProfileState.value as? UiState.Success)?.data
        val senderName = profile?.displayName?.ifBlank { "SafeHer Sister" } ?: "SafeHer Sister"
        val senderCity = profile?.city?.ifBlank { _selectedCity.value } ?: _selectedCity.value

        viewModelScope.launch {
            val res = repository.sendCommunityMessage(
                roomId = roomId,
                senderName = senderName,
                senderCity = senderCity,
                senderTrusted = true,
                messageType = messageType,
                text = text
            )
            res.onSuccess { onSent() }
                .onFailure { _statusBanner.value = it.localizedMessage ?: "Failed to send message." }
        }
    }

    fun flagCommunityMessage(messageId: String) {
        viewModelScope.launch {
            repository.flagCommunityMessage(messageId)
                .onSuccess { _statusBanner.value = "Message reported for community safety review. Thank you." }
                .onFailure { _statusBanner.value = it.localizedMessage ?: "Could not report message." }
        }
    }

    fun deleteCommunityMessage(messageId: String) {
        viewModelScope.launch {
            repository.deleteCommunityMessage(messageId)
                .onSuccess { _statusBanner.value = "Message removed." }
                .onFailure { _statusBanner.value = it.localizedMessage ?: "Could not delete message." }
        }
    }

    // --- PRIVATE E2EE 1-ON-1 DIRECT MESSAGING ACTIONS ---

    fun startPrivateChatWithUser(
        peerUid: String,
        peerName: String,
        peerCity: String
    ) {
        if (peerUid == currentUserId) {
            _statusBanner.value = "That's your own verified profile."
            return
        }
        if (!isVerifiedForCommunity.value) {
            _statusBanner.value = "Only verified members can start private encrypted chats. Verify via Phone OTP or request review."
            return
        }
        val profile = (userProfileState.value as? UiState.Success)?.data
        val ownName = profile?.displayName?.ifBlank { "SafeHer Member" } ?: "SafeHer Member"
        val ownCity = profile?.city?.ifBlank { _selectedCity.value } ?: _selectedCity.value

        viewModelScope.launch {
            _actionBusy.value = true
            try {
                val ownKey = e2eeCrypto.ensureIdentityKey(currentUserId)
                ensureAndPublishOwnPublicKey(ownName, ownCity)

                // Prefer cached directory key, fallback to direct Firestore fetch
                val cachedPeerKey = (verifiedPublicKeysState.value as? UiState.Success)
                    ?.data?.firstOrNull { it.userId == peerUid }
                val peerKeyRecord = cachedPeerKey ?: repository.getPublicKeyForUser(peerUid).getOrNull()

                if (peerKeyRecord == null || peerKeyRecord.publicKeyX509.isBlank()) {
                    _actionBusy.value = false
                    _statusBanner.value = "$peerName hasn't activated E2EE keys yet. They'll unlock private chat once they open Community."
                    return@launch
                }

                val threadRes = repository.openOrCreateDirectThread(
                    ownName = ownName,
                    ownCity = ownCity,
                    ownPublicKeyX509 = ownKey.publicKeyX509Base64,
                    peerUid = peerUid,
                    peerName = peerKeyRecord.displayName.ifBlank { peerName },
                    peerCity = peerKeyRecord.city.ifBlank { peerCity },
                    peerPublicKeyX509 = peerKeyRecord.publicKeyX509
                )
                _actionBusy.value = false
                threadRes.onSuccess { thread ->
                    val resolvedPeerPub = thread.participantPublicKeys[peerUid] ?: peerKeyRecord.publicKeyX509
                    val resolvedPeerName = thread.participantNames[peerUid] ?: peerKeyRecord.displayName.ifBlank { peerName }
                    val resolvedPeerCity = thread.participantCities[peerUid] ?: peerKeyRecord.city.ifBlank { peerCity }
                    _activeDirectSession.value = ActiveDirectSession(
                        threadId = thread.id,
                        peerUid = peerUid,
                        peerName = resolvedPeerName,
                        peerCity = resolvedPeerCity,
                        ownPublicKeyX509 = ownKey.publicKeyX509Base64,
                        peerPublicKeyX509 = resolvedPeerPub,
                        ownKeyFingerprint = ownKey.keyFingerprint,
                        peerKeyFingerprint = e2eeCrypto.computeSingleKeyFingerprint(resolvedPeerPub),
                        safetyNumber = e2eeCrypto.computeSafetyNumber(ownKey.publicKeyX509Base64, resolvedPeerPub)
                    )
                    _activeDirectThreadId.value = thread.id
                }.onFailure {
                    _statusBanner.value = it.localizedMessage ?: "Could not open encrypted chat."
                }
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                _actionBusy.value = false
                _statusBanner.value = e.localizedMessage ?: "Could not initialize E2EE session."
            }
        }
    }

    fun openDirectThread(summary: DirectThreadSummary) {
        startPrivateChatWithUser(
            peerUid = summary.peerUid,
            peerName = summary.peerName,
            peerCity = summary.peerCity
        )
    }

    fun closeDirectThread() {
        _activeDirectThreadId.value = null
        _activeDirectSession.value = null
    }

    fun sendDirectMessage(plaintext: String, onSent: () -> Unit = {}) {
        val session = _activeDirectSession.value ?: return
        val clean = plaintext.trim()
        if (clean.isEmpty()) return
        if (!isVerifiedForCommunity.value) {
            _statusBanner.value = "Only verified members can send encrypted messages."
            return
        }
        val profile = (userProfileState.value as? UiState.Success)?.data
        val senderName = profile?.displayName?.ifBlank { "SafeHer Member" } ?: "SafeHer Member"
        val sortedParticipants = listOf(currentUserId, session.peerUid).sorted()

        viewModelScope.launch {
            try {
                val encrypted = e2eeCrypto.encryptMessage(
                    ownUid = currentUserId,
                    peerPublicKeyX509Base64 = session.peerPublicKeyX509,
                    threadId = session.threadId,
                    senderUid = currentUserId,
                    plaintext = clean
                )
                repository.sendEncryptedDirectMessage(
                    threadId = session.threadId,
                    participantUids = sortedParticipants,
                    senderName = senderName,
                    ciphertext = encrypted.ciphertextBase64,
                    iv = encrypted.ivBase64
                ).onSuccess {
                    onSent()
                }.onFailure {
                    _statusBanner.value = it.localizedMessage ?: "Could not send encrypted message."
                }
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                _statusBanner.value = e.localizedMessage ?: "Encryption error while sending message."
            }
        }
    }

    fun deleteDirectMessage(messageId: String) {
        val threadId = _activeDirectThreadId.value ?: return
        viewModelScope.launch {
            repository.deleteDirectMessage(threadId, messageId)
                .onSuccess { _statusBanner.value = "Encrypted message deleted." }
                .onFailure { _statusBanner.value = it.localizedMessage ?: "Could not delete message." }
        }
    }

    // --- SAFE HOME ROUTE MAP ACTIONS ---

    fun setSafetySubTab(index: Int) {
        _preferredSafetySubTab.value = index.coerceIn(0, 1)
    }

    fun prepareGoHomeRoute() {
        _preferredSafetySubTab.value = 0
        val profile = (userProfileState.value as? UiState.Success)?.data
        val city = profile?.city?.ifBlank { _selectedCity.value } ?: _selectedCity.value
        val hubs = OpenRouteSafetyService.defaultHubsForCity(city)

        if (_routeOriginCoord.value == null) {
            val defaultStart = hubs.firstOrNull() ?: GeocodedPlace("City Center, $city", "$city Center", 26.9124, 75.7873)
            _routeOriginLabel.value = defaultStart.shortLabel
            _routeOriginCoord.value = GeoPointModel(defaultStart.lat, defaultStart.lng)
        }

        val savedLat = profile?.homeLat
        val savedLng = profile?.homeLng
        val savedAddr = profile?.homeAddress.orEmpty()
        if (savedLat != null && savedLng != null && savedAddr.isNotBlank()) {
            _routeDestLabel.value = savedAddr
            _routeDestCoord.value = GeoPointModel(savedLat, savedLng)
        } else if (_routeDestCoord.value == null) {
            val defaultHome = hubs.getOrNull(1) ?: hubs.first()
            _routeDestLabel.value = "Home (${defaultHome.shortLabel})"
            _routeDestCoord.value = GeoPointModel(defaultHome.lat, defaultHome.lng)
        }

        computeSafeHomeRoutes()
    }

    fun updateRouteOrigin(label: String, coord: GeoPointModel) {
        _routeOriginLabel.value = label
        _routeOriginCoord.value = coord
        computeSafeHomeRoutes()
    }

    fun saveHomeDestination(place: GeocodedPlace, persistAsHome: Boolean = true) {
        _routeDestLabel.value = place.shortLabel
        _routeDestCoord.value = GeoPointModel(place.lat, place.lng)
        if (persistAsHome) {
            viewModelScope.launch {
                repository.saveUserHomeLocation(place.shortLabel, place.lat, place.lng)
                    .onSuccess { _statusBanner.value = "Home saved: ${place.shortLabel}" }
                    .onFailure { _statusBanner.value = it.localizedMessage ?: "Could not save Home address." }
            }
        }
        computeSafeHomeRoutes()
    }

    fun searchAddressPlaces(query: String) {
        val city = _selectedCity.value
        viewModelScope.launch {
            _placeSearching.value = true
            _placeSearchResults.value = routeService.geocodePlaces(query, city)
            _placeSearching.value = false
        }
    }

    fun setTravelMode(mode: RouteTravelMode) {
        if (_routeTravelMode.value == mode) return
        _routeTravelMode.value = mode
        _focusedStepCoord.value = null
        computeSafeHomeRoutes()
    }

    fun selectRouteStrategy(strategy: RouteStrategy) {
        _selectedRouteStrategy.value = strategy
        _focusedStepCoord.value = null
        val routes = (_safeRoutesState.value as? UiState.Success)?.data.orEmpty()
        val match = when (strategy) {
            RouteStrategy.SAFEST -> routes.firstOrNull { it.isRecommendedSafest } ?: routes.maxByOrNull { it.overallSafetyScore }
            RouteStrategy.SHORTEST -> routes.firstOrNull { it.isShortest } ?: routes.minByOrNull { it.totalDistanceKm }
            RouteStrategy.FASTEST -> routes.firstOrNull { it.isFastest } ?: routes.minByOrNull { it.estimatedMinutes }
        }
        if (match != null) {
            _selectedRouteId.value = match.id
            _selectedGlowingZone.value = null
            _routeAiVerdictState.value = AiTaskState.Idle
        }
    }

    fun setMapLayerType(layer: MapLayerType) {
        _mapLayerType.value = layer
    }

    fun toggleTrafficLayer() {
        _trafficLayerEnabled.value = !_trafficLayerEnabled.value
    }

    fun setPinDropMode(mode: MapPinDropMode) {
        _pinDropMode.value = if (_pinDropMode.value == mode) MapPinDropMode.NONE else mode
    }

    fun focusNavigationStep(coord: GeoPointModel?) {
        _focusedStepCoord.value = coord
    }

    fun swapOriginAndDestination() {
        val prevOriginCoord = _routeOriginCoord.value ?: return
        val prevDestCoord = _routeDestCoord.value ?: return
        val prevOriginLabel = _routeOriginLabel.value
        val prevDestLabel = _routeDestLabel.value.ifBlank { "Home" }
        _routeOriginCoord.value = prevDestCoord
        _routeOriginLabel.value = prevDestLabel
        _routeDestCoord.value = prevOriginCoord
        _routeDestLabel.value = prevOriginLabel
        _focusedStepCoord.value = null
        computeSafeHomeRoutes()
    }

    fun handleMapTapPin(coord: GeoPointModel) {
        val activeMode = _pinDropMode.value
        val targetMode = if (activeMode == MapPinDropMode.NONE) MapPinDropMode.PICK_DESTINATION else activeMode
        _pinDropMode.value = MapPinDropMode.NONE
        _focusedStepCoord.value = null

        val city = _selectedCity.value
        viewModelScope.launch {
            val resolvedName = routeService.reverseGeocode(coord, city)
            if (targetMode == MapPinDropMode.PICK_ORIGIN) {
                _routeOriginLabel.value = resolvedName
                _routeOriginCoord.value = coord
                _statusBanner.value = "Start pin placed: $resolvedName"
            } else {
                _routeDestLabel.value = resolvedName
                _routeDestCoord.value = coord
                _statusBanner.value = "Destination pin placed: $resolvedName"
            }
            computeSafeHomeRoutes()
        }
    }

    fun computeSafeHomeRoutes() {
        val city = _selectedCity.value
        val mode = _routeTravelMode.value
        val hubs = OpenRouteSafetyService.defaultHubsForCity(city)
        val origin = _routeOriginCoord.value ?: hubs.first().let { GeoPointModel(it.lat, it.lng) }.also {
            _routeOriginCoord.value = it
            _routeOriginLabel.value = hubs.first().shortLabel
        }
        val dest = _routeDestCoord.value ?: run {
            val profile = (userProfileState.value as? UiState.Success)?.data
            val savedLat = profile?.homeLat
            val savedLng = profile?.homeLng
            if (savedLat != null && savedLng != null && profile.homeAddress.isNotBlank()) {
                _routeDestLabel.value = profile.homeAddress
                GeoPointModel(savedLat, savedLng)
            } else {
                val fallback = hubs.getOrNull(1) ?: hubs.first()
                _routeDestLabel.value = "Home (${fallback.shortLabel})"
                GeoPointModel(fallback.lat, fallback.lng)
            }
        }.also { _routeDestCoord.value = it }

        viewModelScope.launch {
            _safeRoutesState.value = UiState.Loading
            _routeAiVerdictState.value = AiTaskState.Idle
            _focusedStepCoord.value = null
            try {
                val fetchResult = routeService.fetchRealRoutes(origin, dest, mode)
                _routingSourceBadge.value = fetchResult.sourceBadge
                val familyPois = routeService.fetchFamilySafePois(origin, dest)
                _cachedRawRoutes.value = fetchResult.routes
                _cachedFamilyPois.value = familyPois

                val areas = (safetyAreasState.value as? UiState.Success)?.data.orEmpty()
                val reports = (safetyReportsState.value as? UiState.Success)?.data.orEmpty()
                val presences = (areaPresenceState.value as? UiState.Success)?.data.orEmpty()
                val network = liveNetworkSnapshot.value
                val simEnabled = _towerSimulationPreview.value

                val scored = SafeRouteScoringEngine.scoreAndSegmentRoutes(
                    rawRoutes = fetchResult.routes,
                    city = city,
                    travelMode = mode,
                    safetyAreas = areas,
                    safetyReports = reports,
                    activePresences = presences,
                    familyPois = familyPois,
                    networkSnapshot = network,
                    includeSimulationPreview = simEnabled,
                    originCoord = origin
                )
                _safeRoutesState.value = UiState.Success(scored)
                val desiredStrategy = _selectedRouteStrategy.value
                val targetRoute = when (desiredStrategy) {
                    RouteStrategy.SAFEST -> scored.firstOrNull { it.isRecommendedSafest }
                    RouteStrategy.SHORTEST -> scored.firstOrNull { it.isShortest }
                    RouteStrategy.FASTEST -> scored.firstOrNull { it.isFastest }
                } ?: scored.firstOrNull()
                _selectedRouteId.value = targetRoute?.id
                _selectedGlowingZone.value = null

                _designatedGlowingZones.value = SafeRouteScoringEngine.detectDesignatedAndRouteGlowingZones(
                    city = city,
                    originCoord = origin,
                    routeGlowingZones = targetRoute?.glowingZones.orEmpty(),
                    safetyAreas = areas,
                    safetyReports = reports,
                    activePresences = presences,
                    familyPois = familyPois,
                    networkSnapshot = network,
                    includeSimulationPreview = simEnabled
                )
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                Log.e(TAG, "Safe route computation failed", e)
                _safeRoutesState.value = UiState.Error(e.localizedMessage ?: "Could not calculate safe routes.")
            }
        }
    }

    fun selectSafeRoute(routeId: String) {
        _selectedRouteId.value = routeId
        _selectedGlowingZone.value = null
        _focusedStepCoord.value = null
        _routeAiVerdictState.value = AiTaskState.Idle
        val route = (_safeRoutesState.value as? UiState.Success)?.data?.firstOrNull { it.id == routeId }
        if (route != null) {
            if (route.strategies.isNotEmpty()) {
                _selectedRouteStrategy.value = route.strategies.first()
            }
            _designatedGlowingZones.value = SafeRouteScoringEngine.detectDesignatedAndRouteGlowingZones(
                city = _selectedCity.value,
                originCoord = _routeOriginCoord.value,
                routeGlowingZones = route.glowingZones,
                safetyAreas = (safetyAreasState.value as? UiState.Success)?.data.orEmpty(),
                safetyReports = (safetyReportsState.value as? UiState.Success)?.data.orEmpty(),
                activePresences = (areaPresenceState.value as? UiState.Success)?.data.orEmpty(),
                familyPois = _cachedFamilyPois.value,
                networkSnapshot = liveNetworkSnapshot.value,
                includeSimulationPreview = _towerSimulationPreview.value
            )
        }
    }

    fun selectGlowingZone(zone: GlowingSafeZone?) {
        _selectedGlowingZone.value = zone
        if (zone != null) {
            _focusedStepCoord.value = zone.coordinate
        }
    }

    fun routeToGlowingZone(zone: GlowingSafeZone) {
        _routeDestLabel.value = zone.name
        _routeDestCoord.value = zone.coordinate
        _selectedGlowingZone.value = null
        _statusBanner.value = "Routing to glowing safe sanctuary: ${zone.name}"
        computeSafeHomeRoutes()
    }

    fun toggleChimeSound() {
        val next = !_chimeSoundEnabled.value
        _chimeSoundEnabled.value = next
        _statusBanner.value = if (next) {
            "Safe-zone chime & gentle haptic enabled."
        } else {
            "Safe-zone chime muted (gentle haptic remains active)."
        }
    }

    fun toggleTowerSimulationPreview() {
        val next = !_towerSimulationPreview.value
        _towerSimulationPreview.value = next
        _statusBanner.value = if (next) {
            "Safety Simulation Preview enabled — sector phone & family ratios blended into live preview."
        } else {
            "Safety Simulation Preview turned off — scoring uses verified live device & community signals only."
        }
    }

    fun toggleAreaPresence(enable: Boolean, mode: String = _presenceMode.value) {
        _presenceMode.value = mode
        viewModelScope.launch {
            _actionBusy.value = true
            if (enable) {
                val coord = _routeOriginCoord.value ?: OpenRouteSafetyService.defaultHubsForCity(_selectedCity.value)
                    .first().let { GeoPointModel(it.lat, it.lng) }
                val quantized = SafeRouteScoringEngine.quantizeTo500mGrid(coord)
                repository.upsertAreaPresence(
                    city = _selectedCity.value,
                    gridLat = quantized.lat,
                    gridLng = quantized.lng,
                    presenceMode = mode
                ).onSuccess {
                    _statusBanner.value = "Opt-in 500m safe presence active (zero exact GPS or PII stored)."
                    computeSafeHomeRoutes()
                }.onFailure {
                    _statusBanner.value = it.localizedMessage ?: "Could not enable opt-in presence."
                }
            } else {
                repository.disableAreaPresence()
                    .onSuccess {
                        _statusBanner.value = "Opt-in area presence paused."
                        computeSafeHomeRoutes()
                    }.onFailure {
                        _statusBanner.value = it.localizedMessage ?: "Could not pause area presence."
                    }
            }
            _actionBusy.value = false
        }
    }

    fun requestRouteAiVerdict() {
        val routes = (_safeRoutesState.value as? UiState.Success)?.data.orEmpty()
        val selected = routes.firstOrNull { it.id == _selectedRouteId.value } ?: routes.firstOrNull() ?: return
        viewModelScope.launch {
            _routeAiVerdictState.value = AiTaskState.Loading
            val res = aiService.analyzeSafeHomeRoute(
                city = _selectedCity.value,
                originLabel = _routeOriginLabel.value,
                destinationLabel = _routeDestLabel.value.ifBlank { "Home" },
                routeTitle = selected.title,
                overallScore = selected.overallSafetyScore,
                safePct = selected.safePercent,
                cautionPct = selected.cautionPercent,
                unsafePct = selected.unsafePercent,
                glowingZoneNames = selected.glowingZones.map { "${it.name} (${it.category})" },
                redSegmentReasons = selected.segments
                    .filter { it.level != RouteSafetyLevel.SAFE }
                    .map { "${it.level.label}: ${it.reason}" }
            )
            _routeAiVerdictState.value = res.fold(
                onSuccess = { AiTaskState.Success(it) },
                onFailure = { AiTaskState.Error(it.localizedMessage ?: "Could not generate AI route verdict.") }
            )
        }
    }

    companion object {
        private const val TAG = "SafeHerVM"
        private const val STOP_TIMEOUT_MS = 5000L

        fun provideFactory(currentUserId: String): ViewModelProvider.Factory = viewModelFactory {
            initializer {
                val app = checkNotNull(this[APPLICATION_KEY]) {
                    "APPLICATION_KEY missing from CreationExtras"
                }
                val databaseId = app.getString(R.string.firestore_database_id)
                val db = FirebaseFirestore.getInstance(databaseId)
                SafeHerViewModel(
                    repository = SafeHerRepository(db),
                    aiService = GeminiSafetyService(),
                    e2eeCrypto = E2eeCryptoManager(app.applicationContext),
                    currentUserId = currentUserId,
                    networkMonitor = LocalNetworkActivityMonitor(app.applicationContext)
                )
            }
        }
    }
}
