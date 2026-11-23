# HerRoute — Automated Testing Strategy & Quality Assurance Framework

**Test Frameworks:** Vitest (Unit & Integration), React Testing Library, Playwright (E2E)  
**Security Testing:** Supabase RLS Authorization Test Suite  
**Target Coverage:** >85% on domain logic and server action validators, 100% on RLS policies  
**Document Status:** Approved QA & Verification Strategy  

---

## 1. Testing Pyramid Overview

```
             / \
            /   \
           / E2E \          Playwright (Critical User Journeys)
          /-------\
         / Integr- \        Server Actions + Validation + DAL
        /   ation   \
       /-------------\
      /   RLS Security \     Supabase SQL Policy Authorization Tests
     /------------------\
    /     Unit Tests     \   Vitest (Zod Schemas, Domain Utils, Scoring)
   +----------------------+
```

---

## 2. Test Tiers & Execution Standards

### 2.1 Tier 1: Unit Testing (Vitest)
* **Scope:** Pure functions, domain calculations, date manipulation, phone number normalizers, Zod validation schemas.
* **Execution Speed:** Fast feedback loop (< 1.5 seconds for complete unit suite).
* **Key Unit Test Suites:**
  1. `tests/unit/validation.test.ts` — Verifies valid and malicious inputs against Zod schemas.
  2. `tests/unit/phone-normalizer.test.ts` — Tests standardizing Indian phone numbers (`+91XXXXXXXXXX`, `0XXXXXXXXXX`, `XXXXXXXXXX`).
  3. `tests/unit/checkin-timer.test.ts` — Verifies grace period calculation, overdue detection boundaries, and timezone shifts across India Standard Time (IST).

### 2.2 Tier 2: Row Level Security (RLS) Authorization Tests
* **Scope:** Validates that database access controls fail closed and prevent cross-tenant data leaks.
* **Test Matrix:**
  * **Test Case SEC-01:** Authenticated User A attempts to SELECT User B's private `trips`. (Expected: Empty result set / 0 rows).
  * **Test Case SEC-02:** Authenticated User A attempts to UPDATE User B's `trusted_contacts`. (Expected: Permission denied error).
  * **Test Case SEC-03:** Anonymous client attempts to INSERT into `safety_reports`. (Expected: RLS violation error).
  * **Test Case SEC-04:** Verified trusted contact attempts to read trip itinerary with a valid `trip_shares` token. (Expected: Success).
  * **Test Case SEC-05:** Trusted contact attempts to read trip itinerary after `trip_shares.expires_at` has passed. (Expected: 0 rows).
  * **Test Case SEC-06:** Non-admin user attempts to perform moderation action. (Expected: Permission denied).

### 2.3 Tier 3: Server Actions Integration Testing
* **Scope:** Verifies that Server Actions enforce authentication, call Zod schemas, execute database queries, and return structured `ActionResult<T>` responses without leaking internal stack traces.

### 2.4 Tier 4: End-to-End (E2E) Browser Testing (Playwright)
* **Scope:** Full-stack user journey validation running against headless Chromium/Firefox/WebKit.
* **Critical E2E Scenarios:**
  1. **Journey 1: Registration to Check-in:**
     * User registers account with password and accepts DPDP consent.
     * Completes profile with emergency bio.
     * Creates trip to "Jaipur".
     * Adds trusted contact "Maa" with phone number.
     * Schedules check-in for 21:00.
     * Taps "I'm Safe" and verifies status transitions to `completed`.
  2. **Journey 2: Emergency Hub & Resource Discovery:**
     * User navigates to `/emergency`.
     * Clicks "Call 112" shortcut (verifies `tel:112` link).
     * Grants mock GPS permission and verifies nearby police stations render on MapLibre canvas.
  3. **Journey 3: Safety Report Submission:**
     * User submits report about broken lighting on MG Road.
     * Uploads mock image.
     * Verifies submission displays in "My Reports" with `Pending Review` badge.

---

## 3. Continuous Integration (GitHub Actions)

Every pull request executes an automated GitHub Actions pipeline:
1. `pnpm lint` — ESLint strict checks.
2. `pnpm typecheck` — TypeScript compiler (`tsc --noEmit`).
3. `pnpm test:unit` — Vitest unit test suite.
4. `pnpm test:security` — Supabase RLS policy test suite.
5. `pnpm build` — Next.js production build verification.
