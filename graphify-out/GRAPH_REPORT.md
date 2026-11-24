# Graph Report - safeher-travel  (2026-11-25)

## Corpus Check
- 252 files · ~337,510 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 26 file(s) not represented in the graph (top: .xml 12, (none) 2, .ttf 2)

## Summary
- 1628 nodes · 3829 edges · 81 communities (66 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `04164328`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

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
- firestore.test.js
- scripts
- HerRoute — System Architecture & Component Topology
- PhoneNumberNormalizerTest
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
- sw.js
- next

## God Nodes (most connected - your core abstractions)
1. `SafeHerViewModel` - 141 edges
2. `lucide-react` - 76 edges
3. `SafeHerRepository` - 71 edges
4. `react` - 65 edges
5. `GeoPointModel` - 53 edges
6. `createClient()` - 49 edges
7. `vitest` - 27 edges
8. `DeviceSafetyHelpers` - 26 edges
9. `RouteTravelMode` - 25 edges
10. `PhoneLoginViewModel` - 24 edges

## Surprising Connections (you probably didn't know these)
- `DashboardScreen()` --calls--> `AccountHubScreen()`  [INFERRED]
  legacy-android/app/src/main/java/com/example/ui/screens/DashboardScreen.kt → legacy-android/app/src/main/java/com/example/ui/screens/AccountHubScreen.kt
- `CommunityHubScreen()` --calls--> `CompanionsScreen()`  [INFERRED]
  legacy-android/app/src/main/java/com/example/ui/screens/CommunityScreen.kt → legacy-android/app/src/main/java/com/example/ui/screens/CompanionsScreen.kt
- `CommunityHubScreen()` --calls--> `DirectMessagesInboxSection()`  [INFERRED]
  legacy-android/app/src/main/java/com/example/ui/screens/CommunityScreen.kt → legacy-android/app/src/main/java/com/example/ui/screens/PrivateChatScreen.kt
- `CommunityHubScreen()` --calls--> `PrivateChatRoomScreen()`  [INFERRED]
  legacy-android/app/src/main/java/com/example/ui/screens/CommunityScreen.kt → legacy-android/app/src/main/java/com/example/ui/screens/PrivateChatScreen.kt
- `DashboardScreen()` --calls--> `CommunityHubScreen()`  [INFERRED]
  legacy-android/app/src/main/java/com/example/ui/screens/DashboardScreen.kt → legacy-android/app/src/main/java/com/example/ui/screens/CommunityScreen.kt

## Import Cycles
- None detected.

## Communities (81 total, 10 thin omitted)

### Community 0 - "DashboardScreen.kt"
Cohesion: 0.05
Nodes (74): androidx, CoroutineScope, Credential, CredentialManager, FirebaseAuth, FirebaseUser, LazyListState, UserProfile (+66 more)

### Community 1 - "database.types.ts"
Cohesion: 0.11
Nodes (22): metadata, upvoteSafetyReportAction(), FlagReportDialog(), FlagReportDialogProps, CATEGORIES, IncidentSubmissionForm(), INDIAN_CITIES, ReportCard() (+14 more)

### Community 2 - "GeoPointModel"
Cohesion: 0.06
Nodes (35): JSONObject, SafeRouteScoringEngine, Flow, LocalNetworkActivityMonitor, NetworkCallback, AreaPresence, ColoredRouteSegment, FamilyPoiNode (+27 more)

### Community 3 - "SafeHerRepository"
Cohesion: 0.07
Nodes (14): handleFirestoreError(), OperationType, CREATE, DELETE, GET, LIST, UPDATE, WRITE (+6 more)

### Community 4 - "DeviceSafetyHelpers"
Cohesion: 0.05
Nodes (31): android, CryptoVault, SecretKey, CapturedLocation, DeviceSafetyHelpers, EmergencyDispatchGateway, ByteArray, Context (+23 more)

### Community 6 - "reports/actions.ts"
Cohesion: 0.15
Nodes (14): vitest, flagSafetyReportAction(), getSafetyReportsFeedAction(), mockFlagsStore, mockReportsStore, __resetMockReports(), submitSafetyReportAction(), FlagReportInput (+6 more)

### Community 7 - "auth/actions.ts"
Cohesion: 0.16
Nodes (24): metadata, signInAction(), signUpAction(), RegisterForm(), ResetPasswordInput, ResetPasswordSchema, SignInInput, SignInSchema (+16 more)

### Community 8 - "admin/page.tsx"
Cohesion: 0.27
Nodes (11): AdminStatsCards(), AdminStatsCardsProps, AuditLogViewer(), AuditLogViewerProps, ModerationQueueTable(), ModerationQueueTableProps, AdminOverviewStats, AuditLogEntry (+3 more)

### Community 9 - "2. Server Actions Specification"
Cohesion: 0.07
Nodes (27): 1. General Request & Response Contracts, 2.1 Authentication Module (`src/features/auth/actions.ts`), 2.2 Profile & DPDP Consent (`src/features/profile/actions.ts`), 2.3 Trip Management (`src/features/trips/actions.ts`), 2.4 Scheduled Check-Ins (`src/features/check-ins/actions.ts`), 2.5 Safety Reports (`src/features/safety-reports/actions.ts`), 2.6 Admin & Moderation (`src/features/moderation/actions.ts`), 2. Server Actions Specification (+19 more)

### Community 10 - "E2eeCryptoManager"
Cohesion: 0.14
Nodes (7): E2eeCryptoManager, EncryptedPayload, ByteArray, SecretKey, LocalIdentityKey, SafeHerSecurityAndCryptoTest, PrivateKey

### Community 11 - "profile/actions.ts"
Cohesion: 0.17
Nodes (15): metadata, cancelAccountDeletionAction(), requestAccountDeletionAction(), toggleConsentAction(), updateProfileAction(), ConsentItem, ConsentSettings(), DeleteAccountModal() (+7 more)

### Community 12 - "lucide-react"
Cohesion: 0.10
Nodes (10): lucide-react, metadata, FirComplaintBuilder(), LegalRightsCardDeck(), PoliceInteractionGuide(), LEGAL_AUTHORITIES_DIRECTORY, STATUTORY_LEGAL_RIGHTS, FirDraftData (+2 more)

### Community 13 - "createClient"
Cohesion: 0.19
Nodes (21): AdminConsolePage(), checkUserRoleAction(), ensureAdminOrModerator(), getAdminOverviewStatsAction(), getAuditLogsAction(), getModerationQueueAction(), mockAuditLogsStore, mockModerationStore (+13 more)

### Community 14 - "contacts/actions.ts"
Cohesion: 0.08
Nodes (34): DestinationsPage(), DestinationDossierPage(), TrustedContactsPage(), addTrustedContact(), deleteTrustedContact(), getTrustedContacts(), mockContactsStore, __resetMockContacts() (+26 more)

### Community 15 - "LoginActivity.kt"
Cohesion: 0.14
Nodes (11): getActiveAppCheckProviderLabel(), Job, StateFlow, ViewModel, ViewModelProvider, PhoneLoginUiState, PhoneLoginViewModel, StepPill() (+3 more)

### Community 16 - "TripCardResolution"
Cohesion: 0.13
Nodes (13): GeminiSafetyService, GroundedSafetyBrief, Bitmap, ByteArray, Flow, Result, ReportClassification, TripCardResolution (+5 more)

### Community 17 - "trips/types.ts"
Cohesion: 0.27
Nodes (10): CheckInsPage(), TripsPage(), getTrips(), ShareTripModal(), ShareTripModalProps, TripCard(), TripCardProps, SharedTripView (+2 more)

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

### Community 22 - "TripDossierHub.tsx"
Cohesion: 0.24
Nodes (10): metadata, TripDossierHub(), BNSS_LEGAL_RIGHTS_SUMMARY, CITY_POLICE_DIRECTORY, SAMPLE_DOSSIER, CityPoliceContact, StaySummary, TravelerMedicalSummary (+2 more)

### Community 23 - "react"
Cohesion: 0.14
Nodes (27): react, zod, cancelCheckIn(), confirmCheckIn(), createCheckIn(), enrichCheckIn(), getActiveCheckIn(), getCheckIns() (+19 more)

### Community 24 - "emergency/page.tsx"
Cohesion: 0.11
Nodes (24): metadata, generateSosMessageAction(), getEmergencyHelplinesAction(), getNearbyEmergencyStationsAction(), EmergencyAudioSiren(), EmergencyHelplineCard(), EmergencyHelplineCardProps, EmergencySosSender() (+16 more)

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

### Community 29 - "supabase/middleware.ts"
Cohesion: 0.19
Nodes (9): @supabase/ssr, @supabase/supabase-js, IMPORTANT: Do not run code between createServerClient and, updateSession(), AUTH_ROUTES, config, middleware(), PROTECTED_PREFIXES (+1 more)

### Community 30 - "stays/data.ts"
Cohesion: 0.19
Nodes (10): metadata, HiddenLensDetectorGuide(), HotelSafetyProtocols(), RoomSafetyAuditor(), DETECTION_TECHNIQUES, HOTEL_SELECTION_RULES, ROOM_AUDIT_ITEMS, DetectionTechnique (+2 more)

### Community 31 - "WeatherSafetyHub.tsx"
Cohesion: 0.23
Nodes (13): metadata, WeatherSafetyHub(), calculateWeatherTransitRisk(), DISASTER_HELPLINES, WEATHER_HOTSPOTS, WEATHER_SURVIVAL_RULES, IMDAlertLevel, TransitMode (+5 more)

### Community 32 - "2. Detailed Phase Breakdown & Deliverables"
Cohesion: 0.11
Nodes (17): 1. Overview of Implementation Phases, 2. Detailed Phase Breakdown & Deliverables, 3. Strict Phase Approval Protocol, HerRoute — Master Implementation Roadmap & Phased Execution Plan, Phase 0: Repository Audit & Environment Baseline (COMPLETED), Phase 10: Admin Dashboard, Moderation & Audit Trail, Phase 11: End-to-End Verification, Security Audit & PWA Setup, Phase 12: Production Deployment Readiness & Handover (+9 more)

### Community 33 - "trips/actions.ts"
Cohesion: 0.11
Nodes (27): TripDetailPage(), TripDetailPageProps, NewTripPage(), SharedTripPage(), SharePageProps, CURATED_DESTINATIONS, addTripStop(), createTrip() (+19 more)

### Community 34 - "HerRoute — Production Deployment Guide & Founder Handbook"
Cohesion: 0.12
Nodes (16): 1. Zero-Budget Production Stack Architecture, 2. Step-by-Step Supabase Database Provisioning, 3. Step-by-Step Vercel Deployment, 4. Post-Deployment Verification Checklist, 5.1 Moderating Community Safety Reports, 5.2 Adding New Verified Emergency Resources, 5.3 Handling DPDP Data Deletion Requests, 5. Day-2 Operational Handbook (+8 more)

### Community 35 - "map/actions.ts"
Cohesion: 0.42
Nodes (7): ExploreSafetyMapPage(), getNearbySafetyReports(), getNearbySafetyResources(), isValidCoordinate(), VERIFIED_SAFETY_REPORTS, VERIFIED_SAFETY_RESOURCES, calculateHaversineDistance()

### Community 36 - "getAuthenticatedUser"
Cohesion: 0.20
Nodes (10): DashboardPage(), metadata, DashboardLayout(), ProfilePage(), BottomNav(), DashboardHeader(), signOutAction(), clearLocalSession() (+2 more)

### Community 37 - "SafeHerViewModel.kt"
Cohesion: 0.22
Nodes (16): ActiveDirectSession, Booking, CommunityMessage, ConsentRecord, DecryptedDirectMessage, DirectMessage, DirectThread, GrievanceTicket (+8 more)

### Community 38 - "devDependencies"
Cohesion: 0.12
Nodes (16): devDependencies, eslint, eslint-config-next, @googlemaps/js-api-loader, jsdom, postcss, tailwindcss, @tailwindcss/postcss (+8 more)

### Community 39 - ".onCreate"
Cohesion: 0.23
Nodes (9): AppCheckVerificationStatus, configureAppCheck(), Context, Intent, verifyAppCheckAttestation(), Activity, Bundle, ComponentActivity (+1 more)

### Community 40 - "PrivateChatScreen.kt"
Cohesion: 0.40
Nodes (9): DirectThreadSummary, DirectMessagesInboxSection(), DirectThreadCard(), EncryptedMessageBubble(), Dp, PaddingValues, PrivateChatRoomScreen(), SafetyVerificationFingerprintDialog() (+1 more)

### Community 41 - "CommunityScreen.kt"
Cohesion: 0.30
Nodes (14): CommunityRoom, CommunityChatRoomView(), CommunityHubScreen(), CommunityMessageBubble(), CommunityRoomCard(), CommunitySegmentTab(), CreateCircleDialog(), Dp (+6 more)

### Community 42 - "UiState"
Cohesion: 0.29
Nodes (7): Error, T, Loading, Success, UiState, AccountHubScreen(), PaddingValues

### Community 43 - "explore/page.tsx"
Cohesion: 0.16
Nodes (20): @googlemaps/js-api-loader, MapCanvas, MapCanvas(), MapCanvasProps, MapThemeMode, MapControls(), MapControlsProps, buildInfoWindowHtml() (+12 more)

### Community 44 - "ActiveJourneyDashboard.tsx"
Cohesion: 0.22
Nodes (10): metadata, ActiveJourneyDashboard(), PRESET_JOURNEYS, GuardianStatus, JourneyDestination, JourneyState, useJourneyGuardian(), ResourceCard() (+2 more)

### Community 45 - "useBatteryAwareLocation.ts"
Cohesion: 0.33
Nodes (4): BatteryManager, BatterySafetyState, NavigatorWithBattery, useBatteryAwareLocation()

### Community 46 - "LoginScreen"
Cohesion: 0.24
Nodes (11): 1. Threat Modeling & OWASP Top 10 Mitigations, 2. Row Level Security (RLS) Implementation Architecture, 3. Secret Management & Defense-in-Depth, HerRoute — Security Architecture & Threat Model, OtpSecuritySnapshot, LoginScreen(), HardenedOtpDigitCells(), Modifier (+3 more)

### Community 47 - "TripsScreen.kt"
Cohesion: 0.22
Nodes (11): PaddingValues, Trip, NewTripDialog(), TripAiDetailDialog(), TripListCard(), TripsScreen(), AiTaskState, Error (+3 more)

### Community 48 - "dependencies"
Cohesion: 0.15
Nodes (13): dependencies, clsx, @hookform/resolvers, lucide-react, maplibre-gl, next, react, react-dom (+5 more)

### Community 49 - "Success"
Cohesion: 0.21
Nodes (5): ByteArray, StateFlow, T, QuintSignal, Success

### Community 51 - "HerRoute — Production Deployment & Operational Runbook"
Cohesion: 0.15
Nodes (12): 1. Executive Architecture Summary, 2. Environment Variables Configuration, 3. Database & PostGIS Setup, 4. Scheduled Check-In Escalation Cron, 5. Production Build & Verification Commands, 6. Complete Inventory of 28 Production Routes, 7. Knowledge Graph & Future Agent Handoff (`/graphify`), Google Maps API Key Hardening (+4 more)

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
Cohesion: 0.14
Nodes (18): metadata, metadata, viewport, MedicalSharePageProps, PublicMedicalSharePage(), ServiceWorkerRegister(), MedicalEmergencyHub(), COMMON_ALLERGIES (+10 more)

### Community 57 - "OnVerificationStateChangedCallbacks"
Cohesion: 0.29
Nodes (5): FirebaseException, EnterOtp, EnterPhone, PhoneAuthStep, OnVerificationStateChangedCallbacks

### Community 58 - "route.ts"
Cohesion: 0.73
Nodes (4): GET(), handleCronExecution(), POST(), triggerEscalationCheck()

### Community 59 - "NormalizedPhoneResult"
Cohesion: 0.36
Nodes (4): Invalid, NormalizedPhoneResult, PhoneNumberNormalizer, Valid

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

### Community 66 - "SafeRouteMapScreen.kt"
Cohesion: 0.05
Nodes (75): BitmapDescriptor, BitmapDrawable, Canvas, GeoPoint, Bitmap, PostcardArtSpec, TripPostcardRenderer, GlowingSafeZone (+67 more)

### Community 67 - "HerRoute — Technical Requirements Document (TRD)"
Cohesion: 0.33
Nodes (5): 1. System Topology & Technology Stack, 2. Infrastructure Budget & Free-Tier Operational Limits, 3. Performance & Quality Attributes (SLOs), 4. Error Handling & Resilience Architecture, HerRoute — Technical Requirements Document (TRD)

### Community 69 - "gradlew"
Cohesion: 0.83
Nodes (3): gradlew script, die(), warn()

### Community 71 - "vercel.json"
Cohesion: 0.50
Nodes (3): crons, framework, $schema

### Community 88 - "next"
Cohesion: 0.17
Nodes (7): nextConfig, next, metadata, metadata, resetPasswordAction(), ForgotPasswordForm(), LoginForm()

## Knowledge Gaps
- **352 isolated node(s):** `EnterPhone`, `CREATE`, `UPDATE`, `DELETE`, `LIST` (+347 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 478 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `SafeHerViewModel` connect `SafeHerViewModel` to `DashboardScreen.kt`, `SafeRouteMapScreen.kt`, `GeoPointModel`, `DeviceSafetyHelpers`, `SafeHerViewModel.kt`, `PrivateChatScreen.kt`, `CommunityScreen.kt`, `UiState`, `TripsScreen.kt`, `TripCardResolution`, `Success`, `CompanionsScreen.kt`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Why does `lucide-react` connect `lucide-react` to `database.types.ts`, `auth/actions.ts`, `admin/page.tsx`, `profile/actions.ts`, `contacts/actions.ts`, `trips/types.ts`, `package.json`, `TripDossierHub.tsx`, `react`, `emergency/page.tsx`, `transit-safety/page.tsx`, `stays/data.ts`, `WeatherSafetyHub.tsx`, `trips/actions.ts`, `getAuthenticatedUser`, `explore/page.tsx`, `ActiveJourneyDashboard.tsx`, `medical/data.ts`, `next`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Why does `DeviceSafetyHelpers` connect `DeviceSafetyHelpers` to `DashboardScreen.kt`, `SafeRouteMapScreen.kt`, `UiState`, `TripsScreen.kt`, `CompanionsScreen.kt`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **What connects `EnterPhone`, `CREATE`, `UPDATE` to the rest of the system?**
  _352 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `DashboardScreen.kt` be split into smaller, more focused modules?**
  _Cohesion score 0.050817160367722165 - nodes in this community are weakly interconnected._
- **Should `database.types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10752688172043011 - nodes in this community are weakly interconnected._
- **Should `GeoPointModel` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._