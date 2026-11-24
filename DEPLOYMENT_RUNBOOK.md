# HerRoute — Production Deployment & Operational Runbook
**Platform:** India-First Women-First Travel Safety & Intelligence Platform  
**Target Environment:** Node.js 20+ / Next.js 15 App Router / Supabase (PostGIS) / Google Maps JavaScript API  
**Status:** All 23 Phases Complete | 28 Production Routes | 180 Unit/Security/E2E Tests Passing (100%)

---

## 1. Executive Architecture Summary

HerRoute is built specifically for real-world survival for solo female travelers across India. When networks drop in the remote valleys of Himachal Pradesh, Ladakh, or rural train corridors, HerRoute functions as an offline-first defensive shield and verifiable legal/medical pass.

- **Frontend:** Next.js 15.5.29 App Router, React 19, TypeScript 5.8, Tailwind CSS v4.
- **Mapping:** Official Google Maps JavaScript API (`@googlemaps/js-api-loader`) with high-contrast tactical Night Mode styling, custom SVG markers for 24/7 safe havens and police desks, and Street View inspection.
- **Backend / Database:** Supabase PostgreSQL with PostGIS spatial extension (`ST_DWithin`, `ST_MakePoint`, `geography(Point, 4326)`), strict Row Level Security (RLS) on all tables, and Server-Side Auth (`@supabase/ssr`).
- **Offline / PWA:** Service Worker v2 (`public/sw.js`) precaching critical safety routes (`/offline`, `/emergency`, `/medical-emergency`, `/trip-dossier`, `/legal-rights`, `/transit-safety`), maskable 192px/512px icons, and standalone display mode.
- **Defensive & Statutory Shield:**
  - **BNSS 2023 Statutory Shield:** Zero FIR drafting under Section 173(1), sunset-to-sunrise night arrest immunity under Section 35(4), and Section 396 hospital stabilization mandate.
  - **Supreme Court Good Samaritan Shield:** Section 134A Motor Vehicles Act immunity displayed on public medical QR passes.
  - **Tactical Defense Toolkit:** Dual-tone 110dB personal safety siren, discreet Decoy Calculator with PIN 9999 emergency trigger, and simulated incoming call engine.

---

## 2. Environment Variables Configuration

Copy `.env.example` to `.env.local` or configure these secrets in your hosting dashboard (Vercel, AWS, or Railway):

| Variable | Description | Required | Example |
| :--- | :--- | :---: | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL | **Yes** | `https://xyzproject.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public client anon key | **Yes** | `eyJhbGciOiJIUzI1NiIsInR5c...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only admin key (Cron & moderation) | **Yes** | `eyJhbGciOiJIUzI1NiIsInR5c...` |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Google Maps JS API Key | **Yes** | `AIzaSy...` |
| `CRON_SECRET` | Bearer secret protecting escalation cron | **Yes** | `herroute-production-cron-secret-2026` |
| `NEXT_PUBLIC_APP_URL` | Canonical URL for QR passes & links | **Yes** | `https://herroute.in` |

### Google Maps API Key Hardening
In Google Cloud Console, configure HTTP referrer restrictions:
- `https://herroute.in/*`
- `https://*.vercel.app/*`
- `http://localhost:3000/*` (development only)
Enable only the **Maps JavaScript API** and **Places API**.

---

## 3. Database & PostGIS Setup

HerRoute requires PostGIS enabled in your Supabase project.

1. Navigate to **Supabase Dashboard > Database > Extensions** and enable `postgis`.
2. Apply the migration scripts in chronological order from `supabase/migrations/`:
   - `00001_initial_schema.sql` (Profiles, Destinations, Trips, Trusted Contacts)
   - `00002_postgis_and_destinations.sql` (Spatial indexes, safe havens, city dossiers)
   - `00003_checkins_and_escalation.sql` (Scheduled check-in tables, escalation logs)
   - `00004_crowdsourced_reports.sql` (Incident reporting with moderation queue)
   - `00005_rls_security_hardening.sql` (Strict tenant isolation and admin policies)

### PostGIS Health Verification Query:
```sql
SELECT PostGIS_Version();
-- Verify spatial index on destinations
SELECT indexname, indexdef FROM pg_indexes WHERE tablename = 'destinations';
```

