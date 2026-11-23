# HerRoute — System Architecture & Component Topology

**Project:** HerRoute  
**Architecture Style:** Modular Monolith within Next.js App Router  
**Document Status:** Approved Architectural Specification  

---

## 1. High-Level Architecture Overview

HerRoute uses a disciplined Modular Monolith architecture. The application is logically partitioned into discrete layers with strictly enforced boundaries:

```mermaid
flowchart TD
    subgraph PresentationLayer["1. Presentation Layer (Next.js 15 + React 19)"]
        PublicViews["Public Routes (Landing, About, Safety Disclosures)"]
        AuthViews["Auth Routes (Login, Register, Password Recovery)"]
        DashboardViews["Dashboard Routes (Trips, Check-Ins, Contacts, Emergency)"]
        AdminViews["Admin Routes (Moderation Queue, Resource Manager, Audit)"]
        ShadcnUI["Reusable UI Components (Dialogs, Toasts, Badges, Forms)"]
        MapComponents["MapLibre Canvas & Layer Overlays"]
    end

    subgraph ApplicationLayer["2. Application / Domain Layer"]
        InputSanitizer["Zod Validation & Sanitization Engine"]
        AuthGuard["Server-Side Session & RBAC Authorization Guard"]
        TripDomain["Trip & Itinerary Domain Service"]
        CheckInDomain["Check-In & Escalation Domain Service"]
        SafetyDomain["Safety Intelligence & Spatial Geo Service"]
        ModerationDomain["Community Moderation & Audit Service"]
    end

    subgraph DataAccessLayer["3. Data Access Layer (DAL)"]
        SupabaseClientSSR["Supabase SSR Client (User Token / RLS Context)"]
        SupabaseAdminClient["Supabase Admin Client (Service Role for Crons)"]
        QueryMappers["Data Transfer Objects (DTO) & Type Mappers"]
    end

    subgraph DatabaseLayer["4. Database & Storage Layer (Supabase / PostgreSQL)"]
        PGAuth["auth.users (Managed Identity)"]
        PGEntities["20 Core Relational Tables"]
        PostGIS["PostGIS Spatial Engine (ST_DWithin, ST_Centroid)"]
        RLS["Row Level Security Policies (100% Coverage)"]
        StorageBuckets["Private S3 Buckets (evidence/, avatars/)"]
    end

    subgraph ExternalLayer["5. External Integration Layer"]
        OSM_Tiles["OpenStreetMap / MapLibre Tile Servers"]
        WebPush_Service["Web Push (VAPID) / Firebase Cloud Messaging"]
        Razorpay_Gateway["Razorpay Payment Gateway (UPI / Webhooks)"]
    end

    PresentationLayer -->|Server Actions / Form Mutations| ApplicationLayer
    ApplicationLayer -->|Validated Requests| DataAccessLayer
    DataAccessLayer -->|Scoped Queries / RLS| DatabaseLayer
    ApplicationLayer -->|Dispatch Events| ExternalLayer
    PresentationLayer -->|Render Tiles| OSM_Tiles
```

---

## 2. Directory Layout & Module Structure

The project implements a feature-sliced modular architecture under `src/`:

