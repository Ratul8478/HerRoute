# HerRoute — Master Implementation Roadmap & Phased Execution Plan

**Methodology:** Architecture-first, documentation-driven, approval-gated implementation  
**Principle:** Small, verifiable slices. Never implement a phase without prior explicit founder approval.  
**Target Platform:** Next.js App Router Web Application + Progressive Web App (PWA)  
**Document Status:** Master Operational Roadmap  

---

## 1. Overview of Implementation Phases

```
+---------------------------------------------------------------------------------+
|                         PHASED IMPLEMENTATION PIPELINE                          |
+---------+------------------------------------------------+----------------------+
| Phase   | Scope / Objective                              | Status               |
+---------+------------------------------------------------+----------------------+
| Phase 0 | Repository Audit & Environment Baseline        | COMPLETED            |
+---------+------------------------------------------------+----------------------+
| Phase 1 | Technical Architecture & Core Documentation    | IN REVIEW / APPROVAL |
+---------+------------------------------------------------+----------------------+
| Phase 2 | UI/UX Design System, Tokens & Screen Specs     | QUEUED (Next)        |
+---------+------------------------------------------------+----------------------+
| Phase 3 | Next.js Scaffolding & Modern Tooling Setup     | QUEUED               |
+---------+------------------------------------------------+----------------------+
| Phase 4 | Supabase Database Schema, PostGIS & RLS        | QUEUED               |
+---------+------------------------------------------------+----------------------+
| Phase 5 | Authentication & Profile Modules (DPDP)        | QUEUED               |
+---------+------------------------------------------------+----------------------+
| Phase 6 | Safety Intelligence & MapLibre Mapping         | QUEUED               |
+---------+------------------------------------------------+----------------------+
| Phase 7 | Trip Management & Trusted Contacts             | QUEUED               |
+---------+------------------------------------------------+----------------------+
| Phase 8 | Scheduled Check-Ins & Missed-Checkin Escalation| QUEUED               |
+---------+------------------------------------------------+----------------------+
| Phase 9 | Emergency Hub & Sourced Community Reports      | QUEUED               |
+---------+------------------------------------------------+----------------------+
| Phase 10| Admin Dashboard, Moderation & Audit Trail      | QUEUED               |
+---------+------------------------------------------------+----------------------+
| Phase 11| End-to-End Verification, Security & PWA Offline| QUEUED               |
+---------+------------------------------------------------+----------------------+
| Phase 12| Production Deployment Readiness & Launch       | QUEUED               |
+---------+------------------------------------------------+----------------------+
```

---

## 2. Detailed Phase Breakdown & Deliverables

### Phase 0: Repository Audit & Environment Baseline (COMPLETED)
* Inspected existing workspace (`D:\Users\Mr.Ratul\safeher-travel`).
* Discovered legacy Android/Firebase code and restored workspace files.
* Configured and protected `.env` and `.env.local` with strict `.gitignore` rules.

### Phase 1: Technical Architecture & Core Documentation (CURRENT)
* Deliverables:
  * `docs/PRD.md` — Complete Product Requirements Document.
  * `docs/TRD.md` — Technical Requirements Document & Free-Tier Budget.
  * `docs/SYSTEM_ARCHITECTURE.md` — Modular Monolith Component Topology & Data Flow.
  * `docs/DATABASE_SCHEMA.md` — 20-Entity PostgreSQL ER Diagram, PostGIS models, and RLS policies.
  * `docs/API_SPECIFICATION.md` — Server Actions, Zod validation schemas, and Route Handlers.
  * `docs/SECURITY.md` — OWASP Top 10 Threat Model & defense-in-depth architecture.
  * `docs/PRIVACY.md` — India DPDP Act compliance model, consent logging, and erasure workflow.
  * `docs/TESTING_STRATEGY.md` — Multi-tier QA strategy (Vitest, RLS testing, Playwright).
  * `docs/IMPLEMENTATION_PLAN.md` — Phased implementation plan with strict approval gates.

### Phase 2: UI/UX Design System, Tokens & Screen Specifications
* **Objective:** Define complete visual design tokens, typography, color palette, mobile-first layouts, and screen specifications for all P0 screens before writing code.
* **Deliverables:**
  * Design tokens (Radix/Tailwind CSS variables: Backgrounds, Primary `#9F1239` Rose, Accents, Feedback cards).
  * Screen specifications for:
    1. Landing Page & Public Safety Transparency.
    2. Auth Screens (Login, Register, Forgot Password).
    3. Traveler Dashboard & Quick Actions.
    4. Destination Explorer & Interactive MapLibre Map.
    5. Trip Planner & Stop Organizer.
    6. Trusted Contacts Manager & Permissions Modal.
    7. Scheduled Check-In Modal & 1-Tap "I'm Safe" Dialog.
    8. Emergency Hub with 1-Tap Dialing & GPS Resource Cards.
    9. Community Safety Report Submission Wizard.
    10. Admin Moderation Dashboard.
  * Loading, Empty, Error, and Offline state specifications for every screen.

