-- =============================================================================
-- Migration: 0007_guardian_network.sql
-- Description: Trusted Guardian Network — invitations, per-journey guardian
--   selection, live location sharing sessions, and alert acknowledgement.
-- Standards: 100% Row Level Security, DPDP consent-aligned, no permanent
--   location sharing by default, easy session termination.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Guardian Invitations
--    A traveler invites a trusted contact to become a guardian. The invitee
--    can accept or reject. Invitations expire after 7 days by default.
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.guardian_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inviter_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  trusted_contact_id UUID NOT NULL REFERENCES public.trusted_contacts(id) ON DELETE CASCADE,
  invitee_email TEXT,
  invitee_phone TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'rejected', 'expired')),
  invitation_token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(16), 'hex'),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days'),
  accepted_at TIMESTAMPTZ,
  rejected_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_guardian_invitation_contact UNIQUE (inviter_user_id, trusted_contact_id)
);

-- -----------------------------------------------------------------------------
-- 2. Location Sharing Sessions
--    Per-journey, per-guardian live location sharing. Active only during a
--    journey. Terminated by the traveler at any time. Not permanent by default.
-- -----------------------------------------------------------------------------

CREATE TABLE public.location_sharing_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id UUID NOT NULL REFERENCES public.trips(id) ON DELETE CASCADE,
  guardian_contact_id UUID NOT NULL REFERENCES public.trusted_contacts(id) ON DELETE CASCADE,
  traveler_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  terminated_at TIMESTAMPTZ,
  terminated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_location_sharing_session UNIQUE (trip_id, guardian_contact_id)
);

-- -----------------------------------------------------------------------------
-- 3. Guardian Acknowledgements
--    Tracks delivery/read/acknowledged status of alerts sent to guardians for
--    a specific journey. No unauthorised tracking: only the guardian can mark
--    their own acknowledgement; the traveler can view status.
-- -----------------------------------------------------------------------------

CREATE TABLE public.guardian_acknowledgements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id UUID NOT NULL REFERENCES public.notifications(id) ON DELETE CASCADE,
  guardian_contact_id UUID NOT NULL REFERENCES public.trusted_contacts(id) ON DELETE CASCADE,
  trip_id UUID REFERENCES public.trips(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'delivered'
    CHECK (status IN ('delivered', 'read', 'acknowledged')),
  delivered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  read_at TIMESTAMPTZ,
  acknowledged_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 4. Indexes
-- -----------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_guardian_invitations_inviter ON public.guardian_invitations (inviter_user_id, status);
CREATE INDEX IF NOT EXISTS idx_guardian_invitations_contact ON public.guardian_invitations (trusted_contact_id, status);
CREATE INDEX IF NOT EXISTS idx_guardian_invitations_token ON public.guardian_invitations (invitation_token);
CREATE INDEX IF NOT EXISTS idx_location_sharing_sessions_trip ON public.location_sharing_sessions (trip_id, is_active);
CREATE INDEX IF NOT EXISTS idx_location_sharing_sessions_guardian ON public.location_sharing_sessions (guardian_contact_id, is_active);
CREATE INDEX IF NOT EXISTS idx_guardian_acknowledgements_guardian ON public.guardian_acknowledgements (guardian_contact_id, status);
CREATE INDEX IF NOT EXISTS idx_guardian_acknowledgements_trip ON public.guardian_acknowledgements (trip_id, status);

-- -----------------------------------------------------------------------------
-- 5. Row Level Security
-- -----------------------------------------------------------------------------

ALTER TABLE public.guardian_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.location_sharing_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guardian_acknowledgements ENABLE ROW LEVEL SECURITY;

-- Guardian Invitations:
--   - Inviter (traveler) manages their own invitations (create/read/update/delete).
--   - Invitee (if a HerRoute user) can read invitations addressed to their trusted contacts.
CREATE POLICY guardian_invitations_inviter_manage ON public.guardian_invitations
  FOR ALL TO authenticated
  USING (auth.uid() = inviter_user_id)
  WITH CHECK (auth.uid() = inviter_user_id);

CREATE POLICY guardian_invitations_invitee_read ON public.guardian_invitations
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.trusted_contacts tc
      WHERE tc.id = public.guardian_invitations.trusted_contact_id
        AND tc.user_id = auth.uid()
    )
  );

-- Location Sharing Sessions:
--   - Traveler manages sessions for their trips (create/read/update/delete).
--   - Guardian can read active sessions where they are the guardian contact.
CREATE POLICY location_sharing_sessions_traveler_manage ON public.location_sharing_sessions
  FOR ALL TO authenticated
  USING (auth.uid() = traveler_user_id)
  WITH CHECK (auth.uid() = traveler_user_id);

CREATE POLICY location_sharing_sessions_guardian_read ON public.location_sharing_sessions
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.trusted_contacts tc
      WHERE tc.id = public.location_sharing_sessions.guardian_contact_id
        AND tc.user_id = auth.uid()
    )
  );

-- Guardian Acknowledgements:
--   - Guardian manages their own acknowledgements (update their own read/ack).
--   - Traveler can read acknowledgements for guardians on their trips.
CREATE POLICY guardian_acknowledgements_guardian_manage ON public.guardian_acknowledgements
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.trusted_contacts tc
      WHERE tc.id = public.guardian_acknowledgements.guardian_contact_id
        AND tc.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.trusted_contacts tc
      WHERE tc.id = public.guardian_acknowledgements.guardian_contact_id
        AND tc.user_id = auth.uid()
    )
  );

CREATE POLICY guardian_acknowledgements_traveler_read ON public.guardian_acknowledgements
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.trips t
      WHERE t.id = public.guardian_acknowledgements.trip_id
        AND t.user_id = auth.uid()
    )
  );

-- -----------------------------------------------------------------------------
-- Down migration (for rollback safety)
-- =============================================================================