```
herroute/
├── public/
│   ├── icons/                    # PWA icons & emergency markers
│   ├── images/                   # Optimized vector illustrations
│   ├── manifest.json             # PWA Web App Manifest
│   └── sw.js                     # Service Worker for offline emergency cache
├── src/
│   ├── app/                      # Next.js App Router (Routing & Layouts Only)
│   │   ├── (public)/             # Landing, About, Safety Transparency
│   │   ├── (auth)/               # Login, Register, Forgot Password
│   │   ├── (dashboard)/          # Authenticated Traveler Portal
│   │   │   ├── dashboard/
│   │   │   ├── destinations/
│   │   │   ├── trips/
│   │   │   ├── check-ins/
│   │   │   ├── trusted-contacts/
│   │   │   ├── emergency/
│   │   │   └── profile/
│   │   ├── admin/                # Role-gated Admin & Moderator Portal
│   │   └── api/                  # Webhook & Cron Route Handlers
│   ├── components/               # Pure UI Component Library
│   │   ├── ui/                   # shadcn/ui primitives (button, dialog, card, input)
│   │   ├── layout/               # Header, Footer, BottomNavigation, Shell
│   │   ├── forms/                # Form wrappers with React Hook Form
│   │   ├── maps/                 # MapLibre container, markers, controls
│   │   └── safety/               # Safety scorecards, badges, disclaimers
│   ├── features/                 # Domain Modules (Logic + Data Access)
│   │   ├── auth/                 # Sign-in actions, auth listeners, session hooks
│   │   ├── profile/              # Profile updates, DPDP consent, deletion requests
│   │   ├── destinations/         # Destination search, spatial queries
│   │   ├── safety-reports/       # Report submission, evidence upload, flagging
│   │   ├── trips/                # Trip creation, stop management, trip sharing
│   │   ├── check-ins/            # Check-in timers, 1-tap safe confirmation, cron worker
│   │   ├── trusted-contacts/     # Contact management, verification, notifications
│   │   ├── emergency/            # Helpline listings, GPS nearest resource lookup
│   │   └── moderation/           # Moderator review queue, audit log dispatch
│   ├── lib/                      # Cross-Cutting Shared Utilities
│   │   ├── supabase/             # Client & Server SSR Supabase initializers
│   │   ├── security/             # CSRF token helpers, rate-limiters, password utils
│   │   ├── validation/           # Shared Zod validation schemas
│   │   ├── notifications/        # Web Push / FCM dispatch helpers
│   │   └── utils/                # Date formatting, phone normalizers, class merger
│   ├── config/                   # Site config, emergency numbers, route constants
│   ├── hooks/                    # Reusable React hooks (useGeolocation, useOnlineStatus)
│   └── types/                    # Core TypeScript database & domain types
├── supabase/
│   ├── migrations/               # Versioned SQL migrations (PostGIS + RLS)
│   ├── seed.sql                  # Verified Indian cities & resource seed data
│   └── tests/                    # Database RLS authorization tests
└── tests/
    ├── unit/                     # Vitest unit tests for domain logic
    ├── integration/              # Server Action validation tests
    └── e2e/                      # Playwright end-to-end browser tests
```

---

## 3. Core Data Flow & Separation of Concerns

### Presentation to Persistence Flow
1. **User Interaction:** User fills out a form (e.g., adding a new trip).
2. **Client Validation:** Form inputs are validated in real-time via React Hook Form and Zod client schemas.
3. **Server Action Invocation:** Form submits directly to an authenticated Next.js Server Action (`createTripAction`).
4. **Server Authorization:** Server Action extracts the user session using `@supabase/ssr` cookies. If unauthenticated, it terminates immediately with an authorization error.
5. **Domain Processing:** Business rules are executed (e.g., validating date ranges, generating unique share tokens).
6. **Data Access:** Action interacts with PostgreSQL via the typed Supabase client. Row Level Security guarantees that the user can only insert records referencing their own `user_id`.
7. **Cache Invalidation & Revalidation:** Next.js `revalidatePath('/trips')` triggers optimistic UI update with fresh server-rendered HTML.

---

## 4. Key Architectural Safeguards

1. **No Direct Client Database Access:** Frontend components never construct arbitrary SQL queries. All operations pass through Server Actions or typed domain helpers.
2. **Never Expose Sensitive Keys:** The Supabase `service_role` key is never bundled in frontend code. It is only accessible to backend cron endpoints running in secure server runtime environments.
3. **Fail-Closed Permissions:** Default RLS policy on all tables is `DENY ALL`. Access is explicitly granted only where conditions (`auth.uid() = user_id`) evaluate to true.
4. **Rate Limiting:** Public endpoints (login, report submissions) employ IP-based sliding window rate limiting via in-memory / edge middleware guards.
