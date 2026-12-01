# Graph Report - safeher-travel  (2026-11-28)

## Corpus Check
- 290 files · ~350,922 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 26 file(s) not represented in the graph (top: .xml 12, (none) 2, .ttf 2)

## Summary
- 1535 nodes · 3980 edges · 79 communities (63 shown, 11 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13
- Community 14
- Community 15
- Community 16
- Community 17
- Community 18
- Community 19
- Community 20
- Community 21
- Community 22
- Community 23
- Community 24
- Community 25
- Community 26
- Community 27
- Community 28
- Community 29
- Community 30
- Community 31
- Community 32
- Community 33
- Community 34
- Community 35
- Community 36
- Community 37
- Community 38
- Community 39
- Community 40
- Community 41
- Community 42
- Community 43
- Community 44
- Community 45
- Community 46
- Community 47
- Community 48
- Community 49
- Community 50
- Community 51
- Community 52
- Community 53
- Community 54
- Community 55
- Community 56
- Community 57
- Community 58
- Community 59
- Community 60
- Community 61
- Community 62
- Community 63
- Community 64
- Community 65
- Community 66
- Community 67
- Community 68
- Community 69
- Community 70
- Community 71
- Community 72
- Community 73

## God Nodes (most connected - your core abstractions)
1. `SafeHerViewModel` - 141 edges
2. `lucide-react` - 80 edges
3. `SafeHerRepository` - 71 edges
4. `react` - 69 edges
5. `GeoPointModel` - 53 edges
6. `createClient()` - 52 edges
7. `getAuthenticatedAuthContext()` - 39 edges
8. `vitest` - 28 edges
9. `DeviceSafetyHelpers` - 26 edges
10. `RouteTravelMode` - 25 edges

## Surprising Connections (you probably didn't know these)
- `GoogleMapsSafeRouteCanvas()` --calls--> `GlowingSafeAreasOverlay()`  [INFERRED]
  legacy-android/app/src/main/java/com/example/ui/components/SafeRouteMapCanvas.kt → legacy-android/app/src/main/java/com/example/ui/components/RouteAnalysisOverlay.kt
- `DashboardScreen()` --calls--> `AccountHubScreen()`  [INFERRED]
  legacy-android/app/src/main/java/com/example/ui/screens/DashboardScreen.kt → legacy-android/app/src/main/java/com/example/ui/screens/AccountHubScreen.kt
- `CommunityHubScreen()` --calls--> `CompanionsScreen()`  [INFERRED]
  legacy-android/app/src/main/java/com/example/ui/screens/CommunityScreen.kt → legacy-android/app/src/main/java/com/example/ui/screens/CompanionsScreen.kt
- `CommunityHubScreen()` --calls--> `DirectMessagesInboxSection()`  [INFERRED]
  legacy-android/app/src/main/java/com/example/ui/screens/CommunityScreen.kt → legacy-android/app/src/main/java/com/example/ui/screens/PrivateChatScreen.kt
- `CommunityHubScreen()` --calls--> `PrivateChatRoomScreen()`  [INFERRED]
  legacy-android/app/src/main/java/com/example/ui/screens/CommunityScreen.kt → legacy-android/app/src/main/java/com/example/ui/screens/PrivateChatScreen.kt

## Import Cycles
- None detected.

## Communities (79 total, 11 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.07
Nodes (15): handleFirestoreError(), OperationType, CREATE, DELETE, GET, LIST, UPDATE, WRITE (+7 more)

### Community 1 - "Community 1"
Cohesion: 0.08
Nodes (30): JSONObject, SafeRouteScoringEngine, AreaPresence, ColoredRouteSegment, FamilyPoiNode, GeocodedPlace, GeoPointModel, LocalNetworkActivitySnapshot (+22 more)

### Community 2 - "Community 2"
Cohesion: 0.06
Nodes (63): androidx, CoroutineScope, Credential, CredentialManager, FirebaseAuth, FirebaseUser, LazyListState, UserProfile (+55 more)

### Community 3 - "Community 3"
Cohesion: 0.05
Nodes (31): android, CryptoVault, SecretKey, CapturedLocation, DeviceSafetyHelpers, EmergencyDispatchGateway, ByteArray, Context (+23 more)

### Community 4 - "Community 4"
Cohesion: 0.05
Nodes (3): ActiveSosBannerState, Trip, SafeHerViewModel

### Community 5 - "Community 5"
Cohesion: 0.06
Nodes (39): @supabase/ssr, @supabase/supabase-js, metadata, ReportIncidentPage(), FlagReportDialog(), FlagReportDialogProps, CATEGORIES, IncidentSubmissionForm() (+31 more)

### Community 6 - "Community 6"
Cohesion: 0.11
Nodes (38): LoginPage(), metadata, AppShell(), demoTravelerSignInAction(), signInAction(), signOutAction(), signUpAction(), LoginForm() (+30 more)

### Community 7 - "Community 7"
Cohesion: 0.11
Nodes (34): AdminConsolePage(), dynamic, DashboardLayout(), ProfilePage(), checkUserRoleAction(), ensureAdminOrModerator(), getAdminOverviewStatsAction(), getAuditLogsAction() (+26 more)

### Community 8 - "Community 8"
Cohesion: 0.11
Nodes (29): TripDetailPage(), TripDetailPageProps, NewTripPage(), CURATED_DESTINATIONS, addTripStop(), createTrip(), deleteTripStop(), generateShareToken() (+21 more)

### Community 9 - "Community 9"
Cohesion: 0.12
Nodes (22): vitest, flagSafetyReportAction(), getSafetyReportsFeedAction(), __resetMockReports(), submitSafetyReportAction(), FlagReportInput, flagReportSchema, GetReportsQueryInput (+14 more)

### Community 10 - "Community 10"
Cohesion: 0.15
Nodes (29): zod, CheckInsPage(), recordAuditLogAction(), cancelCheckIn(), confirmCheckIn(), createCheckIn(), enrichCheckIn(), getActiveCheckIn() (+21 more)

### Community 11 - "Community 11"
Cohesion: 0.11
Nodes (13): lucide-react, OFFLINE_HELPLINES, MedicalSharePageProps, PublicMedicalSharePage(), SharedTripPage(), SharePageProps, AppShellProps, NAV_SECTIONS (+5 more)

### Community 12 - "Community 12"
Cohesion: 0.14
Nodes (7): E2eeCryptoManager, EncryptedPayload, ByteArray, SecretKey, LocalIdentityKey, SafeHerSecurityAndCryptoTest, PrivateKey

### Community 13 - "Community 13"
Cohesion: 0.19
Nodes (22): GlowingSafeZone, SafetyScoreBreakdown, isGoogleMapsSdkConfigured(), EnteredSafeZoneBanner(), GlowingSafeZoneBreakdownDialog(), Color, Dp, Modifier (+14 more)

### Community 14 - "Community 14"
Cohesion: 0.15
Nodes (10): Context, Intent, OtpSmsExtractor, SmsOtpAutoReadHelper, BroadcastReceiver, Flow, LocalNetworkActivityMonitor, NetworkCallback (+2 more)

### Community 15 - "Community 15"
Cohesion: 0.15
Nodes (20): BitmapDrawable, GeoPoint, MapLayerType, HYBRID, NORMAL, SATELLITE, TERRAIN, MapPinDropMode (+12 more)

### Community 16 - "Community 16"
Cohesion: 0.15
Nodes (18): DestinationsPage(), REGION_CHIP_STYLES, DestinationDossierPage(), getDestinationBySlug(), getDestinations(), DestinationCard(), DestinationCardProps, getRegionAccent() (+10 more)

### Community 17 - "Community 17"
Cohesion: 0.19
Nodes (16): TrustedContactsPage(), addTrustedContact(), deleteTrustedContact(), getTrustedContacts(), mockContactsStore, __resetMockContacts(), AddContactModal(), AddContactModalProps (+8 more)

### Community 18 - "Community 18"
Cohesion: 0.08
Nodes (23): description, name, private, version, clsx, eslint, eslint-config-next, @googlemaps/js-api-loader (+15 more)

### Community 19 - "Community 19"
Cohesion: 0.13
Nodes (14): GeminiSafetyService, GroundedSafetyBrief, Bitmap, ByteArray, Flow, Result, ReportClassification, TripCardResolution (+6 more)

### Community 20 - "Community 20"
Cohesion: 0.16
Nodes (18): CompanionConnection, CompanionProfile, CompanionVerificationBadge, BACKGROUND_CHECKED, ID_VERIFIED, PHONE_VERIFIED, VOUCHED_SISTER, ApplyCompanionDialog() (+10 more)

### Community 21 - "Community 21"
Cohesion: 0.17
Nodes (15): metadata, cancelAccountDeletionAction(), requestAccountDeletionAction(), toggleConsentAction(), updateProfileAction(), ConsentItem, ConsentSettings(), DeleteAccountModal() (+7 more)

### Community 22 - "Community 22"
Cohesion: 0.18
Nodes (15): generateSosMessageAction(), getEmergencyHelplinesAction(), EmergencyHelplineCard(), EmergencyHelplineCardProps, EmergencySosSender(), INDIA_EMERGENCY_HELPLINES, EmergencyNearbyQueryInput, emergencyNearbyQuerySchema (+7 more)

### Community 23 - "Community 23"
Cohesion: 0.21
Nodes (8): Allowed, AttemptsRemaining, Blocked, LockedOut, OtpFailureOutcome, OtpSecurityGuard, OtpSendEligibility, OtpVerifyEligibility

### Community 24 - "Community 24"
Cohesion: 0.10
Nodes (20): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+12 more)

