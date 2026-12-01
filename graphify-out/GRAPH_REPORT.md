# Graph Report - safeher-travel  (2026-12-01)

## Corpus Check
- 1571 files · ~0 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1571 nodes · 4110 edges · 82 communities (63 shown, 14 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- DashboardScreen.kt
- database.types.ts
- GeoPointModel
- SafeHerRepository
- DeviceSafetyHelpers
- SafeHerViewModel
- reports/actions.ts
- auth/actions.ts
- admin/page.tsx
- 2. Server Actions Specification
- E2eeCryptoManager
- profile/actions.ts
- lucide-react
- createClient
- contacts/actions.ts
- LoginActivity.kt
- TripCardResolution
- trips/types.ts
- P0 — Core MVP Modules
- CompanionsScreen.kt
- package.json
- 🌟 Core Features & Modules
- TripDossierHub.tsx
- react
- emergency/page.tsx
- OtpSecurityGuard
- compilerOptions
- 3. Screen Specifications for P0 Modules
- transit-safety/page.tsx
- supabase/middleware.ts
- stays/data.ts
- WeatherSafetyHub.tsx
- 2. Detailed Phase Breakdown & Deliverables
- trips/actions.ts
- HerRoute — Production Deployment Guide & Founder Handbook
- map/actions.ts
- getAuthenticatedUser
- SafeHerViewModel.kt
- devDependencies
- .onCreate
- PrivateChatScreen.kt
- CommunityScreen.kt
- UiState
- explore/page.tsx
- ActiveJourneyDashboard.tsx
- useBatteryAwareLocation.ts
- LoginScreen
- TripsScreen.kt
- dependencies
- Success
- OtpSecurityAndCompanionsTest
- HerRoute — Production Deployment & Operational Runbook
- 2. Core Entities Specification (20 Tables)
- SmsOtpAutoReadHelper.kt
- HerRoute — Privacy Architecture & DPDP Act Compliance Model
- 2. Test Tiers & Execution Standards
- medical/data.ts
- OnVerificationStateChangedCallbacks
- route.ts
- NormalizedPhoneResult
- Community 60
- firestore.test.js
- scripts
- HerRoute — System Architecture & Component Topology
- PhoneNumberNormalizerTest
- Community 65
- SafeRouteMapScreen.kt
- HerRoute — Technical Requirements Document (TRD)
- ExampleRobolectricTest
- gradlew
- cn.ts
- vercel.json
- ExampleInstrumentedTest
- ExampleUnitTest
- next-env.d.ts
- postcss.config.mjs
- settings.gradle.kts

## God Nodes (most connected - your core abstractions)
1. `SafeHerViewModel` - 141 edges
2. `lucide-react` - 81 edges
3. `SafeHerRepository` - 71 edges
4. `react` - 70 edges
5. `GeoPointModel` - 53 edges
6. `createClient()` - 52 edges
7. `getAuthenticatedAuthContext()` - 39 edges
8. `vitest` - 29 edges
9. `DeviceSafetyHelpers` - 26 edges
10. `RouteTravelMode` - 25 edges

## Surprising Connections (you probably didn't know these)
- `CheckIn` --references--> `StoredCheckIn`  [EXTRACTED]
  src/features/checkins/types.ts → src/features/checkins/escalation.ts
- `ResourceCardProps` --references--> `NearbyResource`  [EXTRACTED]
  src/features/map/components/ResourceCard.tsx → src/features/map/types.ts
- `SafeRouteMapSection()` --calls--> `SafetyIntelScreen()`  [INFERRED]
  legacy-android/app/src/main/java/com/example/ui/screens/SafeRouteMapScreen.kt → legacy-android/app/src/main/java/com/example/ui/screens/SafetyIntelScreen.kt
- `GoogleMapsSafeRouteCanvas()` --calls--> `GlowingSafeAreasOverlay()`  [INFERRED]
  legacy-android/app/src/main/java/com/example/ui/components/SafeRouteMapCanvas.kt → legacy-android/app/src/main/java/com/example/ui/components/RouteAnalysisOverlay.kt
- `DashboardScreen()` --calls--> `SafetyIntelScreen()`  [INFERRED]
  legacy-android/app/src/main/java/com/example/ui/screens/DashboardScreen.kt → legacy-android/app/src/main/java/com/example/ui/screens/SafetyIntelScreen.kt

## Import Cycles
- None detected.

## Communities (82 total, 14 thin omitted)

### Community 0 - "DashboardScreen.kt"
Cohesion: 0.07
Nodes (15): handleFirestoreError(), OperationType, CREATE, DELETE, GET, LIST, UPDATE, WRITE (+7 more)

### Community 1 - "database.types.ts"
Cohesion: 0.04
Nodes (9): ActiveSosBannerState, ByteArray, StateFlow, T, Trip, QuintSignal, SafeHerViewModel, Streaming (+1 more)

### Community 2 - "GeoPointModel"
Cohesion: 0.06
Nodes (62): androidx, CoroutineScope, Credential, CredentialManager, FirebaseAuth, FirebaseUser, LazyListState, AuthScreen() (+54 more)

### Community 3 - "SafeHerRepository"
Cohesion: 0.05
Nodes (31): android, CryptoVault, SecretKey, CapturedLocation, DeviceSafetyHelpers, EmergencyDispatchGateway, ByteArray, Context (+23 more)

### Community 4 - "DeviceSafetyHelpers"
Cohesion: 0.07
Nodes (44): @supabase/ssr, @supabase/supabase-js, metadata, ReportIncidentPage(), flagSafetyReportAction(), getAllReportsForModerationAction(), getSafetyReportsFeedAction(), __resetMockReports() (+36 more)

### Community 5 - "SafeHerViewModel"
Cohesion: 0.12
Nodes (13): JSONObject, GeocodedPlace, GeoPointModel, RouteNavigationStep, RouteTravelMode, DRIVING, TRANSIT, TWO_WHEELER (+5 more)

### Community 6 - "reports/actions.ts"
Cohesion: 0.11
Nodes (33): TripDetailPage(), TripDetailPageProps, NewTripPage(), SharedTripPage(), SharePageProps, CURATED_DESTINATIONS, addTripStop(), createTrip() (+25 more)

### Community 7 - "auth/actions.ts"
Cohesion: 0.13
Nodes (31): OfflineEmergencyPage(), OfflineStatusBanner(), OfflineStatusBannerProps, generateSosMessageAction(), EmergencySosSender(), NetworkStatus, useNetworkStatus(), enqueueOfflineAction() (+23 more)

### Community 8 - "admin/page.tsx"
Cohesion: 0.09
Nodes (27): CAPABILITIES, MedicalSharePageProps, PublicMedicalSharePage(), CORRIDORS, LandingAtlasPreview(), LandingScenariosSection(), REGIONS, ScenarioId (+19 more)

### Community 9 - "2. Server Actions Specification"
Cohesion: 0.15
Nodes (20): lucide-react, react, TripsPage(), CheckInCard(), CheckInCardProps, CheckInCountdown(), CheckInCountdownProps, CreateCheckInModal() (+12 more)

### Community 10 - "E2eeCryptoManager"
Cohesion: 0.20
Nodes (15): SafeRouteScoringEngine, AreaPresence, ColoredRouteSegment, FamilyPoiNode, LocalNetworkActivitySnapshot, LocalNetworkTransport, CELLULAR, ETHERNET (+7 more)

### Community 11 - "profile/actions.ts"
Cohesion: 0.15
Nodes (24): GET(), handleCronExecution(), POST(), CheckInsPage(), cancelCheckIn(), confirmCheckIn(), createCheckIn(), enrichCheckIn() (+16 more)

### Community 12 - "lucide-react"
Cohesion: 0.12
Nodes (25): AuthContext, AuthSessionUser, __clearTestSessionUser(), decodeSession(), encodeSession(), SB_LOCAL_COOKIE_NAME, SESSION_COOKIE_NAME, __setTestSessionUser() (+17 more)

### Community 13 - "createClient"
Cohesion: 0.16
Nodes (25): ActiveDirectSession, Booking, CommunityMessage, ConsentRecord, DecryptedDirectMessage, DirectMessage, DirectThread, DirectThreadSummary (+17 more)

### Community 14 - "contacts/actions.ts"
Cohesion: 0.18
Nodes (24): AdminConsolePage(), dynamic, checkUserRoleAction(), ensureAdminOrModerator(), getAdminOverviewStatsAction(), getAuditLogsAction(), getModerationQueueAction(), mockAuditLogsStore (+16 more)

### Community 15 - "LoginActivity.kt"
Cohesion: 0.14
Nodes (7): E2eeCryptoManager, EncryptedPayload, ByteArray, SecretKey, LocalIdentityKey, SafeHerSecurityAndCryptoTest, PrivateKey

### Community 16 - "TripCardResolution"
Cohesion: 0.13
Nodes (19): metadata, ProfilePage(), cancelAccountDeletionAction(), requestAccountDeletionAction(), toggleConsentAction(), updateProfileAction(), ConsentItem, ConsentSettings() (+11 more)

### Community 17 - "trips/types.ts"
Cohesion: 0.16
Nodes (21): BitmapDrawable, GeoPoint, MapLayerType, HYBRID, NORMAL, SATELLITE, TERRAIN, MapPinDropMode (+13 more)

### Community 18 - "P0 — Core MVP Modules"
Cohesion: 0.15
Nodes (10): Context, Intent, OtpSmsExtractor, SmsOtpAutoReadHelper, BroadcastReceiver, Flow, LocalNetworkActivityMonitor, NetworkCallback (+2 more)

### Community 19 - "CompanionsScreen.kt"
Cohesion: 0.16
Nodes (18): DestinationsPage(), REGION_CHIP_STYLES, DestinationDossierPage(), getDestinationBySlug(), getDestinations(), DestinationCard(), DestinationCardProps, getRegionAccent() (+10 more)

### Community 20 - "package.json"
Cohesion: 0.15
Nodes (19): MapCanvas, DEFAULT_CENTER, MapCanvas(), MapCanvasProps, MapThemeMode, markerIconAnchor(), MapControls(), MapControlsProps (+11 more)

### Community 21 - "🌟 Core Features & Modules"
Cohesion: 0.19
Nodes (16): TrustedContactsPage(), addTrustedContact(), deleteTrustedContact(), getTrustedContacts(), mockContactsStore, __resetMockContacts(), AddContactModal(), AddContactModalProps (+8 more)

### Community 22 - "TripDossierHub.tsx"
Cohesion: 0.08
Nodes (23): description, name, private, version, clsx, eslint, eslint-config-next, @googlemaps/js-api-loader (+15 more)

### Community 23 - "react"
Cohesion: 0.21
Nodes (19): LoginPage(), metadata, demoTravelerSignInAction(), signInAction(), signUpAction(), LoginForm(), ResetPasswordInput, ResetPasswordSchema (+11 more)

### Community 24 - "emergency/page.tsx"
Cohesion: 0.16
Nodes (21): Error, T, Loading, Success, UiState, CommunityRoom, AccountHubScreen(), PaddingValues (+13 more)

### Community 25 - "OtpSecurityGuard"
Cohesion: 0.16
Nodes (18): CompanionConnection, CompanionProfile, CompanionVerificationBadge, BACKGROUND_CHECKED, ID_VERIFIED, PHONE_VERIFIED, VOUCHED_SISTER, ApplyCompanionDialog() (+10 more)

### Community 26 - "compilerOptions"
Cohesion: 0.13
Nodes (13): GeminiSafetyService, GroundedSafetyBrief, Bitmap, ByteArray, Flow, Result, ReportClassification, TripCardResolution (+5 more)

### Community 27 - "3. Screen Specifications for P0 Modules"
Cohesion: 0.22
Nodes (14): ExploreSafetyMapPage(), ActiveJourneyDashboard(), PRESET_JOURNEYS, GuardianStatus, JourneyDestination, JourneyState, useJourneyGuardian(), getNearbySafetyReports() (+6 more)

### Community 28 - "transit-safety/page.tsx"
Cohesion: 0.21
Nodes (8): Allowed, AttemptsRemaining, Blocked, LockedOut, OtpFailureOutcome, OtpSecurityGuard, OtpSendEligibility, OtpVerifyEligibility

### Community 29 - "supabase/middleware.ts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+12 more)

### Community 30 - "stays/data.ts"
Cohesion: 0.14
Nodes (7): metadata, metadata, BrandMark(), BrandMarkProps, resetPasswordAction(), ForgotPasswordForm(), RegisterForm()

### Community 31 - "WeatherSafetyHub.tsx"
Cohesion: 0.17
Nodes (12): metadata, MetroCoachNavigator(), ChecklistItem, DEFAULT_CHECKLIST, NightTravelChecklist(), PrepaidBoothDirectory(), METRO_SAFETY_DIRECTORY, PREPAID_BOOTHS_DIRECTORY (+4 more)

### Community 32 - "2. Detailed Phase Breakdown & Deliverables"
Cohesion: 0.14
Nodes (13): next, ActiveJourneyPage(), metadata, DashboardPage(), FIELD_TOOLS, metadata, DashboardLayout(), metadata (+5 more)

### Community 33 - "trips/actions.ts"
Cohesion: 0.19
Nodes (10): metadata, HiddenLensDetectorGuide(), HotelSafetyProtocols(), RoomSafetyAuditor(), DETECTION_TECHNIQUES, HOTEL_SELECTION_RULES, ROOM_AUDIT_ITEMS, DetectionTechnique (+2 more)

### Community 34 - "HerRoute — Production Deployment Guide & Founder Handbook"
Cohesion: 0.23
Nodes (13): metadata, WeatherSafetyHub(), calculateWeatherTransitRisk(), DISASTER_HELPLINES, WEATHER_HOTSPOTS, WEATHER_SURVIVAL_RULES, IMDAlertLevel, TransitMode (+5 more)

### Community 35 - "map/actions.ts"
Cohesion: 0.16
Nodes (16): sanitizeRedirectUrl(), base64UrlToString(), bytesToBase64Url(), constantTimeEqualStrings(), globalSecretState, hasConfiguredSessionSecret(), SessionTokenUser, SignedSessionEnvelope (+8 more)

### Community 36 - "getAuthenticatedUser"
Cohesion: 0.18
Nodes (9): metadata, FirComplaintBuilder(), LegalRightsCardDeck(), PoliceInteractionGuide(), LEGAL_AUTHORITIES_DIRECTORY, STATUTORY_LEGAL_RIGHTS, FirDraftData, LegalAuthorityContact (+1 more)

### Community 37 - "SafeHerViewModel.kt"
Cohesion: 0.18
Nodes (12): metadata, OFFLINE_HELPLINES, EmergencyAudioSiren(), EmergencyHelplineCard(), EmergencyHelplineCardProps, CallStage, FakeCallSimulator(), PRESET_CALLERS (+4 more)

### Community 38 - "devDependencies"
Cohesion: 0.15
Nodes (14): BitmapDescriptor, RouteSafetyLevel, CAUTION, SAFE, UNSAFE, SafeZoneGlowTier, GENTLE_SAFE, RADIANT_SANCTUARY (+6 more)

### Community 39 - ".onCreate"
Cohesion: 0.24
Nodes (12): AdminStatsCards(), AdminStatsCardsProps, AuditLogViewer(), AuditLogViewerProps, ModerationQueueTable(), ModerationQueueTableProps, AdminOverviewStats, AuditLogEntry (+4 more)

### Community 40 - "PrivateChatScreen.kt"
Cohesion: 0.28
Nodes (13): GlowingSafeZone, SafetyScoreBreakdown, EnteredSafeZoneBanner(), GlowingSafeZoneBreakdownDialog(), Color, Dp, Modifier, LiveHotspotScoreBreakdownCard() (+5 more)

### Community 41 - "CommunityScreen.kt"
Cohesion: 0.16
Nodes (6): Job, StateFlow, ViewModel, ViewModelProvider, PhoneLoginViewModel, PhoneAuthCredential

### Community 42 - "UiState"
Cohesion: 0.12
Nodes (16): devDependencies, eslint, eslint-config-next, @googlemaps/js-api-loader, jsdom, postcss, tailwindcss, @tailwindcss/postcss (+8 more)

### Community 43 - "explore/page.tsx"
Cohesion: 0.23
Nodes (11): zod, getEmergencyHelplinesAction(), getNearbyEmergencyStationsAction(), NearestStationsList(), EMERGENCY_LEGAL_DISCLAIMER, INDIA_EMERGENCY_HELPLINES, EmergencyNearbyQueryInput, emergencyNearbyQuerySchema (+3 more)

### Community 44 - "ActiveJourneyDashboard.tsx"
Cohesion: 0.30
Nodes (7): Canvas, Bitmap, PostcardArtSpec, TripPostcardRenderer, FloatingHoldSosButton(), Modifier, Paint

### Community 45 - "useBatteryAwareLocation.ts"
Cohesion: 0.23
Nodes (9): AppCheckVerificationStatus, configureAppCheck(), Context, Intent, verifyAppCheckAttestation(), Activity, Bundle, ComponentActivity (+1 more)

### Community 46 - "LoginScreen"
Cohesion: 0.25
Nodes (13): RouteStrategy, FASTEST, SAFEST, SHORTEST, FloatingMapControlStack(), Color, ImageVector, Modifier (+5 more)

### Community 47 - "TripsScreen.kt"
Cohesion: 0.32
Nodes (11): getActiveAppCheckProviderLabel(), OtpSecuritySnapshot, LoginScreen(), PhoneLoginUiState, StepPill(), WarmTrustLoginHeader(), HardenedOtpDigitCells(), Modifier (+3 more)

### Community 48 - "dependencies"
Cohesion: 0.24
Nodes (9): EmergencyLocationState, HelplineCategory, NearbyEmergencyResourcesResult, SosMessageData, VERIFIED_SAFETY_REPORTS, VERIFIED_SAFETY_RESOURCES, NearbyResource, ClientSosInput (+1 more)

### Community 49 - "Success"
Cohesion: 0.17
Nodes (12): dependencies, clsx, @hookform/resolvers, lucide-react, next, react, react-dom, react-hook-form (+4 more)

### Community 50 - "OtpSecurityAndCompanionsTest"
Cohesion: 0.33
Nodes (8): BNSS_LEGAL_RIGHTS_SUMMARY, CITY_POLICE_DIRECTORY, SAMPLE_DOSSIER, CityPoliceContact, StaySummary, TravelerMedicalSummary, TripDossierData, TrustedContactSummary

### Community 51 - "HerRoute — Production Deployment & Operational Runbook"
Cohesion: 0.27
Nodes (10): PaddingValues, Trip, NewTripDialog(), TripAiDetailDialog(), TripListCard(), TripsScreen(), AiTaskState, Error (+2 more)

### Community 52 - "2. Core Entities Specification (20 Tables)"
Cohesion: 0.44
Nodes (9): isGoogleMapsSdkConfigured(), GlowingZoneQuickCard(), Color, Dp, PlaceSearchPickerDialog(), PulsingGreenLightDot(), RouteLegendDot(), SafeRouteMapSection() (+1 more)

### Community 54 - "HerRoute — Privacy Architecture & DPDP Act Compliance Model"
Cohesion: 0.25
Nodes (6): FirebaseException, EnterOtp, EnterPhone, PhoneAuthStep, OnVerificationStateChangedCallbacks, PhoneAuthProvider

### Community 55 - "2. Test Tiers & Execution Standards"
Cohesion: 0.25
Nodes (6): instrumentSans, jetbrainsMono, metadata, newsreader, viewport, ServiceWorkerRegister()

### Community 56 - "medical/data.ts"
Cohesion: 0.28
Nodes (7): AppShell(), AppShellProps, NAV_SECTIONS, NavItem, BottomNav(), signOutAction(), clearLocalSession()

### Community 57 - "OnVerificationStateChangedCallbacks"
Cohesion: 0.36
Nodes (4): Invalid, NormalizedPhoneResult, PhoneNumberNormalizer, Valid

### Community 58 - "route.ts"
Cohesion: 0.39
Nodes (6): Bundle, ComponentActivity, MainActivity, SafeAreaCardPreview(), SafeRouteMapControlsPreview(), SafeHerTheme()

### Community 59 - "NormalizedPhoneResult"
Cohesion: 0.25
Nodes (5): [emulatorHost, emulatorPortStr], emulatorPort, fs, {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
}, { test, before, after, beforeEach }

### Community 60 - "Community 60"
Cohesion: 0.25
Nodes (8): scripts, build, dev, lint, start, test, test:watch, typecheck

### Community 64 - "PhoneNumberNormalizerTest"
Cohesion: 0.33
Nodes (4): BatteryManager, BatterySafetyState, NavigatorWithBattery, useBatteryAwareLocation()

### Community 66 - "SafeRouteMapScreen.kt"
Cohesion: 0.83
Nodes (3): gradlew script, die(), warn()

### Community 68 - "ExampleRobolectricTest"
Cohesion: 0.50
Nodes (3): crons, framework, $schema

## Knowledge Gaps
- **266 isolated node(s):** `MedicalSharePageProps`, `SharePageProps`, `AppShellProps`, `NavItem`, `BrandMarkProps` (+261 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 374 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `SafeHerViewModel` connect `database.types.ts` to `DashboardScreen.kt`, `GeoPointModel`, `SafeHerRepository`, `SafeHerViewModel`, `PrivateChatScreen.kt`, `E2eeCryptoManager`, `createClient`, `LoginScreen`, `trips/types.ts`, `HerRoute — Production Deployment & Operational Runbook`, `2. Core Entities Specification (20 Tables)`, `emergency/page.tsx`, `OtpSecurityGuard`, `compilerOptions`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Why does `lucide-react` connect `2. Server Actions Specification` to `DeviceSafetyHelpers`, `reports/actions.ts`, `auth/actions.ts`, `admin/page.tsx`, `TripCardResolution`, `CompanionsScreen.kt`, `package.json`, `🌟 Core Features & Modules`, `TripDossierHub.tsx`, `react`, `3. Screen Specifications for P0 Modules`, `stays/data.ts`, `WeatherSafetyHub.tsx`, `2. Detailed Phase Breakdown & Deliverables`, `trips/actions.ts`, `HerRoute — Production Deployment Guide & Founder Handbook`, `getAuthenticatedUser`, `SafeHerViewModel.kt`, `.onCreate`, `explore/page.tsx`, `OtpSecurityAndCompanionsTest`, `medical/data.ts`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Why does `react` connect `2. Server Actions Specification` to `DeviceSafetyHelpers`, `reports/actions.ts`, `auth/actions.ts`, `admin/page.tsx`, `TripCardResolution`, `CompanionsScreen.kt`, `package.json`, `🌟 Core Features & Modules`, `TripDossierHub.tsx`, `react`, `3. Screen Specifications for P0 Modules`, `stays/data.ts`, `WeatherSafetyHub.tsx`, `trips/actions.ts`, `HerRoute — Production Deployment Guide & Founder Handbook`, `getAuthenticatedUser`, `SafeHerViewModel.kt`, `.onCreate`, `explore/page.tsx`, `OtpSecurityAndCompanionsTest`, `2. Test Tiers & Execution Standards`, `medical/data.ts`, `PhoneNumberNormalizerTest`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **What connects `MedicalSharePageProps`, `SharePageProps`, `AppShellProps` to the rest of the system?**
  _266 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `DashboardScreen.kt` be split into smaller, more focused modules?**
  _Cohesion score 0.07086834733893557 - nodes in this community are weakly interconnected._
- **Should `database.types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.04331728989263236 - nodes in this community are weakly interconnected._
- **Should `GeoPointModel` be split into smaller, more focused modules?**
  _Cohesion score 0.06416275430359937 - nodes in this community are weakly interconnected._