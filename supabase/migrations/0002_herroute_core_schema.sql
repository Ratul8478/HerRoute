-- =============================================================================
-- HerRoute — Core Schema Migration 0002
-- Product: India-First Women-First Travel Safety & Intelligence Platform
-- Standards: PostGIS Spatial Queries, 100% Row Level Security, DPDP Compliance
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- -----------------------------------------------------------------------------
-- 1. Identity, Consent & Roles
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  phone_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  emergency_bio TEXT,
  city TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  purpose_code TEXT NOT NULL,
  notice_version TEXT NOT NULL DEFAULT 'v1.0',
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  withdrawn_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'moderator', 'admin')),
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  assigned_by UUID REFERENCES public.profiles(id),
  CONSTRAINT uq_user_role UNIQUE (user_id, role)
);

-- -----------------------------------------------------------------------------
-- 2. Destinations & Sourced Safety Intelligence
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.destinations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  state TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'India',
  center_coordinate GEOGRAPHY(POINT, 4326) NOT NULL,
  bounding_box GEOMETRY(POLYGON, 4326),
  overview_text TEXT NOT NULL,
  last_verified_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.destination_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_id UUID NOT NULL REFERENCES public.destinations(id) ON DELETE CASCADE,
  source_name TEXT NOT NULL,
  source_url TEXT,
  published_at DATE
);

CREATE TABLE IF NOT EXISTS public.safety_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  destination_id UUID REFERENCES public.destinations(id) ON DELETE SET NULL,
  category TEXT NOT NULL CHECK (category IN ('poor_lighting', 'harassment', 'safe_haven', 'police_assistance', 'transport_tip', 'general_hazard')),
  severity SMALLINT NOT NULL CHECK (severity BETWEEN 1 AND 5),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  coordinates GEOGRAPHY(POINT, 4326) NOT NULL,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'quarantined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.report_evidence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES public.safety_reports(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  file_mime TEXT NOT NULL,
  file_size_bytes INTEGER NOT NULL,
  sha256_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.report_flags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES public.safety_reports(id) ON DELETE CASCADE,
  flagger_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason TEXT NOT NULL CHECK (reason IN ('misinformation', 'abusive_language', 'spam', 'privacy_violation', 'outdated')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_report_flag UNIQUE (report_id, flagger_id)
);

CREATE TABLE IF NOT EXISTS public.moderation_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  moderator_id UUID NOT NULL REFERENCES public.profiles(id),
  report_id UUID NOT NULL REFERENCES public.safety_reports(id) ON DELETE CASCADE,
  action TEXT NOT NULL CHECK (action IN ('approve', 'reject', 'quarantine', 'delete')),
  reason_notes TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.local_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_id UUID NOT NULL REFERENCES public.destinations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  resource_type TEXT NOT NULL CHECK (resource_type IN ('police_station', 'women_help_desk', 'hospital_24x7', 'pharmacy_24x7', 'transit_hub', 'safe_shelter')),
  phone_primary TEXT NOT NULL,
  phone_secondary TEXT,
  address TEXT NOT NULL,
  coordinates GEOGRAPHY(POINT, 4326) NOT NULL,
  is_open_24x7 BOOLEAN NOT NULL DEFAULT TRUE,
  verified_by_team BOOLEAN NOT NULL DEFAULT TRUE,
  last_audited_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.resource_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id UUID NOT NULL REFERENCES public.local_resources(id) ON DELETE CASCADE,
  source_name TEXT NOT NULL,
  verified_document_url TEXT
);

-- -----------------------------------------------------------------------------
-- 3. Trips, Stops, Contacts & Check-ins
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  destination_id UUID REFERENCES public.destinations(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'active', 'completed', 'cancelled')),
  share_token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(16), 'hex'),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.trip_stops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id UUID NOT NULL REFERENCES public.trips(id) ON DELETE CASCADE,
  stop_order INTEGER NOT NULL DEFAULT 1,
  name TEXT NOT NULL,
  coordinates GEOGRAPHY(POINT, 4326),
  arrival_time TIMESTAMPTZ,
  departure_time TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.trusted_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  relationship TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  notify_by_sms BOOLEAN NOT NULL DEFAULT TRUE,
  notify_by_email BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.trip_shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id UUID NOT NULL REFERENCES public.trips(id) ON DELETE CASCADE,
  trusted_contact_id UUID NOT NULL REFERENCES public.trusted_contacts(id) ON DELETE CASCADE,
  can_view_live_location BOOLEAN NOT NULL DEFAULT TRUE,
  can_view_checkins BOOLEAN NOT NULL DEFAULT TRUE,
  expires_at TIMESTAMPTZ NOT NULL,
  CONSTRAINT uq_trip_share UNIQUE (trip_id, trusted_contact_id)
);