### Community 25 - "Community 25"
Cohesion: 0.18
Nodes (13): react, TripsPage(), CreateCheckInModalProps, ShareTripModal(), ShareTripModalProps, TripCard(), TripCardProps, formatStopTime() (+5 more)

### Community 26 - "Community 26"
Cohesion: 0.15
Nodes (14): ExploreSafetyMapPage(), MapCanvas, getNearbySafetyReports(), getNearbySafetyResources(), isValidCoordinate(), MapControls(), MapControlsProps, RADIUS_OPTIONS (+6 more)

### Community 27 - "Community 27"
Cohesion: 0.17
Nodes (12): metadata, MetroCoachNavigator(), ChecklistItem, DEFAULT_CHECKLIST, NightTravelChecklist(), PrepaidBoothDirectory(), METRO_SAFETY_DIRECTORY, PREPAID_BOOTHS_DIRECTORY (+4 more)

### Community 28 - "Community 28"
Cohesion: 0.19
Nodes (10): metadata, HiddenLensDetectorGuide(), HotelSafetyProtocols(), RoomSafetyAuditor(), DETECTION_TECHNIQUES, HOTEL_SELECTION_RULES, ROOM_AUDIT_ITEMS, DetectionTechnique (+2 more)

### Community 29 - "Community 29"
Cohesion: 0.23
Nodes (13): metadata, WeatherSafetyHub(), calculateWeatherTransitRisk(), DISASTER_HELPLINES, WEATHER_HOTSPOTS, WEATHER_SURVIVAL_RULES, IMDAlertLevel, TransitMode (+5 more)

