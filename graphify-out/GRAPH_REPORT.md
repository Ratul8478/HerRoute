# Graph Report - safeher-travel  (2026-11-24)

## Corpus Check
- 247 files · ~326,451 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 26 file(s) not represented in the graph (top: .xml 12, (none) 2, .ttf 2)

## Summary
- 1591 nodes · 3707 edges · 85 communities (69 shown, 11 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1cb99f95`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- DashboardScreen.kt
- SafeRouteMapScreen.kt
- GeoPointModel
- SafeHerRepository
- DeviceSafetyHelpers
- SafeHerViewModel
- reports/actions.ts
- auth/actions.ts
- trips/actions.ts
- 2. Server Actions Specification
- E2eeCryptoManager
- createClient
- legal-rights/page.tsx
- admin/actions.ts
- contacts/actions.ts
- LoginActivity.kt
- TripCardResolution
- SafeRouteMapCanvas.kt
- P0 — Core MVP Modules
- CompanionsScreen.kt
- package.json
- 🌟 Core Features & Modules
- checkins/actions.ts
- destinations/actions.ts
- emergency/actions.ts
- OtpSecurityGuard
- compilerOptions
- 3. Screen Specifications for P0 Modules
- transit-safety/page.tsx
- database.types.ts
- stays/data.ts
- WeatherSafetyHub.tsx
- 2. Detailed Phase Breakdown & Deliverables
- check-ins/page.tsx
- HerRoute — Production Deployment Guide & Founder Handbook
- react
- LocalNetworkActivityMonitor
- SafeHerViewModel.kt
- devDependencies
- .onCreate
- PrivateChatScreen.kt
- CommunityScreen.kt
- lucide-react
- MapCanvas.tsx
- map/actions.ts
- [id]/page.tsx
- LoginScreen
- TripsScreen.kt
- dependencies
- Success
- OtpSecurityAndCompanionsTest
- map/types.ts
- 2. Core Entities Specification (20 Tables)
- SmsOtpAutoReadHelper.kt
- HerRoute — Privacy Architecture & DPDP Act Compliance Model
- 2. Test Tiers & Execution Standards
- medical/data.ts
- OnVerificationStateChangedCallbacks
- RouteAnalysisOverlay.kt
- NormalizedPhoneResult
- .onCreate
- firestore.test.js
- scripts
- HerRoute — System Architecture & Component Topology
- PhoneNumberNormalizerTest
- vitest
- SafeRouteOption
- HerRoute — Technical Requirements Document (TRD)
- ExampleRobolectricTest
- gradlew
- cn.ts
- vercel.json
- ExampleInstrumentedTest
- ExampleUnitTest
- next-env.d.ts
- postcss.config.mjs
- sw.js
- Canvas
- types/actions.ts
- SafeHerThemeTokens

## God Nodes (most connected - your core abstractions)
1. `SafeHerViewModel` - 141 edges
2. `lucide-react` - 73 edges
3. `SafeHerRepository` - 71 edges
4. `react` - 65 edges
5. `GeoPointModel` - 53 edges
6. `createClient()` - 51 edges
7. `DeviceSafetyHelpers` - 26 edges
8. `RouteTravelMode` - 25 edges
9. `vitest` - 25 edges
10. `PhoneLoginViewModel` - 24 edges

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

## Communities (85 total, 11 thin omitted)

### Community 0 - "DashboardScreen.kt"
Cohesion: 0.06
Nodes (62): androidx, CoroutineScope, Credential, CredentialManager, FirebaseAuth, FirebaseUser, LazyListState, AuthScreen() (+54 more)

### Community 1 - "SafeRouteMapScreen.kt"
Cohesion: 0.19
Nodes (22): GlowingSafeZone, SafetyScoreBreakdown, isGoogleMapsSdkConfigured(), EnteredSafeZoneBanner(), GlowingSafeZoneBreakdownDialog(), Color, Dp, Modifier (+14 more)

### Community 2 - "GeoPointModel"
Cohesion: 0.07
Nodes (30): JSONObject, SafeRouteScoringEngine, AreaPresence, ColoredRouteSegment, FamilyPoiNode, GeocodedPlace, GeoPointModel, LocalNetworkActivitySnapshot (+22 more)

### Community 3 - "SafeHerRepository"
Cohesion: 0.07
Nodes (14): handleFirestoreError(), OperationType, CREATE, DELETE, GET, LIST, UPDATE, WRITE (+6 more)

### Community 4 - "DeviceSafetyHelpers"
Cohesion: 0.05
Nodes (31): android, CryptoVault, SecretKey, CapturedLocation, DeviceSafetyHelpers, EmergencyDispatchGateway, ByteArray, Context (+23 more)

### Community 5 - "SafeHerViewModel"
Cohesion: 0.05
Nodes (4): ActiveSosBannerState, Trip, QuintSignal, SafeHerViewModel

### Community 6 - "reports/actions.ts"
Cohesion: 0.10
Nodes (31): metadata, flagSafetyReportAction(), getSafetyReportsFeedAction(), mockFlagsStore, mockReportsStore, __resetMockReports(), submitSafetyReportAction(), upvoteSafetyReportAction() (+23 more)

### Community 7 - "auth/actions.ts"
Cohesion: 0.06
Nodes (31): nextConfig, next, metadata, metadata, metadata, metadata, metadata, viewport (+23 more)

### Community 8 - "trips/actions.ts"
Cohesion: 0.13
Nodes (22): CheckInsPage(), TripDetailPage(), NewTripPage(), TripsPage(), SharedTripPage(), SharePageProps, createTrip(), deleteTripStop() (+14 more)

### Community 9 - "2. Server Actions Specification"
Cohesion: 0.07
Nodes (27): 1. General Request & Response Contracts, 2.1 Authentication Module (`src/features/auth/actions.ts`), 2.2 Profile & DPDP Consent (`src/features/profile/actions.ts`), 2.3 Trip Management (`src/features/trips/actions.ts`), 2.4 Scheduled Check-Ins (`src/features/check-ins/actions.ts`), 2.5 Safety Reports (`src/features/safety-reports/actions.ts`), 2.6 Admin & Moderation (`src/features/moderation/actions.ts`), 2. Server Actions Specification (+19 more)

### Community 10 - "E2eeCryptoManager"
Cohesion: 0.14
Nodes (7): E2eeCryptoManager, EncryptedPayload, ByteArray, SecretKey, LocalIdentityKey, SafeHerSecurityAndCryptoTest, PrivateKey

### Community 11 - "createClient"
Cohesion: 0.12
Nodes (23): zod, DashboardPage(), metadata, metadata, ProfilePage(), performModerationActionAction(), recordAuditLogAction(), cancelAccountDeletionAction() (+15 more)

### Community 12 - "legal-rights/page.tsx"
Cohesion: 0.18
Nodes (9): metadata, FirComplaintBuilder(), LegalRightsCardDeck(), PoliceInteractionGuide(), LEGAL_AUTHORITIES_DIRECTORY, STATUTORY_LEGAL_RIGHTS, FirDraftData, LegalAuthorityContact (+1 more)

### Community 13 - "admin/actions.ts"
Cohesion: 0.13
Nodes (27): AdminConsolePage(), checkUserRoleAction(), getAdminOverviewStatsAction(), getAuditLogsAction(), getModerationQueueAction(), mockAuditLogsStore, mockModerationStore, __resetMockModeration() (+19 more)

### Community 14 - "contacts/actions.ts"
Cohesion: 0.20
Nodes (15): TrustedContactsPage(), addTrustedContact(), deleteTrustedContact(), getTrustedContacts(), mockContactsStore, __resetMockContacts(), AddContactModal(), AddContactModalProps (+7 more)

### Community 15 - "LoginActivity.kt"
Cohesion: 0.14
Nodes (11): getActiveAppCheckProviderLabel(), Job, StateFlow, ViewModel, ViewModelProvider, PhoneLoginUiState, PhoneLoginViewModel, StepPill() (+3 more)

### Community 16 - "TripCardResolution"
Cohesion: 0.13
Nodes (14): GeminiSafetyService, GroundedSafetyBrief, Bitmap, ByteArray, Flow, Result, ReportClassification, TripCardResolution (+6 more)

### Community 17 - "SafeRouteMapCanvas.kt"
Cohesion: 0.15
Nodes (20): BitmapDrawable, GeoPoint, MapLayerType, HYBRID, NORMAL, SATELLITE, TERRAIN, MapPinDropMode (+12 more)

### Community 18 - "P0 — Core MVP Modules"
Cohesion: 0.09
Nodes (21): 1. Problem Statement, 2. Product Vision & Non-Goals, 3. User Personas, 4.10 Admin & Moderation Console, 4.1 Authentication & RBAC, 4.2 User Profile & DPDP Consent Management, 4.3 Safety Intelligence, 4.4 Destination Safety Map (+13 more)

### Community 19 - "CompanionsScreen.kt"
Cohesion: 0.17
Nodes (18): CompanionConnection, CompanionProfile, CompanionVerificationBadge, BACKGROUND_CHECKED, ID_VERIFIED, PHONE_VERIFIED, VOUCHED_SISTER, ApplyCompanionDialog() (+10 more)

### Community 20 - "package.json"
Cohesion: 0.09
Nodes (21): description, name, private, version, eslint, eslint-config-next, @hookform/resolvers, jsdom (+13 more)

### Community 21 - "🌟 Core Features & Modules"
Cohesion: 0.09
Nodes (21): 1. 🚨 Emergency Hub & Official Indian Helplines (`/emergency`), 1. Prerequisites, 2. Clone & Install, 2. 🗺️ Live Safety Intelligence & Vector Maps (`/explore`, `/destinations`), 3. Environment Variables, 3. 👥 Trusted Contacts Hub (`/trusted-contacts`), 4. Run Development Server, 4. 🧳 Solo Journeys & Cryptographic Share Tokens (`/trips`, `/share/[token]`) (+13 more)

### Community 22 - "checkins/actions.ts"
Cohesion: 0.19
Nodes (17): GET(), handleCronExecution(), POST(), confirmCheckIn(), enrichCheckIn(), getActiveCheckIn(), getCheckIns(), mockCheckInsStore (+9 more)

### Community 23 - "destinations/actions.ts"
Cohesion: 0.17
Nodes (15): DestinationsPage(), DestinationDossierPage(), DestinationPageProps, getDestinationBySlug(), getDestinations(), DestinationCard(), DestinationCardProps, SafetyScoreGauge() (+7 more)

### Community 24 - "emergency/actions.ts"
Cohesion: 0.21
Nodes (12): generateSosMessageAction(), getEmergencyHelplinesAction(), getNearbyEmergencyStationsAction(), EmergencySosSender(), NearestStationsList(), EMERGENCY_LEGAL_DISCLAIMER, INDIA_EMERGENCY_HELPLINES, EmergencyNearbyQueryInput (+4 more)

### Community 25 - "OtpSecurityGuard"
Cohesion: 0.21
Nodes (8): Allowed, AttemptsRemaining, Blocked, LockedOut, OtpFailureOutcome, OtpSecurityGuard, OtpSendEligibility, OtpVerifyEligibility

### Community 26 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+12 more)

### Community 27 - "3. Screen Specifications for P0 Modules"
Cohesion: 0.10
Nodes (19): 1.1 Color Palette & Semantic Tokens, 1.2 Typography Hierarchy, 1. Visual Design System & Design Tokens, 2.1 Mobile Viewport (< 768px), 2.2 Desktop / Tablet Viewport (≥ 768px), 2. Navigation Architecture, 3. Screen Specifications for P0 Modules, 4. State Matrix for Every Screen (+11 more)

### Community 28 - "transit-safety/page.tsx"
Cohesion: 0.17
Nodes (12): metadata, MetroCoachNavigator(), ChecklistItem, DEFAULT_CHECKLIST, NightTravelChecklist(), PrepaidBoothDirectory(), METRO_SAFETY_DIRECTORY, PREPAID_BOOTHS_DIRECTORY (+4 more)

### Community 29 - "database.types.ts"
Cohesion: 0.15
Nodes (13): @supabase/ssr, @supabase/supabase-js, IMPORTANT: Do not run code between createServerClient and, updateSession(), AUTH_ROUTES, config, middleware(), PROTECTED_PREFIXES (+5 more)

### Community 30 - "stays/data.ts"
Cohesion: 0.19
Nodes (10): metadata, HiddenLensDetectorGuide(), HotelSafetyProtocols(), RoomSafetyAuditor(), DETECTION_TECHNIQUES, HOTEL_SELECTION_RULES, ROOM_AUDIT_ITEMS, DetectionTechnique (+2 more)

### Community 31 - "WeatherSafetyHub.tsx"
Cohesion: 0.23
Nodes (13): metadata, WeatherSafetyHub(), calculateWeatherTransitRisk(), DISASTER_HELPLINES, WEATHER_HOTSPOTS, WEATHER_SURVIVAL_RULES, IMDAlertLevel, TransitMode (+5 more)

### Community 32 - "2. Detailed Phase Breakdown & Deliverables"
Cohesion: 0.11
Nodes (17): 1. Overview of Implementation Phases, 2. Detailed Phase Breakdown & Deliverables, 3. Strict Phase Approval Protocol, HerRoute — Master Implementation Roadmap & Phased Execution Plan, Phase 0: Repository Audit & Environment Baseline (COMPLETED), Phase 10: Admin Dashboard, Moderation & Audit Trail, Phase 11: End-to-End Verification, Security Audit & PWA Setup, Phase 12: Production Deployment Readiness & Handover (+9 more)

### Community 33 - "check-ins/page.tsx"
Cohesion: 0.27
Nodes (12): cancelCheckIn(), createCheckIn(), CheckInCard(), CheckInCardProps, CheckInCountdown(), CheckInCountdownProps, CreateCheckInModal(), CreateCheckInModalProps (+4 more)

### Community 34 - "HerRoute — Production Deployment Guide & Founder Handbook"
Cohesion: 0.12
Nodes (16): 1. Zero-Budget Production Stack Architecture, 2. Step-by-Step Supabase Database Provisioning, 3. Step-by-Step Vercel Deployment, 4. Post-Deployment Verification Checklist, 5.1 Moderating Community Safety Reports, 5.2 Adding New Verified Emergency Resources, 5.3 Handling DPDP Data Deletion Requests, 5. Day-2 Operational Handbook (+8 more)

### Community 35 - "react"
Cohesion: 0.14
Nodes (12): react, ExploreSafetyMapPage(), MapCanvasProps, MapControls(), MapControlsProps, MapLayerState, BatteryManager, BatterySafetyState (+4 more)

### Community 36 - "LocalNetworkActivityMonitor"
Cohesion: 0.27
Nodes (5): Flow, LocalNetworkActivityMonitor, NetworkCallback, Network, NetworkCapabilities

### Community 37 - "SafeHerViewModel.kt"
Cohesion: 0.23
Nodes (15): Booking, CommunityMessage, ConsentRecord, DirectMessage, DirectThread, GrievanceTicket, SafeHerConstants, SharedTrip (+7 more)

### Community 38 - "devDependencies"
Cohesion: 0.12
Nodes (16): devDependencies, eslint, eslint-config-next, @googlemaps/js-api-loader, jsdom, postcss, tailwindcss, @tailwindcss/postcss (+8 more)

### Community 39 - ".onCreate"
Cohesion: 0.23
Nodes (9): AppCheckVerificationStatus, configureAppCheck(), Context, Intent, verifyAppCheckAttestation(), Activity, Bundle, ComponentActivity (+1 more)

### Community 40 - "PrivateChatScreen.kt"
Cohesion: 0.25
Nodes (11): ActiveDirectSession, DecryptedDirectMessage, DirectThreadSummary, DirectMessagesInboxSection(), DirectThreadCard(), EncryptedMessageBubble(), Dp, PaddingValues (+3 more)

### Community 41 - "CommunityScreen.kt"
Cohesion: 0.16
Nodes (21): Error, T, Loading, Success, UiState, CommunityRoom, AccountHubScreen(), PaddingValues (+13 more)

### Community 42 - "lucide-react"
Cohesion: 0.13
Nodes (11): lucide-react, DashboardLayout(), metadata, BottomNav(), DashboardHeader(), signOutAction(), EmergencyAudioSiren(), CallStage (+3 more)

### Community 43 - "MapCanvas.tsx"
Cohesion: 0.30
Nodes (9): @googlemaps/js-api-loader, MapCanvas, MapCanvas(), MapThemeMode, buildInfoWindowHtml(), buildReportInfoWindowHtml(), escapeHtml(), getMarkerSvgIcon() (+1 more)

### Community 44 - "map/actions.ts"
Cohesion: 0.19
Nodes (14): metadata, ActiveJourneyDashboard(), PRESET_JOURNEYS, GuardianStatus, JourneyDestination, JourneyState, useJourneyGuardian(), getNearbySafetyReports() (+6 more)

### Community 45 - "[id]/page.tsx"
Cohesion: 0.21
Nodes (14): TripDetailPageProps, addTripStop(), AddStopModal(), AddStopModalProps, ShareTripModal(), ShareTripModalProps, TripCard(), TripCardProps (+6 more)

### Community 46 - "LoginScreen"
Cohesion: 0.24
Nodes (11): 1. Threat Modeling & OWASP Top 10 Mitigations, 2. Row Level Security (RLS) Implementation Architecture, 3. Secret Management & Defense-in-Depth, HerRoute — Security Architecture & Threat Model, OtpSecuritySnapshot, LoginScreen(), HardenedOtpDigitCells(), Modifier (+3 more)

### Community 47 - "TripsScreen.kt"
Cohesion: 0.52
Nodes (6): PaddingValues, Trip, NewTripDialog(), TripAiDetailDialog(), TripListCard(), TripsScreen()

### Community 48 - "dependencies"
Cohesion: 0.15
Nodes (13): dependencies, clsx, @hookform/resolvers, lucide-react, maplibre-gl, next, react, react-dom (+5 more)

### Community 49 - "Success"
Cohesion: 0.16
Nodes (9): AiTaskState, Error, Idle, ByteArray, StateFlow, T, Loading, Streaming (+1 more)

### Community 51 - "map/types.ts"
Cohesion: 0.19
Nodes (12): EmergencyHelplineCard(), EmergencyHelplineCardProps, EmergencyHelpline, EmergencyLocationState, HelplineCategory, NearbyEmergencyResourcesResult, VERIFIED_SAFETY_REPORTS, GeoCoordinate (+4 more)

### Community 52 - "2. Core Entities Specification (20 Tables)"
Cohesion: 0.20
Nodes (9): 1. Entity Relationship (ER) Diagram, 2. Core Entities Specification (20 Tables), 3. Spatial & Performance Indexes, 4. Data Retention & Anonymization Policies, Group 1: Identity, Consent & Access Control, Group 2: Safety Intelligence & Spatial Geography, Group 3: Trip Management & Scheduled Check-ins, Group 4: Operations, Monetization & Compliance (+1 more)

### Community 53 - "SmsOtpAutoReadHelper.kt"
Cohesion: 0.33
Nodes (5): Context, Intent, OtpSmsExtractor, SmsOtpAutoReadHelper, BroadcastReceiver

### Community 54 - "HerRoute — Privacy Architecture & DPDP Act Compliance Model"
Cohesion: 0.22
Nodes (8): 1. Core Privacy Principles, 2. DPDP Consent Architecture (`user_consents`), 3. Location Privacy & Spatial Obfuscation (Fuzzing), 4. Right to Erasure & Account Deletion Workflow, 5. Trusted Contact Data Protection, Consent Workflow Rules, EXIF Metadata Stripping, HerRoute — Privacy Architecture & DPDP Act Compliance Model

### Community 55 - "2. Test Tiers & Execution Standards"
Cohesion: 0.22
Nodes (8): 1. Testing Pyramid Overview, 2.1 Tier 1: Unit Testing (Vitest), 2.2 Tier 2: Row Level Security (RLS) Authorization Tests, 2.3 Tier 3: Server Actions Integration Testing, 2.4 Tier 4: End-to-End (E2E) Browser Testing (Playwright), 2. Test Tiers & Execution Standards, 3. Continuous Integration (GitHub Actions), HerRoute — Automated Testing Strategy & Quality Assurance Framework

### Community 56 - "medical/data.ts"
Cohesion: 0.20
Nodes (15): metadata, MedicalSharePageProps, PublicMedicalSharePage(), MedicalEmergencyHub(), COMMON_ALLERGIES, COMMON_CONDITIONS, getMedicalProfileByToken(), GOOD_SAMARITAN_LAW (+7 more)

### Community 57 - "OnVerificationStateChangedCallbacks"
Cohesion: 0.29
Nodes (5): FirebaseException, EnterOtp, EnterPhone, PhoneAuthStep, OnVerificationStateChangedCallbacks

### Community 58 - "RouteAnalysisOverlay.kt"
Cohesion: 0.15
Nodes (14): BitmapDescriptor, RouteSafetyLevel, CAUTION, SAFE, UNSAFE, SafeZoneGlowTier, GENTLE_SAFE, RADIANT_SANCTUARY (+6 more)

### Community 59 - "NormalizedPhoneResult"
Cohesion: 0.36
Nodes (4): Invalid, NormalizedPhoneResult, PhoneNumberNormalizer, Valid

### Community 60 - ".onCreate"
Cohesion: 0.39
Nodes (6): Bundle, ComponentActivity, MainActivity, SafeAreaCardPreview(), SafeRouteMapControlsPreview(), SafeHerTheme()

### Community 61 - "firestore.test.js"
Cohesion: 0.25
Nodes (5): [emulatorHost, emulatorPortStr], emulatorPort, fs, {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
}, { test, before, after, beforeEach }

### Community 62 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, dev, lint, start, test, test:watch, typecheck

### Community 63 - "HerRoute — System Architecture & Component Topology"
Cohesion: 0.29
Nodes (6): 1. High-Level Architecture Overview, 2. Directory Layout & Module Structure, 3. Core Data Flow & Separation of Concerns, 4. Key Architectural Safeguards, HerRoute — System Architecture & Component Topology, Presentation to Persistence Flow

### Community 66 - "SafeRouteOption"
Cohesion: 0.25
Nodes (14): RouteStrategy, FASTEST, SAFEST, SHORTEST, SafeRouteOption, FloatingMapControlStack(), Color, ImageVector (+6 more)

### Community 67 - "HerRoute — Technical Requirements Document (TRD)"
Cohesion: 0.33
Nodes (5): 1. System Topology & Technology Stack, 2. Infrastructure Budget & Free-Tier Operational Limits, 3. Performance & Quality Attributes (SLOs), 4. Error Handling & Resilience Architecture, HerRoute — Technical Requirements Document (TRD)

### Community 69 - "gradlew"
Cohesion: 0.83
Nodes (3): gradlew script, die(), warn()

### Community 71 - "vercel.json"
Cohesion: 0.50
Nodes (3): crons, framework, $schema

### Community 82 - "Canvas"
Cohesion: 0.33
Nodes (6): Canvas, Bitmap, TripPostcardRenderer, FloatingHoldSosButton(), Modifier, Paint

### Community 83 - "types/actions.ts"
Cohesion: 0.50
Nodes (3): ActionError, ActionResult, ActionSuccess

## Knowledge Gaps
- **343 isolated node(s):** `EnterPhone`, `CREATE`, `UPDATE`, `DELETE`, `LIST` (+338 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 468 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `SafeHerViewModel` connect `SafeHerViewModel` to `DashboardScreen.kt`, `SafeRouteMapScreen.kt`, `GeoPointModel`, `SafeRouteOption`, `DeviceSafetyHelpers`, `SafeHerViewModel.kt`, `PrivateChatScreen.kt`, `CommunityScreen.kt`, `TripsScreen.kt`, `TripCardResolution`, `SafeRouteMapCanvas.kt`, `Success`, `CompanionsScreen.kt`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Why does `lucide-react` connect `lucide-react` to `reports/actions.ts`, `auth/actions.ts`, `trips/actions.ts`, `createClient`, `legal-rights/page.tsx`, `admin/actions.ts`, `contacts/actions.ts`, `package.json`, `emergency/actions.ts`, `transit-safety/page.tsx`, `stays/data.ts`, `WeatherSafetyHub.tsx`, `check-ins/page.tsx`, `react`, `MapCanvas.tsx`, `map/actions.ts`, `[id]/page.tsx`, `map/types.ts`, `medical/data.ts`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Why does `react` connect `react` to `reports/actions.ts`, `auth/actions.ts`, `trips/actions.ts`, `createClient`, `legal-rights/page.tsx`, `admin/actions.ts`, `contacts/actions.ts`, `package.json`, `destinations/actions.ts`, `emergency/actions.ts`, `transit-safety/page.tsx`, `stays/data.ts`, `WeatherSafetyHub.tsx`, `check-ins/page.tsx`, `lucide-react`, `MapCanvas.tsx`, `map/actions.ts`, `[id]/page.tsx`, `map/types.ts`, `medical/data.ts`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **What connects `EnterPhone`, `CREATE`, `UPDATE` to the rest of the system?**
  _343 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `DashboardScreen.kt` be split into smaller, more focused modules?**
  _Cohesion score 0.06416275430359937 - nodes in this community are weakly interconnected._
- **Should `GeoPointModel` be split into smaller, more focused modules?**
  _Cohesion score 0.06716604244694133 - nodes in this community are weakly interconnected._
- **Should `SafeHerRepository` be split into smaller, more focused modules?**
  _Cohesion score 0.07346459006758742 - nodes in this community are weakly interconnected._