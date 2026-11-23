# HerRoute 🛡️✈️
### India-First Women-First Travel Safety & Intelligence Platform

HerRoute is a production-ready, evidence-based travel safety companion and intelligence platform built specifically for solo female travelers across India. Engineered with a zero-budget, solo-founder sustainable architecture, HerRoute combines PostGIS spatial calculations, 100% Row Level Security, offline PWA capabilities, and strict compliance with the **Digital Personal Data Protection (DPDP) Act 2023**.

---

## 🌟 Core Features & Modules

### 1. 🚨 Emergency Hub & Official Indian Helplines (`/emergency`)
* **1-Tap Direct Dialing:** Instant calling buttons with `tel:` URI for official Indian national emergency services:
  * **112:** National Emergency Response Support System (ERSS - Police, Fire, Ambulance).
  * **1090:** Women Power Line (WPL - specialized anti-harassment squad).
  * **181:** National Women's Helpline (Crisis counseling & medical assistance).
  * **139:** Rail Madad & Railway Protection Force (On-board train passenger security).
  * **1091:** Women in Distress Desk (Local police commissionerate squad).
  * **108:** Emergency Medical Ambulance Service.
* **Instant GPS SOS Location Dispatch:** Detects phone GPS, generates high-precision coordinates, and formats a pre-filled WhatsApp and SMS distress message with a direct Google Maps pin.
* **Proximity Station Finder:** Ranks nearest verified police stations, all-women help desks, and 24/7 hospitals by real-time distance.

### 2. 🗺️ Live Safety Intelligence & Vector Maps (`/explore`, `/destinations`)
* **Vector Map Engine:** MapLibre GL with CARTO Positron open tiles (zero per-tile fees).
* **Multi-Factor City Dossiers:** Safety score, night lighting index, transit reliability rating, and verified resources for Indian tourism hubs (e.g. Jaipur, Bengaluru, Mumbai, Goa).
* **Curated Local Advice:** Specific cultural norms, daytime/nighttime transit guidelines, and pre-paid auto booth locations.

### 3. 👥 Trusted Contacts Hub (`/trusted-contacts`)
* **Indian E.164 Normalization:** Automatically standardizes Indian 10-digit mobile numbers to `+91[6-9]XXXXXXXXX`.
* **Strict 5-Contact Invariant:** Enforces a hard limit of 5 trusted emergency guardians to prevent alert fatigue and protect family privacy.

### 4. 🧳 Solo Journeys & Cryptographic Share Tokens (`/trips`, `/share/[token]`)
* **Trip Lifecycle:** Plan and manage solo itineraries with ordered stops, arrival/departure milestones, and emergency lodging notes.
* **Read-Only Family Tracking:** Generates an unguessable 48-character cryptographic share token allowing family members to view live itinerary and safety status without creating an account.

### 5. ⏱️ Scheduled Check-Ins & Automated Escalation (`/check-ins`)
* **1-Tap 'I am Safe' Confirmation:** Instant check-in confirmation that logs timestamp and location.
* **Grace Period Engine:** Configurable grace periods (15, 30, 60 mins).
* **Background Escalation Cron:** `/api/cron/check-missed-checkins` runs on a 15-minute schedule to detect overdue check-ins and trigger emergency contact notifications.

### 6. 📢 Community Safety Reports & Auto-Quarantine (`/emergency`)
* **Hazard & Safe Haven Reporting:** Crowd-sourced reports on poor street lighting, catcalling/harassment hotspots, 24/7 pharmacies, and safe establishments.
* **Anti-Spam Auto-Quarantine:** Any report receiving 3 or more community flags is automatically quarantined from the public map pending moderator review.

### 7. 🏛️ Admin Moderation & DPDP Audit Trail (`/admin`)
* **Role-Based Access Control (RBAC):** Protected console for administrators and safety moderators (`admin`, `moderator`, `user`).
* **Moderation Pipeline:** Audit queue to approve, reject, or quarantine reports with mandatory justification notes.
* **Immutable Compliance Ledger:** Records all data access and moderation actions in an immutable `audit_logs` table under the DPDP Act 2023.

### 8. 📱 Progressive Web App (PWA) & Security Hardening
* **PWA Installable:** Installable on Android and iOS homescreens with App Shortcuts (Emergency 112, Check-In, Live Map).
* **Banking-Grade Headers:** HSTS, X-Frame-Options: `DENY`, X-Content-Type-Options: `nosniff`, and Cross-Origin-Opener-Policy: `same-origin`.