CREATE TABLE IF NOT EXISTS public.trip_checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id UUID NOT NULL REFERENCES public.trips(id) ON DELETE CASCADE,
  scheduled_for TIMESTAMPTZ NOT NULL,
  grace_period_minutes INTEGER NOT NULL DEFAULT 30,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'missed', 'escalated')),
  completed_at TIMESTAMPTZ,
  check_in_note TEXT,
  check_in_coordinates GEOGRAPHY(POINT, 4326),
  escalated_at TIMESTAMPTZ
);

-- -----------------------------------------------------------------------------
-- 4. Operations, Audit, Subscriptions & Compliance
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  recipient_contact_id UUID REFERENCES public.trusted_contacts(id) ON DELETE CASCADE,
  channel TEXT NOT NULL CHECK (channel IN ('web_push', 'sms', 'email', 'in_app')),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'sent' CHECK (status IN ('queued', 'sent', 'delivered', 'failed')),
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID NOT NULL,
  ip_address TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'solo_pass', 'annual_supporter')),
  razorpay_customer_id TEXT,
  razorpay_subscription_id TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'past_due', 'cancelled')),
  current_period_end TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.deletion_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'cancelled')),
  scheduled_purge_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days'),
  completed_at TIMESTAMPTZ
);

-- -----------------------------------------------------------------------------
-- 5. Spatial & Relational Performance Indexes
-- -----------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_destinations_center ON public.destinations USING GIST (center_coordinate);
CREATE INDEX IF NOT EXISTS idx_local_resources_geo ON public.local_resources USING GIST (coordinates);
CREATE INDEX IF NOT EXISTS idx_safety_reports_geo ON public.safety_reports USING GIST (coordinates);

CREATE INDEX IF NOT EXISTS idx_safety_reports_dest_status ON public.safety_reports (destination_id, status);
CREATE INDEX IF NOT EXISTS idx_trips_user_dates ON public.trips (user_id, start_date DESC);
CREATE INDEX IF NOT EXISTS idx_checkins_scheduled ON public.trip_checkins (scheduled_for, status);
CREATE INDEX IF NOT EXISTS idx_trip_shares_lookup ON public.trip_shares (trip_id, trusted_contact_id);
CREATE INDEX IF NOT EXISTS idx_audit_actor ON public.audit_logs (actor_id, created_at DESC);

-- -----------------------------------------------------------------------------
-- 6. Row Level Security (RLS) Configuration
-- -----------------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destination_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.safety_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.local_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resource_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_stops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trusted_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deletion_requests ENABLE ROW LEVEL SECURITY;

-- Profiles: Users manage their own; public reads sanitized profiles
CREATE POLICY profiles_owner_manage ON public.profiles
  FOR ALL TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY profiles_public_select ON public.profiles
  FOR SELECT TO public
  USING (true);

-- User Consents: Owner only
CREATE POLICY consents_owner_manage ON public.user_consents
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- User Roles: Owner reads role; Admins manage
CREATE POLICY roles_owner_select ON public.user_roles
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY roles_admin_manage ON public.user_roles
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role = 'admin'
    )
  );

-- Destinations & Sources: Public reads; Admins manage
CREATE POLICY destinations_public_read ON public.destinations
  FOR SELECT TO public
  USING (true);

CREATE POLICY destinations_admin_manage ON public.destinations
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role = 'admin'
    )
  );

CREATE POLICY destination_sources_public_read ON public.destination_sources
  FOR SELECT TO public
  USING (true);

CREATE POLICY destination_sources_admin_manage ON public.destination_sources
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role = 'admin'
    )
  );

-- Safety Reports: Approved public read; Authors edit pending; Moderators review
CREATE POLICY safety_reports_public_read ON public.safety_reports
  FOR SELECT TO public
  USING (status = 'approved');

CREATE POLICY safety_reports_author_read ON public.safety_reports
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY safety_reports_author_insert ON public.safety_reports
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY safety_reports_author_update ON public.safety_reports
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id AND status = 'pending')
  WITH CHECK (auth.uid() = user_id AND status = 'pending');

