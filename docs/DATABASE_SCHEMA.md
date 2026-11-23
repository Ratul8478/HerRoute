# HerRoute — Database Schema & Data Models Specification

**Database Engine:** PostgreSQL 15+ (Supabase Managed)  
**Extensions:** `postgis`, `pgcrypto`, `uuid-ossp`  
**Security Model:** 100% Row Level Security (RLS) Enforced on all public tables  
**Document Status:** Approved Specification for Migration Scaffolding  

---

## 1. Entity Relationship (ER) Diagram

```mermaid
erDiagram
    profiles ||--o{ user_consents : "has"
    profiles ||--o{ user_roles : "has"
    profiles ||--o{ trips : "owns"
    profiles ||--o{ trusted_contacts : "owns"
    profiles ||--o{ safety_reports : "submits"
    profiles ||--o{ report_flags : "submits"
    profiles ||--o{ deletion_requests : "initiates"
    profiles ||--o{ subscriptions : "maintains"
    profiles ||--o{ notifications : "receives"
    profiles ||--o{ audit_logs : "triggers"

    destinations ||--o{ destination_sources : "references"
    destinations ||--o{ local_resources : "contains"
    destinations ||--o{ safety_reports : "categorizes"
    destinations ||--o{ trips : "destination_of"

    local_resources ||--o{ resource_sources : "verified_by"

    safety_reports ||--o{ report_evidence : "attaches"
    safety_reports ||--o{ report_flags : "flagged_by"
    safety_reports ||--o{ moderation_actions : "moderated_by"

    trips ||--o{ trip_stops : "has"
    trips ||--o{ trip_shares : "shared_via"
    trips ||--o{ trip_checkins : "monitors"

    trusted_contacts ||--o{ trip_shares : "granted_to"
```

---

## 2. Core Entities Specification (20 Tables)

### Group 1: Identity, Consent & Access Control
1. **`profiles`**
   * `id` UUID PRIMARY KEY REFERENCES `auth.users(id)` ON DELETE CASCADE
   * `phone_hash` TEXT NOT NULL (SHA-256 hash for lookup without plaintext exposure)
   * `display_name` TEXT NOT NULL
   * `emergency_bio` TEXT
   * `city` TEXT
   * `avatar_url` TEXT
   * `created_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
   * `updated_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
   * *RLS:* Users can SELECT/UPDATE their own profile; public users can only see sanitized display name.

2. **`user_consents`**
   * `id` UUID PRIMARY KEY DEFAULT gen_random_uuid()
   * `user_id` UUID NOT NULL REFERENCES `profiles(id)` ON DELETE CASCADE
   * `purpose_code` TEXT NOT NULL (e.g., `'location_sharing'`, `'safety_alerts'`, `'analytics'`)
   * `notice_version` TEXT NOT NULL DEFAULT 'v1.0'
   * `granted_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
   * `withdrawn_at` TIMESTAMPTZ
   * *RLS:* Users have full read/write access to their own consent records.

3. **`user_roles`**
   * `id` UUID PRIMARY KEY DEFAULT gen_random_uuid()
   * `user_id` UUID NOT NULL REFERENCES `profiles(id)` ON DELETE CASCADE
   * `role` TEXT NOT NULL CHECK (role IN ('user', 'moderator', 'admin'))
   * `assigned_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
   * `assigned_by` UUID REFERENCES `profiles(id)`
   * UNIQUE (`user_id`, `role`)
   * *RLS:* Readable only by authenticated user for their own role; writable only by administrators.

