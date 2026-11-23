# HerRoute — Production Deployment Guide & Founder Handbook
**Document Version:** 1.0.0  
**Target Environment:** Zero-Cost Production Stack (Vercel Hobby Tier + Supabase Free PostgreSQL/PostGIS)  
**Applicable Regulations:** Digital Personal Data Protection (DPDP) Act 2023 (India)

---

## 1. Zero-Budget Production Stack Architecture

HerRoute is architected for zero-cost long-term sustainability without sacrificing enterprise security or performance:

| Service | Plan / Tier | Role in HerRoute | Monthly Cost |
| :--- | :--- | :--- | :--- |
| **Vercel** | Hobby (Free) | Next.js 15 App Router hosting, Edge CDN, automatic HTTPS, and scheduled Crons | **$0.00** |
| **Supabase** | Free Tier (500MB) | Managed PostgreSQL, PostGIS spatial engine, Auth, and 100% Row Level Security | **$0.00** |
| **CARTO / MapLibre** | Open Positron Tiles | Vector base maps with zero per-tile charges or credit card requirements | **$0.00** |
| **Web App Manifest** | PWA Native Engine | Installable on Android and iOS homescreens without App Store developer fees | **$0.00** |
| **Total Monthly Spend** | — | — | **$0.00 / month** |

---

## 2. Step-by-Step Supabase Database Provisioning