### Phase 3: Next.js Scaffolding & Modern Tooling Setup
* **Objective:** Scaffold the Next.js App Router application with strict TypeScript, Tailwind CSS, shadcn/ui, Vitest, and Playwright.
* **Deliverables:**
  * Archive legacy Android files cleanly to `legacy-android/` without losing history.
  * Initialize `package.json` with strict scripts (`build`, `test`, `lint`, `typecheck`).
  * Configure `tsconfig.json` in strict mode.
  * Install and configure Tailwind CSS and shadcn/ui primitives.
  * Configure Vitest test runner and setup files.

### Phase 4: Supabase Database Schema, PostGIS & RLS
* **Objective:** Apply versioned SQL migrations to Supabase PostgreSQL, enable PostGIS, configure 100% RLS policies, and establish initial seed data.
* **Deliverables:**
  * Migration files for all 20 entities in `supabase/migrations/`.
  * PostGIS spatial indexing (`ST_DWithin`, `ST_Point`).
  * RLS policies for strict tenant isolation.
  * Seed data for verified Indian destinations (Jaipur, Bengaluru, Mumbai, Delhi, Manali).
  * Automated RLS authorization test suite verifying multi-user data isolation.

### Phase 5: Authentication & Profile Modules
* **Objective:** Build end-to-end authentication, session persistence, profile management, and DPDP consent tracking.
* **Deliverables:**
  * Supabase Auth SSR middleware and cookie helpers.
  * Registration and Login forms with Zod validation.
  * Google OAuth integration.
  * Profile management screen with emergency bio and city.
  * DPDP consent management and account deletion request workflow.

### Phase 6: Safety Intelligence & MapLibre Mapping
* **Objective:** Implement interactive mapping, destination context, and evidence-based safety intelligence.
* **Deliverables:**
  * MapLibre GL map component with OpenStreetMap tiles.
  * Spatial query endpoint for nearby verified police stations, hospitals, and safe spots.
  * Destination detail page with sourced community reports and confidence levels.

### Phase 7: Trip Management & Trusted Contacts
* **Objective:** Enable travelers to plan trips, organize stops, manage trusted emergency contacts, and generate scoped share links.
* **Deliverables:**
  * Trip creation and editing forms.
  * Trip stop manager with arrival/departure dates.
  * Trusted contacts manager (add up to 5 contacts with relationship and phone).
  * Scoped trip sharing token generator with expiration date.

### Phase 8: Scheduled Check-Ins & Missed-Checkin Escalation
* **Objective:** Deliver proactive timer-based check-ins and automated background escalation.
* **Deliverables:**
  * Scheduled check-in creation modal with customizable grace period.
  * 1-Tap "I'm Safe" confirmation action with optional note and location snapshot.
  * Automated background worker (`/api/cron/check-missed-checkins`) to detect overdue check-ins and dispatch alerts to authorized contacts.

### Phase 9: Emergency Hub & Sourced Community Reports
* **Objective:** Implement the Emergency Hub and community safety report submission with evidence attachment.
* **Deliverables:**
  * Emergency Hub with 1-tap call shortcuts (112, 1090, 181, 139) and GPS distance-to-nearest-station.
  * Report submission wizard with image evidence upload to Supabase private storage.
  * Community report flagging and dispute mechanism.

### Phase 10: Admin Dashboard, Moderation & Audit Trail
* **Objective:** Build role-protected moderation and administration console.
* **Deliverables:**
  * Moderation queue with photo preview and report approve/reject/quarantine actions.
  * Resource manager for verified police and hospital listings.
  * Immutable audit log viewer for security compliance.

### Phase 11: End-to-End Verification, Security Audit & PWA Setup
* **Objective:** Comprehensive testing, security audit, and Progressive Web App configuration.
* **Deliverables:**
  * Playwright E2E test suite covering core traveler journeys.
  * Service worker (`sw.js`) and Web App Manifest for offline emergency access.
  * Security header audit and performance optimization.

### Phase 12: Production Deployment Readiness & Handover
* **Objective:** Configure production environment, evaluate Vercel/Cloudflare hosting, and prepare documentation for launch.
* **Deliverables:**
  * `docs/DEPLOYMENT_GUIDE.md`.
  * Production environment variable checklist.
  * Final founder sign-off and deployment.

---

## 3. Strict Phase Approval Protocol

Before any code is modified in a new phase, a formal proposal must be submitted using sections A through M:
* A. Phase objective
* B. Business requirements
* C. Technical design
* D. Architecture
* E. Files and folders
* F. Database impact
* G. API impact
* H. Security and privacy impact
* I. Dependencies and cost
* J. Testing strategy
* K. Alternatives
* L. Risks and rollback
* M. Approval request

Implementation begins **only** after receiving the founder's explicit approval.