### Group 2: Safety Intelligence & Spatial Geography
4. **`destinations`**
   * `id` UUID PRIMARY KEY DEFAULT gen_random_uuid()
   * `name` TEXT NOT NULL
   * `state` TEXT NOT NULL
   * `country` TEXT NOT NULL DEFAULT 'India'
   * `center_coordinate` GEOGRAPHY(POINT, 4326) NOT NULL
   * `bounding_box` GEOMETRY(POLYGON, 4326)
   * `overview_text` TEXT NOT NULL
   * `last_verified_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
   * *RLS:* Publicly readable; writable only by admins.

5. **`destination_sources`**
   * `id` UUID PRIMARY KEY DEFAULT gen_random_uuid()
   * `destination_id` UUID NOT NULL REFERENCES `destinations(id)` ON DELETE CASCADE
   * `source_name` TEXT NOT NULL (e.g. `'Ministry of Tourism'`, `'State Police Advisory'`)
   * `source_url` TEXT
   * `published_at` DATE
   * *RLS:* Publicly readable; writable only by admins.

6. **`safety_reports`**
   * `id` UUID PRIMARY KEY DEFAULT gen_random_uuid()
   * `user_id` UUID NOT NULL REFERENCES `profiles(id)` ON DELETE CASCADE
   * `destination_id` UUID REFERENCES `destinations(id)` ON DELETE SET NULL
   * `category` TEXT NOT NULL CHECK (category IN ('poor_lighting', 'harassment', 'safe_haven', 'police_assistance', 'transport_tip', 'general_hazard'))
   * `severity` SMALLINT NOT NULL CHECK (severity BETWEEN 1 AND 5)
   * `title` TEXT NOT NULL
   * `description` TEXT NOT NULL
   * `coordinates` GEOGRAPHY(POINT, 4326) NOT NULL
   * `is_verified` BOOLEAN NOT NULL DEFAULT FALSE
   * `status` TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'quarantined'))
   * `created_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
   * *RLS:* Approved reports are publicly readable; unapproved reports readable only by author and moderators. Authors can create and edit their own pending reports.

7. **`report_evidence`**
   * `id` UUID PRIMARY KEY DEFAULT gen_random_uuid()
   * `report_id` UUID NOT NULL REFERENCES `safety_reports(id)` ON DELETE CASCADE
   * `storage_path` TEXT NOT NULL
   * `file_mime` TEXT NOT NULL
   * `file_size_bytes` INTEGER NOT NULL
   * `sha256_hash` TEXT NOT NULL
   * `created_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
   * *RLS:* Readable only by report author and moderators.

8. **`report_flags`**
   * `id` UUID PRIMARY KEY DEFAULT gen_random_uuid()
   * `report_id` UUID NOT NULL REFERENCES `safety_reports(id)` ON DELETE CASCADE
   * `flagger_id` UUID NOT NULL REFERENCES `profiles(id)` ON DELETE CASCADE
   * `reason` TEXT NOT NULL CHECK (reason IN ('misinformation', 'abusive_language', 'spam', 'privacy_violation', 'outdated'))
   * `notes` TEXT
   * `created_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
   * UNIQUE (`report_id`, `flagger_id`)
   * *RLS:* Flaggers can create their own flags; moderators have full read access.

9. **`moderation_actions`**
   * `id` UUID PRIMARY KEY DEFAULT gen_random_uuid()
   * `moderator_id` UUID NOT NULL REFERENCES `profiles(id)`
   * `report_id` UUID NOT NULL REFERENCES `safety_reports(id)` ON DELETE CASCADE
   * `action` TEXT NOT NULL CHECK (action IN ('approve', 'reject', 'quarantine', 'delete'))
   * `reason_notes` TEXT NOT NULL
   * `created_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
   * *RLS:* Readable and writable only by moderators and admins.

10. **`local_resources`**
    * `id` UUID PRIMARY KEY DEFAULT gen_random_uuid()
    * `destination_id` UUID NOT NULL REFERENCES `destinations(id)` ON DELETE CASCADE
    * `name` TEXT NOT NULL
    * `resource_type` TEXT NOT NULL CHECK (resource_type IN ('police_station', 'women_help_desk', 'hospital_24x7', 'pharmacy_24x7', 'transit_hub', 'safe_shelter'))
    * `phone_primary` TEXT NOT NULL
    * `phone_secondary` TEXT
    * `address` TEXT NOT NULL
    * `coordinates` GEOGRAPHY(POINT, 4326) NOT NULL
    * `is_open_24x7` BOOLEAN NOT NULL DEFAULT TRUE
    * `verified_by_team` BOOLEAN NOT NULL DEFAULT TRUE
    * `last_audited_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
    * *RLS:* Publicly readable; writable only by admins.