### Community 30 - "Community 30"
Cohesion: 0.14
Nodes (10): AiTaskState, Error, Idle, ByteArray, StateFlow, T, Loading, QuintSignal (+2 more)

### Community 31 - "Community 31"
Cohesion: 0.18
Nodes (9): metadata, FirComplaintBuilder(), LegalRightsCardDeck(), PoliceInteractionGuide(), LEGAL_AUTHORITIES_DIRECTORY, STATUTORY_LEGAL_RIGHTS, FirDraftData, LegalAuthorityContact (+1 more)

### Community 32 - "Community 32"
Cohesion: 0.25
Nodes (12): metadata, MedicalEmergencyHub(), COMMON_ALLERGIES, COMMON_CONDITIONS, GOOD_SAMARITAN_LAW, profileRegistry, SAMPLE_MEDICAL_PROFILE, saveMedicalProfile() (+4 more)

### Community 33 - "Community 33"
Cohesion: 0.13
Nodes (13): CAPABILITIES, CORRIDORS, LandingAtlasPreview(), LandingScenariosSection(), REGIONS, ScenarioId, SCENARIOS, ScenarioSpec (+5 more)

### Community 34 - "Community 34"
Cohesion: 0.15
Nodes (14): BitmapDescriptor, RouteSafetyLevel, CAUTION, SAFE, UNSAFE, SafeZoneGlowTier, GENTLE_SAFE, RADIANT_SANCTUARY (+6 more)