CREATE POLICY safety_reports_moderator_manage ON public.safety_reports
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role IN ('moderator', 'admin')
    )
  );

-- Report Evidence: Author & Moderator access
CREATE POLICY report_evidence_access ON public.report_evidence
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.safety_reports sr
      WHERE sr.id = public.report_evidence.report_id
        AND (sr.user_id = auth.uid() OR EXISTS (
          SELECT 1 FROM public.user_roles ur
          WHERE ur.user_id = auth.uid() AND ur.role IN ('moderator', 'admin')
        ))
    )
  );

CREATE POLICY report_evidence_insert ON public.report_evidence
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.safety_reports sr
      WHERE sr.id = public.report_evidence.report_id
        AND sr.user_id = auth.uid()
    )
  );

-- Report Flags: User inserts; Moderator views
CREATE POLICY report_flags_insert ON public.report_flags
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = flagger_id);

CREATE POLICY report_flags_moderator_view ON public.report_flags
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role IN ('moderator', 'admin')
    )
  );

-- Moderation Actions: Staff only
CREATE POLICY moderation_actions_staff_manage ON public.moderation_actions
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role IN ('moderator', 'admin')
    )
  );

-- Local Resources & Sources: Public reads; Admins manage
CREATE POLICY local_resources_public_read ON public.local_resources
  FOR SELECT TO public
  USING (true);

CREATE POLICY local_resources_admin_manage ON public.local_resources
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role = 'admin'
    )
  );

CREATE POLICY resource_sources_public_read ON public.resource_sources
  FOR SELECT TO public
  USING (true);

CREATE POLICY resource_sources_admin_manage ON public.resource_sources
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role = 'admin'
    )
  );

-- Trips: Owner has full control; Shared contacts have read-only
CREATE POLICY trips_owner_manage ON public.trips
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY trips_shared_read ON public.trips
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

-- Trip Stops: Inherits trip access
CREATE POLICY trip_stops_owner_manage ON public.trip_stops
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.trips t
      WHERE t.id = public.trip_stops.trip_id AND t.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.trips t
      WHERE t.id = public.trip_stops.trip_id AND t.user_id = auth.uid()
    )
  );

CREATE POLICY trip_stops_shared_read ON public.trip_stops
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.trip_shares ts
      JOIN public.trusted_contacts tc ON tc.id = ts.trusted_contact_id
      WHERE ts.trip_id = public.trip_stops.trip_id
        AND tc.user_id = auth.uid()
        AND ts.expires_at > NOW()
    )
  );

-- Trusted Contacts: Owner only
CREATE POLICY trusted_contacts_owner_manage ON public.trusted_contacts
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Trip Shares: Trip owner manages; Contact reads
CREATE POLICY trip_shares_owner_manage ON public.trip_shares
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.trips t
      WHERE t.id = public.trip_shares.trip_id AND t.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.trips t
      WHERE t.id = public.trip_shares.trip_id AND t.user_id = auth.uid()
    )
  );

-- Trip Check-ins: Owner manages; Authorized contacts view
CREATE POLICY trip_checkins_owner_manage ON public.trip_checkins
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.trips t
      WHERE t.id = public.trip_checkins.trip_id AND t.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.trips t
      WHERE t.id = public.trip_checkins.trip_id AND t.user_id = auth.uid()
    )
  );

CREATE POLICY trip_checkins_shared_read ON public.trip_checkins
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.trip_shares ts
      JOIN public.trusted_contacts tc ON tc.id = ts.trusted_contact_id
      WHERE ts.trip_id = public.trip_checkins.trip_id
        AND tc.user_id = auth.uid()
        AND ts.can_view_checkins = TRUE
        AND ts.expires_at > NOW()
    )
  );

-- Notifications: Recipient user reads
CREATE POLICY notifications_recipient_read ON public.notifications
  FOR SELECT TO authenticated
  USING (auth.uid() = recipient_user_id);

-- Audit Logs: Admin read only
CREATE POLICY audit_logs_admin_read ON public.audit_logs
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role = 'admin'
    )
  );

-- Subscriptions: Owner read
CREATE POLICY subscriptions_owner_read ON public.subscriptions
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- Deletion Requests: Owner manage
CREATE POLICY deletion_requests_owner_manage ON public.deletion_requests
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
