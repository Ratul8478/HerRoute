-- =============================================================================
-- Migration: 0007_partner_safe_points_network.sql
-- Description: Partner registration, verification, approval & Verified Safe Point designation
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Partner registrations (public-facing application for safe point designation)
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.partner_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_type TEXT NOT NULL CHECK (partner_type IN (
    'pharmacy',
    'participating_shop',
    'hospital',
    'college',
    'verified_organisation',
    'participating_transport_facility'
  )),
  organization_name TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  address TEXT NOT NULL,
  destination_id UUID NOT NULL REFERENCES public.destinations(id) ON DELETE CASCADE,
  coordinates GEOGRAPHY(POINT, 4326) NOT NULL,
  operating_hours JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_open_24x7 BOOLEAN NOT NULL DEFAULT FALSE,
  assistance_guidelines TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'suspended', 'rejected')),
  submitted_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 2. Partner verifications (team verification records)
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.partner_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_registration_id UUID NOT NULL REFERENCES public.partner_registrations(id) ON DELETE CASCADE,
  verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'failed')),
  document_checks JSONB NOT NULL DEFAULT '{}'::jsonb,
  verification_notes TEXT,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 3. Partner approvals (approval / suspension / reinstatement history)
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.partner_approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_registration_id UUID NOT NULL REFERENCES public.partner_registrations(id) ON DELETE CASCADE,
  actioned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL CHECK (action IN ('approve', 'suspend', 'reinstate', 'reject')),
  reason_notes TEXT NOT NULL,
  suspended_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 4. Extend local_resources with partner linkage & operating hours
-- -----------------------------------------------------------------------------

ALTER TABLE public.local_resources
  ADD COLUMN IF NOT EXISTS partner_registration_id UUID REFERENCES public.partner_registrations(id) ON DELETE SET NULL;

ALTER TABLE public.local_resources
  ADD COLUMN IF NOT EXISTS operating_hours JSONB;

-- -----------------------------------------------------------------------------
-- 5. Indexes
-- -----------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_partner_registrations_status ON public.partner_registrations(status);
CREATE INDEX IF NOT EXISTS idx_partner_registrations_destination ON public.partner_registrations(destination_id);
CREATE INDEX IF NOT EXISTS idx_partner_registrations_geo ON public.partner_registrations USING GIST (coordinates);
CREATE INDEX IF NOT EXISTS idx_partner_verifications_registration ON public.partner_verifications(partner_registration_id);
CREATE INDEX IF NOT EXISTS idx_partner_approvals_registration ON public.partner_approvals(partner_registration_id);
CREATE INDEX IF NOT EXISTS idx_local_resources_partner_reg ON public.local_resources(partner_registration_id);

-- -----------------------------------------------------------------------------
-- 6. Row Level Security
-- -----------------------------------------------------------------------------

ALTER TABLE public.partner_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_approvals ENABLE ROW LEVEL SECURITY;

-- Partner Registrations:
--  - Public can read approved registrations (they are Verified Safe Points)
--  - Owners read their own; authenticated users insert their own
--  - Admins/moderators manage all
CREATE POLICY partner_registrations_public_read_approved ON public.partner_registrations
  FOR SELECT TO public
  USING (status = 'approved');

CREATE POLICY partner_registrations_owner_read ON public.partner_registrations
  FOR SELECT TO authenticated
  USING (auth.uid() = submitted_by);

CREATE POLICY partner_registrations_authenticated_insert ON public.partner_registrations
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = submitted_by);

CREATE POLICY partner_registrations_owner_update_pending ON public.partner_registrations
  FOR UPDATE TO authenticated
  USING (auth.uid() = submitted_by AND status = 'pending')
  WITH CHECK (auth.uid() = submitted_by AND status = 'pending');

CREATE POLICY partner_registrations_staff_manage ON public.partner_registrations
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role IN ('moderator', 'admin')
    )
  );

-- Partner Verifications:
--  - Staff manage; owner reads their own registration's verification
CREATE POLICY partner_verifications_staff_manage ON public.partner_verifications
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role IN ('moderator', 'admin')
    )
  );

CREATE POLICY partner_verifications_owner_read ON public.partner_verifications
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.partner_registrations pr
      WHERE pr.id = public.partner_verifications.partner_registration_id
        AND pr.submitted_by = auth.uid()
    )
  );

-- Partner Approvals:
--  - Public reads approval history of approved partners (transparency)
--  - Staff manage all
CREATE POLICY partner_approvals_public_read ON public.partner_approvals
  FOR SELECT TO public
  USING (true);

CREATE POLICY partner_approvals_staff_manage ON public.partner_approvals
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid() AND ur.role IN ('moderator', 'admin')
    )
  );

-- Local Resources extension: keep existing public read + admin manage policies;
-- partner_registration_id is server-set, not client-writable via this policy set.

-- -----------------------------------------------------------------------------
-- 7. Spatial RPC: Get nearby Verified Safe Points (approved + active partners only)
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.get_nearby_verified_safe_points(
  user_lat double precision,
  user_lng double precision,
  radius_meters double precision DEFAULT 5000
)
RETURNS TABLE (
  id uuid,
  partner_registration_id uuid,
  partner_type text,
  organization_name text,
  contact_phone text,
  address text,
  latitude double precision,
  longitude double precision,
  distance_meters double precision,
  is_open_24x7 boolean,
  operating_hours jsonb,
  assistance_guidelines text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT
    r.id,
    r.partner_registration_id,
    pr.partner_type,
    pr.organization_name,
    pr.contact_phone,
    r.address,
    ST_Y(r.coordinates::geometry) AS latitude,
    ST_X(r.coordinates::geometry) AS longitude,
    ST_Distance(r.coordinates, ST_SetSRID(ST_MakePoint(user_lng, user_lat), 4326)::geography) AS distance_meters,
    r.is_open_24x7,
    r.operating_hours,
    pr.assistance_guidelines
  FROM public.local_resources r
  JOIN public.partner_registrations pr ON pr.id = r.partner_registration_id
  WHERE r.verified_by_team = true
    AND pr.status = 'approved'
    AND ST_DWithin(r.coordinates, ST_SetSRID(ST_MakePoint(user_lng, user_lat), 4326)::geography, radius_meters)
  ORDER BY distance_meters ASC
  LIMIT 50;
$$;

GRANT EXECUTE ON FUNCTION public.get_nearby_verified_safe_points(double precision, double precision, double precision) TO anon, authenticated;
