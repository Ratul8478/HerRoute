# HerRoute — Security Architecture & Threat Model

**Standard:** OWASP Top 10 (2021) & India DPDP Act Security Safeguards  
**Application Type:** Next.js App Router Web Application + Progressive Web App  
**Document Status:** Approved Engineering Security Baseline  

---

## 1. Threat Modeling & OWASP Top 10 Mitigations

| Threat ID | OWASP Threat | Specific HerRoute Risk | Architecture Mitigation |
| :--- | :--- | :--- | :--- |
| **TH-01** | **Broken Access Control (A01)** | Traveler A queries or modifies Traveler B's private itinerary or contacts. | 100% of PostgreSQL tables enforce strict Row Level Security (RLS). Server Actions verify authenticated caller UID against entity `user_id`. Default policy is `DENY ALL`. |
| **TH-02** | **Cryptographic Failures (A02)** | Exposure of user phone numbers or plaintext emergency keys. | Phone numbers are hashed using SHA-256 with an application salt for lookups. Passwords hashed using bcrypt/argon2 via Supabase Auth. HTTPS enforced via HSTS headers. |
| **TH-03** | **Injection (A03)** | SQL injection or PostGIS spatial function injection via user inputs. | Zero raw SQL string concatenation. All database queries use parameterized Supabase client calls. PostGIS coordinates validated as strict floating-point numbers via Zod. |
| **TH-04** | **Insecure Design (A04)** | Traveler assumes SOS button guarantees police arrival, leading to mortal danger. | Strict UX transparency disclaimers: HerRoute explicitly states it is an informational platform, not an emergency dispatch agency. SOS dials native 112 directly. |
| **TH-05** | **Security Misconfiguration (A05)** | Supabase `service_role` key accidentally bundled in client-side JavaScript. | Environment variable naming discipline: Client keys strictly use `NEXT_PUBLIC_` prefix. Service role keys NEVER use `NEXT_PUBLIC_` and are validated by automated linting rules. |
| **TH-06** | **Vulnerable & Outdated Components (A06)** | Vulnerabilities in third-party npm packages. | Automated security auditing in CI/CD pipeline (`pnpm audit` and Dependabot). Minimal dependency tree. |
| **TH-07** | **Identification & Auth Failures (A07)** | Session hijacking or credential stuffing attacks. | HTTP-only, `SameSite=Lax`, `Secure` cookies managed by `@supabase/ssr`. Rate limiting on login and registration endpoints. |
| **TH-08** | **Software & Data Integrity Failures (A08)** | Malicious executable uploaded as safety report photo. | Evidence uploads inspected for magic bytes (MIME type verification), stripped of EXIF metadata to prevent coordinate leakage, and stored with generated UUID file keys. |
| **TH-09** | **Security Logging Failures (A09)** | Unauthorized admin actions or data tampering goes undetected. | Immutable `audit_logs` table logs all administrative actions, permission grants, and data deletions with actor UID, IP, and timestamp. |
| **TH-10** | **Server-Side Request Forgery (A10)** | Arbitrary URL fetch via external link preview or webhook handlers. | Webhooks restrict callback domains to verified provider signatures (Razorpay HMAC verification). External URLs are not resolved by internal servers. |

---

## 2. Row Level Security (RLS) Implementation Architecture

Every database table in HerRoute implements declarative RLS policies in PostgreSQL:

```sql
-- Example 1: Strict User Isolation for Trips
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;

CREATE POLICY trips_owner_select ON public.trips
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY trips_owner_insert ON public.trips
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY trips_owner_update ON public.trips
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY trips_owner_delete ON public.trips
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Example 2: Scoped Read Access for Trusted Contacts
CREATE POLICY trips_shared_contact_select ON public.trips
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.trip_shares ts
      JOIN public.trusted_contacts tc ON tc.id = ts.trusted_contact_id
      WHERE ts.trip_id = public.trips.id
        AND tc.user_id = auth.uid()
        AND ts.expires_at > NOW()
    )
  );

-- Example 3: Role-Gated Access for Moderation Actions
ALTER TABLE public.moderation_actions ENABLE ROW LEVEL SECURITY;

CREATE POLICY moderation_actions_staff_only ON public.moderation_actions
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid()
        AND ur.role IN ('moderator', 'admin')
    )
  );
```

---

## 3. Secret Management & Defense-in-Depth

```
+-------------------------------------------------------------------------+
|                        SECRET ISOLATION BOUNDARY                        |
+----------------------------------+--------------------------------------+
| BROWSER / CLIENT ACCESSIBLE      | SERVER RUNTIME ONLY (STRICTLY HIDDEN)|
+----------------------------------+--------------------------------------+
| NEXT_PUBLIC_SUPABASE_URL         | SUPABASE_SERVICE_ROLE_KEY            |
| NEXT_PUBLIC_SUPABASE_ANON_KEY    | RAZORPAY_KEY_SECRET                  |
| NEXT_PUBLIC_MAPS_API_KEY         | RAZORPAY_WEBHOOK_SECRET              |
| NEXT_PUBLIC_RAZORPAY_KEY_ID      | CRON_SECRET                          |
|                                  | RESEND_API_KEY / TWILIO_AUTH_TOKEN   |
+----------------------------------+--------------------------------------+
```

1. **Static Analysis Guards:** ESLint rules reject any commit attempting to import or reference `process.env.SUPABASE_SERVICE_ROLE_KEY` inside files under `src/components/` or client components bearing `'use client'`.
2. **Git Secrets Protection:** Pre-commit hooks prevent staging any file matching `.env*` except `.env.example`.
3. **Presigned Uploads:** Storage uploads do not give the client direct write access to bucket roots. The server issues a short-lived (5-minute) presigned upload URL scoped strictly to the authorized path `evidence/{user_id}/{report_id}.webp`.