11. **`resource_sources`**
    * `id` UUID PRIMARY KEY DEFAULT gen_random_uuid()
    * `resource_id` UUID NOT NULL REFERENCES `local_resources(id)` ON DELETE CASCADE
    * `source_name` TEXT NOT NULL
    * `verified_document_url` TEXT
    * *RLS:* Readable and writable only by admins.

### Group 3: Trip Management & Scheduled Check-ins
12. **`trips`**
    * `id` UUID PRIMARY KEY DEFAULT gen_random_uuid()
    * `user_id` UUID NOT NULL REFERENCES `profiles(id)` ON DELETE CASCADE
    * `destination_id` UUID REFERENCES `destinations(id)` ON DELETE SET NULL
    * `title` TEXT NOT NULL
    * `start_date` DATE NOT NULL
    * `end_date` DATE NOT NULL
    * `status` TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'active', 'completed', 'cancelled'))
    * `share_token` TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(16), 'hex')
    * `notes` TEXT
    * `created_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
    * *RLS:* Author has full access. Trusted contacts granted access via `trip_shares` have read-only access.

13. **`trip_stops`**
    * `id` UUID PRIMARY KEY DEFAULT gen_random_uuid()
    * `trip_id` UUID NOT NULL REFERENCES `trips(id)` ON DELETE CASCADE
    * `stop_order` INTEGER NOT NULL DEFAULT 1
    * `name` TEXT NOT NULL
    * `coordinates` GEOGRAPHY(POINT, 4326)
    * `arrival_time` TIMESTAMPTZ
    * `departure_time` TIMESTAMPTZ
    * *RLS:* Inherits access rules of the parent trip.

14. **`trusted_contacts`**
    * `id` UUID PRIMARY KEY DEFAULT gen_random_uuid()
    * `user_id` UUID NOT NULL REFERENCES `profiles(id)` ON DELETE CASCADE
    * `name` TEXT NOT NULL
    * `relationship` TEXT NOT NULL
    * `phone` TEXT NOT NULL
    * `email` TEXT
    * `is_verified` BOOLEAN NOT NULL DEFAULT FALSE
    * `notify_by_sms` BOOLEAN NOT NULL DEFAULT TRUE
    * `notify_by_email` BOOLEAN NOT NULL DEFAULT TRUE
    * `created_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
    * *RLS:* Accessible only by the owning user.

15. **`trip_shares`**
    * `id` UUID PRIMARY KEY DEFAULT gen_random_uuid()
    * `trip_id` UUID NOT NULL REFERENCES `trips(id)` ON DELETE CASCADE
    * `trusted_contact_id` UUID NOT NULL REFERENCES `trusted_contacts(id)` ON DELETE CASCADE
    * `can_view_live_location` BOOLEAN NOT NULL DEFAULT TRUE
    * `can_view_checkins` BOOLEAN NOT NULL DEFAULT TRUE
    * `expires_at` TIMESTAMPTZ NOT NULL
    * UNIQUE (`trip_id`, `trusted_contact_id`)
    * *RLS:* Accessible by the trip owner; read-only access for verified contacts via valid share token.

16. **`trip_checkins`**
    * `id` UUID PRIMARY KEY DEFAULT gen_random_uuid()
    * `trip_id` UUID NOT NULL REFERENCES `trips(id)` ON DELETE CASCADE
    * `scheduled_for` TIMESTAMPTZ NOT NULL
    * `grace_period_minutes` INTEGER NOT NULL DEFAULT 30
    * `status` TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'missed', 'escalated'))
    * `completed_at` TIMESTAMPTZ
    * `check_in_note` TEXT
    * `check_in_coordinates` GEOGRAPHY(POINT, 4326)
    * `escalated_at` TIMESTAMPTZ
    * *RLS:* Owner can view/complete; trusted contacts with valid share can view.