### Community 35 - "Community 35"
Cohesion: 0.26
Nodes (10): ActiveJourneyPage(), metadata, ActiveJourneyDashboard(), PRESET_JOURNEYS, GuardianStatus, JourneyDestination, JourneyState, useJourneyGuardian() (+2 more)

### Community 36 - "Community 36"
Cohesion: 0.28
Nodes (13): Booking, CommunityMessage, ConsentRecord, DirectMessage, DirectThread, GrievanceTicket, SafeHerConstants, SharedTrip (+5 more)

### Community 37 - "Community 37"
Cohesion: 0.25
Nodes (14): RouteStrategy, FASTEST, SAFEST, SHORTEST, SafeRouteOption, FloatingMapControlStack(), Color, ImageVector (+6 more)

### Community 38 - "Community 38"
Cohesion: 0.16
Nodes (6): Job, StateFlow, ViewModel, ViewModelProvider, PhoneLoginViewModel, PhoneAuthCredential

### Community 39 - "Community 39"
Cohesion: 0.12
Nodes (16): devDependencies, eslint, eslint-config-next, @googlemaps/js-api-loader, jsdom, postcss, tailwindcss, @tailwindcss/postcss (+8 more)

### Community 40 - "Community 40"
Cohesion: 0.31
Nodes (10): CheckInCard(), CheckInCardProps, CheckInCountdown(), CheckInCountdownProps, CreateCheckInModal(), toLocalDateTimeInput(), QuickConfirmButton(), QuickConfirmButtonProps (+2 more)

### Community 41 - "Community 41"
Cohesion: 0.23
Nodes (11): metadata, TripDossierPage(), TripDossierHub(), BNSS_LEGAL_RIGHTS_SUMMARY, CITY_POLICE_DIRECTORY, SAMPLE_DOSSIER, CityPoliceContact, StaySummary (+3 more)

### Community 42 - "Community 42"
Cohesion: 0.23
Nodes (9): AppCheckVerificationStatus, configureAppCheck(), Context, Intent, verifyAppCheckAttestation(), Activity, Bundle, ComponentActivity (+1 more)

### Community 43 - "Community 43"
Cohesion: 0.19
Nodes (13): Error, T, Loading, Success, UiState, AccountHubScreen(), PaddingValues, PaddingValues (+5 more)

### Community 44 - "Community 44"
Cohesion: 0.25
Nodes (11): ActiveDirectSession, DecryptedDirectMessage, DirectThreadSummary, DirectMessagesInboxSection(), DirectThreadCard(), EncryptedMessageBubble(), Dp, PaddingValues (+3 more)

### Community 45 - "Community 45"
Cohesion: 0.30
Nodes (14): CommunityRoom, CommunityChatRoomView(), CommunityHubScreen(), CommunityMessageBubble(), CommunityRoomCard(), CommunitySegmentTab(), CreateCircleDialog(), Dp (+6 more)

### Community 46 - "Community 46"
Cohesion: 0.15
Nodes (9): next, metadata, metadata, DashboardPage(), FIELD_TOOLS, metadata, resetPasswordAction(), ForgotPasswordForm() (+1 more)

### Community 47 - "Community 47"
Cohesion: 0.18
Nodes (10): EmergencyHubPage(), metadata, getNearbyEmergencyStationsAction(), EmergencyAudioSiren(), CallStage, FakeCallSimulator(), PRESET_CALLERS, NearestStationsList() (+2 more)

### Community 48 - "Community 48"
Cohesion: 0.25
Nodes (11): MapCanvasProps, ResourceCard(), ResourceCardProps, VERIFIED_SAFETY_REPORTS, VERIFIED_SAFETY_RESOURCES, GeoCoordinate, MapLayerState, MapViewportState (+3 more)

