-- SafeHer Travel — Supabase Postgres Schema & RLS Migration (Optional Dual-Sync Mirror)
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$ BEGIN
  CREATE TYPE legal_basis_enum AS ENUM ('consent', 'legitimate_use');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY,
  phone_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  city TEXT NOT NULL,
  emergency_contact_enc TEXT NOT NULL,
  consent_version TEXT NOT NULL DEFAULT 'v1',
  is_companion BOOLEAN NOT NULL DEFAULT FALSE,
  is_admin BOOLEAN NOT NULL DEFAULT FALSE,
  verification_status TEXT NOT NULL DEFAULT 'unverified',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.consent_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  purpose_code TEXT NOT NULL,
  legal_basis legal_basis_enum NOT NULL DEFAULT 'consent',
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  withdrawn_at TIMESTAMPTZ,
  notice_version TEXT NOT NULL DEFAULT 'v1'
);

CREATE TABLE IF NOT EXISTS public.safety_areas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city TEXT NOT NULL,
  area_name TEXT NOT NULL,
  geohash TEXT NOT NULL,
  safety_score INTEGER NOT NULL CHECK (safety_score BETWEEN 0 AND 100),
  incident_count_30d INTEGER NOT NULL DEFAULT 0,
  last_updated TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.safety_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  area_id UUID NOT NULL REFERENCES public.safety_areas(id) ON DELETE CASCADE,
  report_type TEXT NOT NULL,
  severity INTEGER NOT NULL CHECK (severity BETWEEN 1 AND 5),
  description_enc TEXT NOT NULL,
  geolocation GEOGRAPHY(POINT, 4326),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_verified BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS public.trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'planned',
  safety_plan JSONB NOT NULL DEFAULT '{}'::jsonb,
  last_check_in_at TIMESTAMPTZ,
  share_token TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.companions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  bio TEXT NOT NULL,
  city TEXT NOT NULL,
  languages TEXT[] NOT NULL,
  specialties TEXT[] NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'pending',
  hourly_rate_inr INTEGER NOT NULL,
  avg_rating NUMERIC(2,1) NOT NULL DEFAULT 5.0
);

CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id UUID REFERENCES public.trips(id) ON DELETE SET NULL,
  companion_id UUID NOT NULL REFERENCES public.companions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  amount_inr INTEGER NOT NULL,
  platform_fee_inr INTEGER NOT NULL,
  razorpay_order_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.sos_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  trip_id UUID REFERENCES public.trips(id) ON DELETE SET NULL,
  triggered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  geolocation GEOGRAPHY(POINT, 4326),
  status TEXT NOT NULL DEFAULT 'open',
  escalation_log JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  plan TEXT NOT NULL DEFAULT 'free',
  razorpay_subscription_id TEXT,
  status TEXT NOT NULL DEFAULT 'inactive',
  current_period_end TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.data_retention_policies (
  purpose_code TEXT PRIMARY KEY,
  retention_days INTEGER NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('anonymize', 'delete'))
);

CREATE TABLE IF NOT EXISTS public.grievance_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  details TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_safety_areas_geohash ON public.safety_areas (geohash);
CREATE INDEX IF NOT EXISTS idx_safety_reports_area_created ON public.safety_reports (area_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_trips_user_status ON public.trips (user_id, status);
CREATE INDEX IF NOT EXISTS idx_sos_status_triggered ON public.sos_events (status, triggered_at DESC);

-- Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.safety_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.safety_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sos_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grievance_tickets ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY users_own_rw ON public.users FOR ALL USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY consent_own_rw ON public.consent_records FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY safety_areas_auth_read ON public.safety_areas FOR SELECT TO authenticated USING (true);
CREATE POLICY safety_reports_auth_read ON public.safety_reports FOR SELECT TO authenticated USING (true);
CREATE POLICY safety_reports_auth_insert ON public.safety_reports FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY safety_reports_owner_update ON public.safety_reports FOR UPDATE TO authenticated USING (auth.uid() = user_id AND is_verified = FALSE);
CREATE POLICY trips_owner_all ON public.trips FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY companions_verified_read ON public.companions FOR SELECT TO authenticated USING (verification_status = 'verified' OR auth.uid() = user_id);
CREATE POLICY bookings_owner_rw ON public.bookings FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY sos_owner_rw ON public.sos_events FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY subscriptions_owner_read ON public.subscriptions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY grievance_owner_rw ON public.grievance_tickets FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE VIEW public.shared_trips_public AS
SELECT id, title, start_date, end_date, status, last_check_in_at, share_token
FROM public.trips;