### Group 4: Operations, Monetization & Compliance
17. **`notifications`**
    * `id` UUID PRIMARY KEY DEFAULT gen_random_uuid()
    * `recipient_user_id` UUID REFERENCES `profiles(id)` ON DELETE CASCADE
    * `recipient_contact_id` UUID REFERENCES `trusted_contacts(id)` ON DELETE CASCADE
    * `channel` TEXT NOT NULL CHECK (channel IN ('web_push', 'sms', 'email', 'in_app'))
    * `title` TEXT NOT NULL
    * `body` TEXT NOT NULL
    * `status` TEXT NOT NULL DEFAULT 'sent' CHECK (status IN ('queued', 'sent', 'delivered', 'failed'))
    * `sent_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
    * *RLS:* Recipient user can read their own notifications.

18. **`audit_logs`**
    * `id` UUID PRIMARY KEY DEFAULT gen_random_uuid()
    * `actor_id` UUID REFERENCES `profiles(id)` ON DELETE SET NULL
    * `action` TEXT NOT NULL
    * `entity_type` TEXT NOT NULL
    * `entity_id` UUID NOT NULL
    * `ip_address` TEXT
    * `metadata` JSONB NOT NULL DEFAULT '{}'::jsonb
    * `created_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
    * *RLS:* Append-only; readable only by admins.

19. **`subscriptions`**
    * `id` UUID PRIMARY KEY DEFAULT gen_random_uuid()
    * `user_id` UUID UNIQUE NOT NULL REFERENCES `profiles(id)` ON DELETE CASCADE
    * `plan` TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'solo_pass', 'annual_supporter'))
    * `razorpay_customer_id` TEXT
    * `razorpay_subscription_id` TEXT
    * `status` TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'past_due', 'cancelled'))
    * `current_period_end` TIMESTAMPTZ
    * *RLS:* Users can read their own subscription record.

20. **`deletion_requests`**
    * `id` UUID PRIMARY KEY DEFAULT gen_random_uuid()
    * `user_id` UUID NOT NULL REFERENCES `profiles(id)` ON DELETE CASCADE
    * `requested_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
    * `status` TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'cancelled'))
    * `scheduled_purge_at` TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days')
    * `completed_at` TIMESTAMPTZ
    * *RLS:* Users can view their own deletion request; admins can execute purge.

---

## 3. Spatial & Performance Indexes

```sql
-- Spatial Indexes for Fast Proximity Queries
CREATE INDEX IF NOT EXISTS idx_destinations_center ON destinations USING GIST (center_coordinate);
CREATE INDEX IF NOT EXISTS idx_local_resources_geo ON local_resources USING GIST (coordinates);
CREATE INDEX IF NOT EXISTS idx_safety_reports_geo ON safety_reports USING GIST (coordinates);

-- Relational & Query Performance Indexes
CREATE INDEX IF NOT EXISTS idx_safety_reports_dest_status ON safety_reports (destination_id, status);
CREATE INDEX IF NOT EXISTS idx_trips_user_dates ON trips (user_id, start_date DESC);
CREATE INDEX IF NOT EXISTS idx_checkins_scheduled ON trip_checkins (scheduled_for, status);
CREATE INDEX IF NOT EXISTS idx_trip_shares_lookup ON trip_shares (trip_id, trusted_contact_id);
CREATE INDEX IF NOT EXISTS idx_audit_actor ON audit_logs (actor_id, created_at DESC);
```

---

## 4. Data Retention & Anonymization Policies
* **Safety Reports:** Retained permanently for community benefit, but if an author deletes their account via `deletion_requests`, `user_id` is replaced with an anonymous system UUID and personal identifiers are purged.
* **Audit Logs:** Retained for 365 days for forensic accountability, then pruned by a scheduled database job.
* **Check-In Coordinates:** Fuzzed after trip completion to preserve historical check-in timestamps while pruning exact GPS traces.
