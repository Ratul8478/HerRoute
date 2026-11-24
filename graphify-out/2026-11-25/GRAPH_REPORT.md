# Graph Report - safeher-travel  (2026-11-24)

## Corpus Check
- 251 files · ~336,266 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 26 file(s) not represented in the graph (top: .xml 12, (none) 2, .ttf 2)

## Summary
- 1622 nodes · 3780 edges · 81 communities (65 shown, 11 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `26d3520d`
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
- lucide-react
- 2. Server Actions Specification
- E2eeCryptoManager
- profile/actions.ts
- legal-rights/page.tsx
- admin/actions.ts
- contacts/actions.ts
- LoginActivity.kt
- TripCardResolution
- LocalNetworkActivityMonitor
- P0 — Core MVP Modules
- CompanionsScreen.kt
- package.json
- 🌟 Core Features & Modules
- TripDossierHub.tsx
- react
- emergency/actions.ts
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
- explore/page.tsx
- createClient
- SafeHerViewModel.kt
- devDependencies
- .onCreate
- PrivateChatScreen.kt
- CommunityScreen.kt
- UiState
- MapCanvas.tsx
- ActiveJourneyDashboard.tsx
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
- NormalizedPhoneResult
- .onCreate
- firestore.test.js
- scripts
- HerRoute — System Architecture & Component Topology
- PhoneNumberNormalizerTest
- vitest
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
7. `DeviceSafetyHelpers` - 26 edges
8. `vitest` - 26 edges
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

## Communities (81 total, 11 thin omitted)

### Community 0 - "DashboardScreen.kt"
Cohesion: 0.06
Nodes (66): androidx, CoroutineScope, Credential, CredentialManager, FirebaseAuth, FirebaseUser, LazyListState, UserProfile (+58 more)

### Community 1 - "database.types.ts"
Cohesion: 0.15
Nodes (17): upvoteSafetyReportAction(), FlagReportDialog(), FlagReportDialogProps, ReportCard(), ReportCardProps, SubmitReportModal(), SubmitReportModalProps, FlagReason (+9 more)

### Community 2 - "GeoPointModel"
Cohesion: 0.08
Nodes (30): JSONObject, SafeRouteScoringEngine, AreaPresence, ColoredRouteSegment, FamilyPoiNode, GeocodedPlace, GeoPointModel, LocalNetworkActivitySnapshot (+22 more)

### Community 3 - "SafeHerRepository"
Cohesion: 0.07
Nodes (15): handleFirestoreError(), OperationType, CREATE, DELETE, GET, LIST, UPDATE, WRITE (+7 more)

### Community 4 - "DeviceSafetyHelpers"
Cohesion: 0.05
Nodes (31): android, CryptoVault, SecretKey, CapturedLocation, DeviceSafetyHelpers, EmergencyDispatchGateway, ByteArray, Context (+23 more)

### Community 6 - "reports/actions.ts"
Cohesion: 0.15
Nodes (18): metadata, flagSafetyReportAction(), getSafetyReportsFeedAction(), mockFlagsStore, mockReportsStore, __resetMockReports(), submitSafetyReportAction(), CATEGORIES (+10 more)

### Community 7 - "auth/actions.ts"
Cohesion: 0.13
Nodes (24): DashboardLayout(), BottomNav(), DashboardHeader(), signInAction(), signOutAction(), signUpAction(), RegisterForm(), ResetPasswordInput (+16 more)

### Community 8 - "lucide-react"
Cohesion: 0.13
Nodes (10): lucide-react, metadata, EmergencyAudioSiren(), EmergencyHelplineCard(), EmergencyHelplineCardProps, CallStage, FakeCallSimulator(), PRESET_CALLERS (+2 more)

### Community 9 - "2. Server Actions Specification"
Cohesion: 0.07
Nodes (27): 1. General Request & Response Contracts, 2.1 Authentication Module (`src/features/auth/actions.ts`), 2.2 Profile & DPDP Consent (`src/features/profile/actions.ts`), 2.3 Trip Management (`src/features/trips/actions.ts`), 2.4 Scheduled Check-Ins (`src/features/check-ins/actions.ts`), 2.5 Safety Reports (`src/features/safety-reports/actions.ts`), 2.6 Admin & Moderation (`src/features/moderation/actions.ts`), 2. Server Actions Specification (+19 more)

### Community 10 - "E2eeCryptoManager"
Cohesion: 0.14
Nodes (7): E2eeCryptoManager, EncryptedPayload, ByteArray, SecretKey, LocalIdentityKey, SafeHerSecurityAndCryptoTest, PrivateKey

### Community 11 - "profile/actions.ts"
Cohesion: 0.20
Nodes (12): zod, cancelAccountDeletionAction(), requestAccountDeletionAction(), DeleteAccountModal(), DeleteAccountModalProps, ToggleConsentInput, ToggleConsentSchema, UpdateProfileInput (+4 more)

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
Nodes (13): GeminiSafetyService, GroundedSafetyBrief, Bitmap, ByteArray, Flow, Result, ReportClassification, TripCardResolution (+5 more)

### Community 17 - "LocalNetworkActivityMonitor"
Cohesion: 0.27
Nodes (5): Flow, LocalNetworkActivityMonitor, NetworkCallback, Network, NetworkCapabilities

### Community 18 - "P0 — Core MVP Modules"
Cohesion: 0.09
Nodes (21): 1. Problem Statement, 2. Product Vision & Non-Goals, 3. User Personas, 4.10 Admin & Moderation Console, 4.1 Authentication & RBAC, 4.2 User Profile & DPDP Consent Management, 4.3 Safety Intelligence, 4.4 Destination Safety Map (+13 more)

### Community 19 - "CompanionsScreen.kt"
Cohesion: 0.17
Nodes (18): CompanionConnection, CompanionProfile, CompanionVerificationBadge, BACKGROUND_CHECKED, ID_VERIFIED, PHONE_VERIFIED, VOUCHED_SISTER, ApplyCompanionDialog() (+10 more)

### Community 20 - "package.json"
Cohesion: 0.09
Nodes (22): description, name, private, version, eslint, eslint-config-next, @googlemaps/js-api-loader, @hookform/resolvers (+14 more)

### Community 21 - "🌟 Core Features & Modules"
Cohesion: 0.09
Nodes (21): 1. 🚨 Emergency Hub & Official Indian Helplines (`/emergency`), 1. Prerequisites, 2. Clone & Install, 2. 🗺️ Live Safety Intelligence & Vector Maps (`/explore`, `/destinations`), 3. Environment Variables, 3. 👥 Trusted Contacts Hub (`/trusted-contacts`), 4. Run Development Server, 4. 🧳 Solo Journeys & Cryptographic Share Tokens (`/trips`, `/share/[token]`) (+13 more)

### Community 22 - "TripDossierHub.tsx"
Cohesion: 0.24
Nodes (10): metadata, TripDossierHub(), BNSS_LEGAL_RIGHTS_SUMMARY, CITY_POLICE_DIRECTORY, SAMPLE_DOSSIER, CityPoliceContact, StaySummary, TravelerMedicalSummary (+2 more)

### Community 23 - "react"
Cohesion: 0.12
Nodes (19): react, DestinationsPage(), DestinationDossierPage(), getDestinationBySlug(), getDestinations(), DestinationCard(), DestinationCardProps, SafetyScoreGauge() (+11 more)

### Community 24 - "emergency/actions.ts"
Cohesion: 0.15
Nodes (19): generateSosMessageAction(), getEmergencyHelplinesAction(), getNearbyEmergencyStationsAction(), EmergencySosSender(), NearestStationsList(), EMERGENCY_LEGAL_DISCLAIMER, INDIA_EMERGENCY_HELPLINES, EmergencyNearbyQueryInput (+11 more)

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
Cohesion: 0.12
Nodes (15): metadata, metadata, viewport, ServiceWorkerRegister(), MetroCoachNavigator(), ChecklistItem, DEFAULT_CHECKLIST, NightTravelChecklist() (+7 more)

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
Cohesion: 0.06
Nodes (66): GET(), handleCronExecution(), POST(), CheckInsPage(), TripDetailPage(), TripDetailPageProps, NewTripPage(), TripsPage() (+58 more)

### Community 34 - "HerRoute — Production Deployment Guide & Founder Handbook"
Cohesion: 0.12
Nodes (16): 1. Zero-Budget Production Stack Architecture, 2. Step-by-Step Supabase Database Provisioning, 3. Step-by-Step Vercel Deployment, 4. Post-Deployment Verification Checklist, 5.1 Moderating Community Safety Reports, 5.2 Adding New Verified Emergency Resources, 5.3 Handling DPDP Data Deletion Requests, 5. Day-2 Operational Handbook (+8 more)

### Community 35 - "explore/page.tsx"
Cohesion: 0.14
Nodes (18): ExploreSafetyMapPage(), getNearbySafetyReports(), getNearbySafetyResources(), isValidCoordinate(), MapCanvasProps, MapControls(), MapControlsProps, VERIFIED_SAFETY_REPORTS (+10 more)

### Community 36 - "createClient"
Cohesion: 0.16
Nodes (16): DashboardPage(), metadata, metadata, ProfilePage(), performModerationActionAction(), recordAuditLogAction(), toggleConsentAction(), updateProfileAction() (+8 more)

### Community 37 - "SafeHerViewModel.kt"
Cohesion: 0.26
Nodes (14): Booking, CommunityMessage, CommunityRoom, ConsentRecord, DirectMessage, DirectThread, GrievanceTicket, SafeHerConstants (+6 more)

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
Cohesion: 0.30
Nodes (13): CommunityChatRoomView(), CommunityHubScreen(), CommunityMessageBubble(), CommunityRoomCard(), CommunitySegmentTab(), CreateCircleDialog(), Dp, ImageVector (+5 more)

### Community 42 - "UiState"
Cohesion: 0.29
Nodes (7): Error, T, Loading, Success, UiState, AccountHubScreen(), PaddingValues

### Community 43 - "MapCanvas.tsx"
Cohesion: 0.35
Nodes (8): MapCanvas, MapCanvas(), MapThemeMode, buildInfoWindowHtml(), buildReportInfoWindowHtml(), escapeHtml(), getMarkerSvgIcon(), GOOGLE_MAPS_DARK_STYLE

### Community 44 - "ActiveJourneyDashboard.tsx"
Cohesion: 0.26
Nodes (8): metadata, ActiveJourneyDashboard(), PRESET_JOURNEYS, GuardianStatus, JourneyDestination, JourneyState, useJourneyGuardian(), formatDistance()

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
Cohesion: 0.20
Nodes (15): metadata, MedicalSharePageProps, PublicMedicalSharePage(), MedicalEmergencyHub(), COMMON_ALLERGIES, COMMON_CONDITIONS, getMedicalProfileByToken(), GOOD_SAMARITAN_LAW (+7 more)

### Community 57 - "OnVerificationStateChangedCallbacks"
Cohesion: 0.29
Nodes (5): FirebaseException, EnterOtp, EnterPhone, PhoneAuthStep, OnVerificationStateChangedCallbacks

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

### Community 66 - "SafeRouteMapScreen.kt"
Cohesion: 0.05
Nodes (77): BitmapDescriptor, BitmapDrawable, Canvas, GeoPoint, Bitmap, PostcardArtSpec, TripPostcardRenderer, GlowingSafeZone (+69 more)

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
Cohesion: 0.16
Nodes (7): next, metadata, metadata, metadata, resetPasswordAction(), ForgotPasswordForm(), LoginForm()

## Knowledge Gaps
- **352 isolated node(s):** `EnterPhone`, `CREATE`, `UPDATE`, `DELETE`, `LIST` (+347 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 478 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `SafeHerViewModel` connect `SafeHerViewModel` to `DashboardScreen.kt`, `SafeRouteMapScreen.kt`, `GeoPointModel`, `DeviceSafetyHelpers`, `SafeHerViewModel.kt`, `SafeHerRepository`, `PrivateChatScreen.kt`, `CommunityScreen.kt`, `UiState`, `TripsScreen.kt`, `TripCardResolution`, `Success`, `CompanionsScreen.kt`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Why does `lucide-react` connect `lucide-react` to `database.types.ts`, `reports/actions.ts`, `auth/actions.ts`, `profile/actions.ts`, `legal-rights/page.tsx`, `admin/actions.ts`, `contacts/actions.ts`, `package.json`, `TripDossierHub.tsx`, `react`, `emergency/actions.ts`, `transit-safety/page.tsx`, `stays/data.ts`, `WeatherSafetyHub.tsx`, `trips/actions.ts`, `explore/page.tsx`, `createClient`, `MapCanvas.tsx`, `ActiveJourneyDashboard.tsx`, `medical/data.ts`, `next`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Why does `react` connect `react` to `database.types.ts`, `reports/actions.ts`, `auth/actions.ts`, `lucide-react`, `profile/actions.ts`, `legal-rights/page.tsx`, `admin/actions.ts`, `contacts/actions.ts`, `package.json`, `TripDossierHub.tsx`, `emergency/actions.ts`, `transit-safety/page.tsx`, `stays/data.ts`, `WeatherSafetyHub.tsx`, `trips/actions.ts`, `explore/page.tsx`, `createClient`, `MapCanvas.tsx`, `ActiveJourneyDashboard.tsx`, `medical/data.ts`, `next`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **What connects `EnterPhone`, `CREATE`, `UPDATE` to the rest of the system?**
  _352 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `DashboardScreen.kt` be split into smaller, more focused modules?**
  _Cohesion score 0.05980861244019139 - nodes in this community are weakly interconnected._
- **Should `GeoPointModel` be split into smaller, more focused modules?**
  _Cohesion score 0.07522774022920953 - nodes in this community are weakly interconnected._
- **Should `SafeHerRepository` be split into smaller, more focused modules?**
  _Cohesion score 0.07086834733893557 - nodes in this community are weakly interconnected._