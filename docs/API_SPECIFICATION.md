# HerRoute — API & Server Actions Contract Specification

**Architecture:** Next.js App Router Server Actions + API Route Handlers  
**Validation Standard:** Strict Zod Schema Validation  
**Authentication Standard:** Supabase Session Cookie via `@supabase/ssr`  
**Document Status:** Approved Specification for Feature Implementation  

---

## 1. General Request & Response Contracts

### Server Action Result Pattern
All Server Actions return a standardized, strongly typed result object:

```typescript
export type ActionSuccess<T> = {
  success: true;
  data: T;
};

export type ActionError = {
  success: false;
  error: {
    code: 
      | 'UNAUTHENTICATED'
      | 'UNAUTHORIZED'
      | 'VALIDATION_FAILED'
      | 'NOT_FOUND'
      | 'RATE_LIMITED'
      | 'INTERNAL_ERROR';
    message: string;
    fields?: Record<string, string[]>; // Zod field validation errors
  };
};

export type ActionResult<T> = ActionSuccess<T> | ActionError;
```

---

## 2. Server Actions Specification

### 2.1 Authentication Module (`src/features/auth/actions.ts`)

#### `signUpAction(formData: SignUpInput): Promise<ActionResult<{ userId: string }>>`
* **Input Schema:**
  ```typescript
  export const SignUpSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/),
    displayName: z.string().min(2).max(50),
    consentAccepted: z.literal(true, {
      errorMap: () => ({ message: 'You must accept the DPDP Privacy Notice' }),
    }),
  });
  ```
* **Output:** Creates `auth.users` entry, initializes `profiles` record, and writes `'account_creation'` entry to `user_consents`.

#### `signInAction(formData: SignInInput): Promise<ActionResult<{ user: User }>>`
* **Input Schema:** `z.object({ email: z.string().email(), password: z.string().min(1) })`
* **Behavior:** Authenticates credentials via Supabase Auth and establishes HTTP-only secure session cookies.

#### `signOutAction(): Promise<ActionResult<void>>`
* **Behavior:** Revokes active session and clears session cookies.

---

### 2.2 Profile & DPDP Consent (`src/features/profile/actions.ts`)

#### `updateProfileAction(input: UpdateProfileInput): Promise<ActionResult<Profile>>`
* **Input Schema:**
  ```typescript
  export const UpdateProfileSchema = z.object({
    displayName: z.string().min(2).max(50),
    emergencyBio: z.string().max(300).optional(),
    city: z.string().min(2).max(50).optional(),
  });
  ```

#### `recordConsentAction(purposeCode: string, granted: boolean): Promise<ActionResult<void>>`
* **Behavior:** Updates `user_consents` table to log consent grant or revocation.

#### `requestAccountDeletionAction(): Promise<ActionResult<{ scheduledPurgeAt: string }>>`
* **Behavior:** Enqueues a `deletion_requests` record with a 7-day grace period. Dispatches confirmation notification.

---

### 2.3 Trip Management (`src/features/trips/actions.ts`)

#### `createTripAction(input: CreateTripInput): Promise<ActionResult<Trip>>`
* **Input Schema:**
  ```typescript
  export const CreateTripSchema = z.object({
    title: z.string().min(3).max(100),
    destinationId: z.string().uuid().optional(),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    notes: z.string().max(1000).optional(),
  }).refine((data) => new Date(data.endDate) >= new Date(data.startDate), {
    message: 'End date cannot precede start date',
    path: ['endDate'],
  });
  ```

#### `shareTripWithContactAction(tripId: string, contactId: string, permissions: SharePermissions): Promise<ActionResult<TripShare>>`
* **Input Schema:**
  ```typescript
  export const ShareTripSchema = z.object({
    tripId: z.string().uuid(),
    trustedContactId: z.string().uuid(),
    canViewLiveLocation: z.boolean().default(true),
    canViewCheckins: z.boolean().default(true),
    expiresAt: z.string().datetime(),
  });
  ```

---

### 2.4 Scheduled Check-Ins (`src/features/check-ins/actions.ts`)

#### `scheduleCheckInAction(input: ScheduleCheckInInput): Promise<ActionResult<TripCheckIn>>`
* **Input Schema:**
  ```typescript
  export const ScheduleCheckInSchema = z.object({
    tripId: z.string().uuid(),
    scheduledFor: z.string().datetime(),
    gracePeriodMinutes: z.number().int().min(15).max(180).default(30),
  });
  ```

#### `confirmCheckInAction(checkInId: string, note?: string, coords?: { lat: number; lng: number }): Promise<ActionResult<void>>`
* **Behavior:** Updates `trip_checkins` status to `'completed'`, stores optional coordinate snapshot and user reassurance note.

---

### 2.5 Safety Reports (`src/features/safety-reports/actions.ts`)

#### `submitSafetyReportAction(formData: FormData): Promise<ActionResult<{ reportId: string }>>`
* **Input:** Form data with text fields and optional image evidence file (`image/jpeg`, `image/png`, `image/webp` up to 5MB).
* **Validation:** Validates file magic bytes, computes SHA-256 hash, stores in `evidence/` private bucket, inserts row into `safety_reports` with status `'pending'`.

#### `flagReportAction(reportId: string, reason: string, notes?: string): Promise<ActionResult<void>>`
* **Behavior:** Inserts record into `report_flags`. If flag count exceeds 3, automatically switches report status to `'quarantined'`.

---

### 2.6 Admin & Moderation (`src/features/moderation/actions.ts`)

#### `moderateReportAction(reportId: string, action: 'approve' | 'reject' | 'quarantine', notes: string): Promise<ActionResult<void>>`
* **Security:** Verifies that caller has role `'moderator'` or `'admin'` in `user_roles`. Inserts audit entry in `moderation_actions`.

---

## 3. Route Handlers (REST Endpoints)

### `GET /api/emergency/resources`
* **Query Parameters:** `lat` (float), `lng` (float), `radiusKm` (int, default: 10, max: 50), `type` (optional filter).
* **Handler:** Executes PostGIS `ST_DWithin` spatial query on `local_resources`:
  ```sql
  SELECT id, name, resource_type, phone_primary, address,
         ST_Distance(coordinates, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography) AS distance_meters
  FROM local_resources
  WHERE ST_DWithin(coordinates, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography, $3 * 1000)
  ORDER BY distance_meters ASC
  LIMIT 20;
  ```

### `POST /api/cron/check-missed-checkins`
* **Authentication:** Validates `Authorization: Bearer <CRON_SECRET>` header.
* **Handler:** Queries overdue check-ins:
  ```sql
  SELECT tc.id, tc.trip_id, tc.scheduled_for, t.title, p.display_name, tc.grace_period_minutes
  FROM trip_checkins tc
  JOIN trips t ON t.id = tc.trip_id
  JOIN profiles p ON p.id = t.user_id
  WHERE tc.status = 'pending'
    AND tc.scheduled_for + (tc.grace_period_minutes * INTERVAL '1 minute') < NOW();
  ```
* **Escalation:** Updates status to `'missed'`, looks up linked trusted contacts via `trip_shares`, dispatches notification payloads, and writes to `notifications`.

### `POST /api/webhooks/razorpay`
* **Authentication:** Validates `X-Razorpay-Signature` using `HMAC-SHA256` and `RAZORPAY_WEBHOOK_SECRET`.
* **Handler:** Handles `subscription.charged`, `payment.captured`, and updates `subscriptions` table.