### Community 49 - "Community 49"
Cohesion: 0.33
Nodes (6): Canvas, Bitmap, TripPostcardRenderer, FloatingHoldSosButton(), Modifier, Paint

### Community 50 - "Community 50"
Cohesion: 0.32
Nodes (11): getActiveAppCheckProviderLabel(), OtpSecuritySnapshot, LoginScreen(), PhoneLoginUiState, StepPill(), WarmTrustLoginHeader(), HardenedOtpDigitCells(), Modifier (+3 more)

### Community 51 - "Community 51"
Cohesion: 0.29
Nodes (10): DEFAULT_CENTER, MapCanvas(), MapThemeMode, markerIconAnchor(), buildInfoWindowHtml(), buildReportInfoWindowHtml(), escapeHtml(), getMarkerSvgIcon() (+2 more)

### Community 52 - "Community 52"
Cohesion: 0.17
Nodes (12): dependencies, clsx, @hookform/resolvers, lucide-react, next, react, react-dom, react-hook-form (+4 more)

### Community 54 - "Community 54"
Cohesion: 0.38
Nodes (7): GET(), handleCronExecution(), POST(), mockCheckInsStore, StoredCheckIn, triggerEscalationCheck(), EscalationAlertPayload

### Community 55 - "Community 55"
Cohesion: 0.25
Nodes (6): FirebaseException, EnterOtp, EnterPhone, PhoneAuthStep, OnVerificationStateChangedCallbacks, PhoneAuthProvider

### Community 56 - "Community 56"
Cohesion: 0.25
Nodes (6): instrumentSans, jetbrainsMono, metadata, newsreader, viewport, ServiceWorkerRegister()

### Community 57 - "Community 57"
Cohesion: 0.36
Nodes (4): Invalid, NormalizedPhoneResult, PhoneNumberNormalizer, Valid

### Community 58 - "Community 58"
Cohesion: 0.39
Nodes (6): Bundle, ComponentActivity, MainActivity, SafeAreaCardPreview(), SafeRouteMapControlsPreview(), SafeHerTheme()

### Community 59 - "Community 59"
Cohesion: 0.25
Nodes (5): [emulatorHost, emulatorPortStr], emulatorPort, fs, {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
}, { test, before, after, beforeEach }

### Community 60 - "Community 60"
Cohesion: 0.25
Nodes (8): scripts, build, dev, lint, start, test, test:watch, typecheck

### Community 62 - "Community 62"
Cohesion: 0.40
Nodes (4): BucketEntry, RateLimitResult, rateLimitStore, __resetRateLimits()

### Community 64 - "Community 64"
Cohesion: 0.83
Nodes (3): gradlew script, die(), warn()

### Community 66 - "Community 66"
Cohesion: 0.50
Nodes (3): crons, framework, $schema

## Knowledge Gaps
- **257 isolated node(s):** `next/core-web-vitals`, `EnterPhone`, `CREATE`, `UPDATE`, `DELETE` (+252 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 366 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `SafeHerViewModel` connect `Community 4` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 36`, `Community 37`, `Community 43`, `Community 44`, `Community 45`, `Community 13`, `Community 15`, `Community 19`, `Community 20`, `Community 30`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Why does `lucide-react` connect `Community 11` to `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 16`, `Community 17`, `Community 18`, `Community 21`, `Community 22`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 31`, `Community 32`, `Community 33`, `Community 35`, `Community 40`, `Community 41`, `Community 46`, `Community 47`, `Community 48`, `Community 51`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Why does `react` connect `Community 25` to `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 11`, `Community 16`, `Community 17`, `Community 18`, `Community 21`, `Community 22`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 31`, `Community 32`, `Community 33`, `Community 35`, `Community 40`, `Community 41`, `Community 46`, `Community 47`, `Community 48`, `Community 51`, `Community 56`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `EnterPhone`, `CREATE` to the rest of the system?**
  _257 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.07086834733893557 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.07522774022920953 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.06354642313546423 - nodes in this community are weakly interconnected._