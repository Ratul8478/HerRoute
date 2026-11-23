# HerRoute — Privacy Architecture & DPDP Act Compliance Model

**Jurisdiction:** India  
**Applicable Regulation:** Digital Personal Data Protection (DPDP) Act, 2023  
**Data Fiduciary:** HerRoute Platform  
**Data Principals:** Registered Travelers & Trusted Emergency Contacts  
**Document Status:** Approved Privacy Architecture Specification  

---

## 1. Core Privacy Principles

HerRoute is built on the philosophy of **Privacy by Design**:
1. **Lawful Basis & Explicit Consent:** Personal data is collected only with the explicit, informed, and affirmative consent of the user.
2. **Purpose Limitation:** Data is used exclusively for the specified purpose (e.g., trip safety monitoring or emergency alerts) and never monetized or shared with advertising third parties.
3. **Data Minimization:** We collect only what is strictly necessary to perform safety services.
   * **Strict Exclusion:** **No Aadhaar numbers, no national ID scans, and no biometric data** are collected or stored for the MVP.
4. **Storage Limitation & Erasure:** Users retain the absolute right to withdraw consent and request complete erasure of their personal information.

---

## 2. DPDP Consent Architecture (`user_consents`)

Consent is treated as a first-class, queryable database entity:

```typescript
export interface ConsentRecord {
  id: string;
  userId: string;
  purposeCode: 
    | 'account_creation'      // Basic account management
    | 'scheduled_checkin'     // Tracking check-in timers & alerts
    | 'trusted_contact_share' // Sharing itinerary with designated contacts
    | 'community_reporting'   // Submitting safety reports with location
    | 'push_notifications';   // Dispatching Web Push alerts
  noticeVersion: string;      // E.g., 'v1.0'
  grantedAt: string;          // ISO-8601 timestamp
  withdrawnAt: string | null; // ISO-8601 timestamp when revoked
}
```

### Consent Workflow Rules
* When a user withdraws consent for `'trusted_contact_share'`, all active `trip_shares` tokens are immediately revoked.
* When a user withdraws consent for `'scheduled_checkin'`, active check-in timers are terminated.

---

## 3. Location Privacy & Spatial Obfuscation (Fuzzing)

Precise geolocation is highly sensitive personal data. HerRoute enforces a tiered location visibility model:

```
+-------------------------------------------------------------------------------+
|                            LOCATION PRIVACY TIERS                             |
+---------------------+-------------------------------+-------------------------+
| Feature             | Resolution Stored             | Visibility Scope        |
+---------------------+-------------------------------+-------------------------+
| Public Safety Report| Fuzzed centroid (~500m radius)| Public Community        |
|                     | No exact street / room level  |                         |
+---------------------+-------------------------------+-------------------------+
| Active Trip Share   | High precision (GPS)          | Explicitly Authorized   |
|                     | Real-time during active trip  | Trusted Contacts ONLY   |
+---------------------+-------------------------------+-------------------------+
| Completed Trip      | Generalized itinerary cities  | Author Only             |
|                     | Exact track points archived   | (Shared links expired)  |
+---------------------+-------------------------------+-------------------------+
```

### EXIF Metadata Stripping
Before evidence images are saved to Supabase Storage, the application strips all EXIF metadata (GPS latitude/longitude, camera model, timestamp) to prevent unintended location leaks from photo uploads.

---

## 4. Right to Erasure & Account Deletion Workflow

The DPDP Act guarantees the Data Principal's right to erasure. HerRoute implements this via `deletion_requests`:

```mermaid
sequenceDiagram
    autonumber
    actor User as Traveler
    participant App as Web App
    participant API as Profile Action
    participant DB as PostgreSQL
    participant Prune as Scheduled Pruner (Cron)

    User->>App: Requests "Delete My Account & Personal Data"
    App->>API: Server Action: requestAccountDeletionAction()
    API->>DB: INSERT into deletion_requests (status: 'pending', scheduled_purge_at: NOW() + 7 days)
    API->>DB: Invalidate active user sessions & revoke trip_shares
    API-->>User: Account Scheduled for Deletion (7-Day Reversible Grace Period)
    
    Note over Prune,DB: Day 7: Automated Purge Worker Runs
    Prune->>DB: SELECT pending requests WHERE scheduled_purge_at < NOW()
    Prune->>DB: HARD DELETE profiles, trips, trusted_contacts, consents, notifications
    Prune->>DB: ANONYMIZE safety_reports (SET user_id = '00000000-0000-0000-0000-000000000000')
    Prune->>DB: UPDATE deletion_requests SET status = 'completed'
```

* **Why Anonymize instead of deleting safety reports?** Valuable crowd-sourced safety intelligence (e.g. "streetlight broken at junction X") remains available to protect future women travelers, but all personal links, author names, and UIDs are permanently erased.

---

## 5. Trusted Contact Data Protection

Trusted contacts are third parties added by travelers. HerRoute respects their privacy:
1. **Notice & Opt-Out:** When a contact is added, they receive an SMS/email notification informing them that they were designated as an emergency contact and providing an immediate 1-click opt-out link.
2. **Access Limitation:** Trusted contacts can only view data for trips specifically shared with them via an active, unexpired `trip_shares` token. They cannot browse the traveler's historical trips, profile, or other contacts.