---

## 4. Scheduled Check-In Escalation Cron

HerRoute automatically detects overdue travelers and triggers emergency escalation notices to up to 5 verified trusted contacts if a check-in is missed by 30 minutes.

### Trigger Endpoint:
- **Path:** `GET /api/cron/check-missed-checkins`
- **Authentication:** `Authorization: Bearer <CRON_SECRET>`

### Vercel Cron Configuration (`vercel.json`):
```json
{
  "crons": [
    {
      "path": "/api/cron/check-missed-checkins",
      "schedule": "*/10 * * * *"
    }
  ]
}
```

---

## 5. Production Build & Verification Commands

```bash
# 1. Install dependencies
pnpm install

# 2. Run TypeScript strict compiler check
pnpm typecheck

# 3. Execute all 25 test suites (Unit, Security, E2E)
pnpm test

# 4. Build production bundle (28 routes)
pnpm build

# 5. Start production daemon
pnpm start -p 3000
```

---

## 6. Complete Inventory of 28 Production Routes

1. `/` — Landing hero, live safety intelligence preview, emergency hotline banner.
2. `/login` — Secure email/password authentication.
3. `/register` — Account creation with emergency contact onboarding prompt.
4. `/forgot-password` — Password recovery flow.
5. `/dashboard` — Central traveler command center, upcoming check-ins, quick dialers.
6. `/explore` — Fullscreen Google Maps safety intelligence canvas, night style, safe havens.
7. `/active-journey` — Live Solo Journey Guardian (cab deviation detector, battery saver).
8. `/trip-dossier` — Printable A4 / 4-panel foldable pocket safety card generator.
9. `/medical-emergency` — Lockscreen wallpaper studio, blood group badge, allergy pass.
10. `/share/medical/[token]` — Public unauthenticated first-responder emergency page (QR target).
11. `/share/[token]` — Public trip tracking link for trusted contacts.
12. `/destinations` — Curated Indian destinations indexed by women's safety score.
13. `/destinations/[slug]` — City safety dossier, local women's police stations, night guidelines.
14. `/transit-safety` — Metro, auto-rickshaw, night bus, and train safety protocols.
15. `/stay-safety` — Room & stay safety auditor (locks, hidden cameras, peephole sweep).
16. `/legal-rights` — BNSS 2023 legal shield, Zero FIR generator, arrest immunity rules.
17. `/report-incident` — Crowdsourced hazard & safe haven reporting interface.
18. `/weather-safety` — Monsoon sentinel, flood risk, heatwave advisory, road conditions.
19. `/emergency` — Dedicated emergency hub (112, 1090, 181, 108, siren, decoy calculator).
20. `/offline` — PWA offline survival page with cached helplines and SMS GPS builder.
21. `/trips` — Trip management list.
22. `/trips/new` — Trip creation wizard with itinerary and check-in scheduler.
23. `/trips/[id]` — Detailed trip overview and live status.
24. `/check-ins` — Scheduled check-in management and 1-tap confirmation.
25. `/trusted-contacts` — Emergency contact management (limit 5, E.164 normalization).
26. `/profile` — Traveler settings and emergency medical defaults.
27. `/admin` — Community incident moderation and safe haven verification queue.
28. `/api/cron/check-missed-checkins` — Automated check-in escalation cron endpoint.

---

## 7. Knowledge Graph & Future Agent Handoff (`/graphify`)

For future IDEs, agents, or engineers joining the HerRoute codebase, the complete structural AST and architectural callflow are maintained in `graphify-out/`:
- **`graphify-out/graph.html`** — Interactive 3D/2D visual graph mapping 1,592 code entities and 3,710 relationship edges.
- **`graphify-out/safeher-travel-callflow.html`** — Interactive call-flow visualization with 17 sections and 16 zoomable Mermaid diagrams.
- **`graphify-out/wiki/index.md`** — 93 agent-navigable markdown articles documenting every module, server action, and UI contract.

To refresh the graph after any future code mutations:
```bash
python -m graphify update .
python -m graphify export wiki
python -m graphify export callflow-html
```
