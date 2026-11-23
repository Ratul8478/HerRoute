# HerRoute — Technical Requirements Document (TRD)

**Project:** HerRoute  
**Architecture:** Next.js App Router Modular Monolith  
**Runtime:** Node.js 20+ (Production Vercel/Node Serverless Environment)  
**Database:** Supabase Managed PostgreSQL with PostGIS  
**Authentication:** Supabase Auth (Cookie-based session handling via `@supabase/ssr`)  
**Target SLAs:** 99.9% uptime on core public endpoints, <200ms API response time (p95)

---

## 1. System Topology & Technology Stack

| Layer | Selected Technology | Version / Specification | Rationale & Trade-offs |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | Next.js App Router | 15.x / React 19 | SSR for SEO and fast FCP; Server Actions for secure, form-friendly mutations without exposing API endpoints. |
| **Programming Language**| TypeScript | Strict mode (`strict: true`, `noImplicitAny: true`) | Enforces end-to-end type safety between database schemas, server actions, and UI components. |
| **Styling & Components**| Tailwind CSS + shadcn/ui | Tailwind v4, Radix UI primitives | Accessible, composable, zero runtime CSS-in-JS overhead; highly customizable. |
| **Form Handling** | React Hook Form + Zod | Latest stable | Declarative validation, robust client/server type inference, zero bundle bloat. |
| **Database & Spatial** | PostgreSQL + PostGIS | PostgreSQL 15+ with PostGIS 3.x | Industry standard spatial indexing (`GEOGRAPHY(Point, 4326)`), declarative RLS, and transaction safety. |
| **Authentication** | Supabase Auth | `@supabase/ssr` with HTTP-only cookies | Eliminates localStorage JWT vulnerability (XSS immune). Supports Email/Password & Google OAuth. |
| **File Storage** | Supabase Storage | S3-compatible private buckets | Granular access policies, presigned upload/download URLs, strict MIME & size validation. |
| **Map Rendering** | MapLibre GL JS + OSM | MapLibre v4+ with CARTO/OSM raster/vector | Completely free tier, no credit card lockouts or sudden bill spikes. Google Maps Platform key as optional enhancement. |
| **Payment Verification**| Razorpay Node SDK | Razorpay v2 API | Native support for Indian UPI, Cards, NetBanking with HMAC-SHA256 signature verification. |
| **Testing** | Vitest + Playwright | Vitest for Unit/RLS; Playwright for E2E | Sub-second test execution for fast feedback loops; reliable cross-browser end-to-end verification. |

---

## 2. Infrastructure Budget & Free-Tier Operational Limits

HerRoute is designed to operate on a ₹0 monthly budget during the MVP phase by staying strictly within free-tier resource allocations:

```
+-------------------------------------------------------------------+
|                     FREE-TIER RESOURCE BUDGET                     |
+----------------------+--------------------+-----------------------+
| Provider / Service   | Free Allocation    | Operational Guardrail |
+----------------------+--------------------+-----------------------+
| Supabase PostgreSQL  | 500 MB DB storage  | Auto-anonymization &  |
|                      |                    | table indexing        |
+----------------------+--------------------+-----------------------+
| Supabase Auth        | 50,000 Monthly     | Active session prune  |
|                      | Active Users (MAU) |                       |
+----------------------+--------------------+-----------------------+
| Supabase Storage     | 1 GB Storage       | 2MB max file limit,   |
|                      | 2 GB Bandwidth     | WebP compression      |
+----------------------+--------------------+-----------------------+
| Vercel Hosting       | 100 GB Bandwidth   | Statically generate   |
|                      | Serverless Compute | public safe intel     |
+----------------------+--------------------+-----------------------+
| MapLibre / OSM       | Free Open-Source   | Client-side tile      |
|                      | Tiles              | caching in memory     |
+----------------------+--------------------+-----------------------+
```

---

## 3. Performance & Quality Attributes (SLOs)

1. **Page Load Speed (Core Web Vitals):**
   * Largest Contentful Paint (LCP) < 2.5s on 4G networks.
   * Cumulative Layout Shift (CLS) < 0.1.
   * Interaction to Next Paint (INP) < 200ms.
2. **Spatial Query Latency:**
   * PostGIS queries (`ST_DWithin` searching nearby resources within 5 km) must execute in under 35ms using spatial GiST indexing (`idx_local_resources_geo`).
3. **Check-In Dispatch Latency:**
   * Missed check-in background worker must identify overdue schedules within 60 seconds of grace period expiry.
4. **Security Hardening:**
   * Content Security Policy (CSP), Strict-Transport-Security (HSTS), X-Content-Type-Options: `nosniff`, and Referrer-Policy: `strict-origin-when-cross-origin`.

---

## 4. Error Handling & Resilience Architecture

* **Client Error Boundaries:** Every top-level route in `src/app/` features an `error.tsx` component preventing whole-app white-screens.
* **Server Action Result Pattern:**
  ```typescript
  export type ActionResult<T> = 
    | { success: true; data: T }
    | { success: false; error: { code: string; message: string; details?: unknown } };
  ```
* **Offline Fallbacks:** Progressive Web App service worker serves a lightweight offline shell with cached national emergency helpline numbers even when completely disconnected from cellular data.