### Step 2.1: Create Project & Enable PostGIS
1. Navigate to [https://supabase.com/dashboard](https://supabase.com/dashboard) and create a new project.
2. Select an Indian region (e.g. `ap-south-1` Mumbai) for minimal network latency.
3. Once the database is provisioned, go to **Database -> Extensions** and confirm `postgis` is enabled (or run `CREATE EXTENSION IF NOT EXISTS postgis;` in the SQL Editor).

### Step 2.2: Apply Database Migrations
Execute the migration scripts in the Supabase SQL Editor in the exact chronological order:
1. `supabase/migrations/0001_safeher_initial_schema.sql` (Base PostGIS setup)
2. `supabase/migrations/0002_herroute_core_schema.sql` (Core HerRoute relational schema, 100% RLS policies, DPDP consent tables, trips, check-ins, reports)
3. `supabase/migrations/0003_herroute_spatial_rpcs.sql` (`get_nearby_resources` and `get_nearby_safety_reports` PostGIS RPCs)
4. *(Optional Demo Seed)* `supabase/seed.sql` (Seeds Jaipur, Bengaluru, Mumbai verified safety datasets)

### Step 2.3: Configure Supabase Auth & Redirects
1. Go to **Authentication -> URL Configuration**.
2. Set **Site URL** to your canonical production URL: `https://herroute.org` (or your `https://herroute.vercel.app` domain).
3. Under **Redirect URLs**, add:
   * `https://herroute.org/**`
   * `https://herroute.vercel.app/**`
   * `http://localhost:3000/**` (for local development)

### Step 2.4: Copy API Credentials
Go to **Project Settings -> API** and copy:
* **Project URL** -> `NEXT_PUBLIC_SUPABASE_URL`
* **anon public key** -> `NEXT_PUBLIC_SUPABASE_ANON_KEY`
* **service_role secret key** -> `SUPABASE_SERVICE_ROLE_KEY` *(Never share or commit this key)*

---

## 3. Step-by-Step Vercel Deployment

### Step 3.1: Connect Git Repository
1. Navigate to [https://vercel.com/new](https://vercel.com/new) and import your Git repository.
2. Framework Preset will auto-detect as **Next.js**.
3. Root Directory: `./` (or `safeher-travel`).

### Step 3.2: Configure Environment Variables
In the Vercel project configuration, add the following production variables:

| Variable Name | Value Description | Example |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL | `https://xyzcompany.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public RLS-enforced anon key | `eyJhbGciOi...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret backend service role key | `eyJhbGciOi...` |
| `CRON_SECRET` | 32-character random hex token | `a1b2c3d4e5f6...` |
| `NEXT_PUBLIC_APP_URL` | Canonical Production URL | `https://herroute.org` |
| `NODE_ENV` | Environment identifier | `production` |

### Step 3.3: Deploy & Verify Cron Schedules
1. Click **Deploy**. Vercel will run `pnpm build` and compile all 19 routes in ~20 seconds.
2. Once deployed, navigate to **Project Settings -> Cron Jobs**.
3. Confirm that `/api/cron/check-missed-checkins` is registered with the schedule `*/15 * * * *` (runs every 15 minutes).

---

## 4. Post-Deployment Verification Checklist

Run these manual or automated verification checks immediately after launch:

- [ ] **Home Page:** Visit `https://herroute.org/` — verifies landing page, responsive navbar, and hero section.
- [ ] **Emergency Hub (112):** Visit `https://herroute.org/emergency` — verifies 1-tap calling buttons (`tel:112`, `tel:1090`, `tel:181`, `tel:139`), GPS auto-detection, and nearby police stations.
- [ ] **Interactive Safety Map:** Visit `https://herroute.org/explore` — verifies MapLibre GL rendering and CARTO Positron tile loading.
- [ ] **User Registration & DPDP Consent:** Create a test account at `https://herroute.org/register` — verifies consent checkboxes and Supabase auth profile trigger.
- [ ] **Trusted Contacts (5 Limit):** Register 5 emergency contacts at `https://herroute.org/trusted-contacts` and attempt to add a 6th to verify the strict limit enforcement.
- [ ] **Solo Journey & Share Token:** Create a journey at `https://herroute.org/trips/new` — verify that a 48-character token is generated and opens in an incognito window at `https://herroute.org/share/[token]`.
- [ ] **Safety Check-In:** Schedule a check-in at `https://herroute.org/check-ins` and confirm safety using the 1-tap "I'm Safe" confirmation.
- [ ] **Admin Console:** Access `https://herroute.org/admin` with an authorized account to inspect the moderation queue and immutable DPDP audit trail.
- [ ] **Security Headers:** Run `curl -I https://herroute.org/` to ensure `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Cross-Origin-Opener-Policy: same-origin` are returned.
- [ ] **PWA Install:** Open in Chrome / Safari on mobile and tap "Add to Home Screen". Verify icon and app shortcuts (Emergency, Check-In, Live Map).

---

## 5. Day-2 Operational Handbook

### 5.1 Moderating Community Safety Reports
1. Community reports appear on the **Admin Console** (`/admin`).
2. Reports flagged 3 or more times by travelers are automatically quarantined from the public map.
3. To approve or permanently reject a report, review the observation notes and enter a justification. Every decision is recorded immutably in `audit_logs`.

### 5.2 Adding New Verified Emergency Resources
To add a newly verified all-women police station or 24/7 hospital:
```sql
INSERT INTO public.local_resources (
  destination_id,
  name,
  resource_type,
  phone_primary,
  phone_secondary,
  address,
  coordinates,
  is_open_24x7,
  verified_by_team
) VALUES (
  '11111111-1111-1111-1111-111111111111', -- Destination UUID
  'Udaipur Women Police Station',
  'women_help_desk',
  '0294-2410100',
  '1090',
  'Police Lines, Udaipur, Rajasthan 313001',
  ST_SetSRID(ST_MakePoint(73.6828, 24.5854), 4326)::geography,
  true,
  true
);
```

### 5.3 Handling DPDP Data Deletion Requests
Under Section 12 of the Indian DPDP Act 2023, users can request erasure of their personal data:
1. When a user requests account deletion in `/profile`, insert a record into `public.deletion_requests`.
2. Delete the user from `auth.users`. Due to `ON DELETE CASCADE` constraints on `public.profiles`, all user-linked trips, check-ins, trusted contacts, and consents are purged cleanly while preserving anonymized aggregate safety statistics.