---

## 🛠️ Architecture & Tech Stack

| Layer | Technology | Details |
| :--- | :--- | :--- |
| **Frontend Framework** | **Next.js 15 (App Router)** | React 19, Server Components, Server Actions, TypeScript (Strict Mode) |
| **Styling & UI** | **Tailwind CSS v4** | Dark-mode native palette (`#0a0e17`), responsive flex/grid layouts |
| **Database & GIS** | **Supabase (PostgreSQL 15+)** | PostGIS spatial extension (`ST_DWithin`, `ST_Distance`), 100% RLS Policies |
| **Authentication** | **Supabase SSR Auth** | Secure cookie sessions, explicit DPDP consent recording |
| **Mapping Engine** | **MapLibre GL** | High-performance WebGL vector tiles via CARTO Positron |
| **Validation** | **Zod v3** | Strict schema validation at runtime across all Server Actions |
| **Testing** | **Vitest** | 77 automated unit, integration, and E2E tests (100% pass rate) |
| **Hosting** | **Vercel** | Edge network, automatic SSL, scheduled Cron background workers |

---

## 📋 Route Catalog (19 Routes)

```text
Route (app)                                 Type      Description
┌ ○ /                                       Static    Hero Landing Page & Value Proposition
├ ○ /_not-found                             Static    404 Error Screen with Safe Return Link
├ ○ /admin                                  Static    Moderator Console & DPDP Audit Ledger
├ ƒ /api/cron/check-missed-checkins         Dynamic   Automated Escalation Cron Handler
├ ƒ /check-ins                              Dynamic   Scheduled Safety Check-In Deck
├ ƒ /dashboard                              Dynamic   Authenticated User Portal
├ ƒ /destinations                           Dynamic   Indian Cities Safety Directory
├ ƒ /destinations/[slug]                    Dynamic   City Safety Dossier (e.g. Jaipur)
├ ○ /emergency                              Static    112 Helplines Hub, SOS Builder & Reports
├ ƒ /explore                                Dynamic   Interactive MapLibre Safety Map
├ ○ /forgot-password                        Static    Password Reset Flow
├ ○ /icon.svg                               Static    Native Multi-Resolution Favicon
├ ○ /login                                  Static    DPDP-Compliant Login Screen
├ ƒ /profile                                Dynamic   Account & Privacy Settings
├ ○ /register                               Static    User Onboarding & Explicit Consent
├ ƒ /share/[token]                          Dynamic   Cryptographic Read-Only Family Tracking
├ ƒ /trips                                  Dynamic   Solo Itinerary Deck
├ ƒ /trips/[id]                             Dynamic   Trip Detail View & Stops
├ ƒ /trips/new                              Dynamic   New Journey Creation Wizard
└ ƒ /trusted-contacts                       Dynamic   Emergency Contacts Hub (5 max)
```

---

## 🚀 Local Development Setup

### 1. Prerequisites
* **Node.js:** v18.18+ or v20+ (Node v24 tested)
* **pnpm:** v9+ or v10+

### 2. Clone & Install
```bash
git clone https://github.com/your-username/safeher-travel.git
cd safeher-travel
pnpm install
```

### 3. Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
Fill in your Supabase project URL and anon key (or run locally in resilient mock mode).

### 4. Run Development Server
```bash
pnpm dev
# Server listening on http://localhost:3000
```

### 5. Automated Testing & Verification
```bash
# Run all 77 automated tests
pnpm test

# Run TypeScript strict typecheck
pnpm typecheck

# Build production bundle
pnpm build
```

---

## 🔒 Security & Privacy Notice

* **Informational Safety Companion:** HerRoute provides objective travel safety intelligence, peer-sourced hazard alerts, and scheduled check-in workflows. HerRoute is **not** a government emergency dispatch agency or law enforcement service. In any immediate physical danger, users are directed to dial **112** directly.
* **DPDP Act 2023 Compliance:** Personal telephone numbers of trusted contacts and real-time itinerary check-in timestamps are locked under PostgreSQL Row Level Security (RLS) and accessible solely by authenticated account holders.
* **Zero Secrets Committed:** All sensitive keys are strictly managed via environment variables and untracked by Git.

---

## 📄 License
Licensed under the [MIT License](LICENSE).
