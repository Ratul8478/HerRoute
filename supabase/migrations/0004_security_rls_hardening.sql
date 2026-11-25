-- =============================================================================
-- Migration: 0004_security_rls_hardening.sql
-- Description: Closes RLS data exposure policies, locks view security invoker,
--   pins search_path on SECURITY DEFINER RPCs, and adds token-scoped trip RPC.
-- =============================================================================

-- 1. Restrict profiles table so anonymous/other users cannot dump emergency_bio or phone_hash
DROP POLICY IF EXISTS profiles_public_select ON public.profiles;

DROP POLICY IF EXISTS profiles_self_select ON public.profiles;
CREATE POLICY profiles_self_select ON public.profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id);

-- 2. Close legacy permissive safety_reports read policy from 0001
DROP POLICY IF EXISTS safety_reports_auth_read ON public.safety_reports;

-- 3. Drop legacy RLS-bypassing view or convert to invoker security
DROP VIEW IF EXISTS public.shared_trips_public;

-- 4. Pin immutable search_path on SECURITY DEFINER spatial RPCs (CWE-426)
ALTER FUNCTION public.get_nearby_resources(double precision, double precision, double precision)
  SET search_path = public, extensions, pg_temp;

ALTER FUNCTION public.get_nearby_safety_reports(double precision, double precision, double precision)
  SET search_path = public, extensions, pg_temp;

-- 5. Safe token-scoped RPC for /share/[token] family view without opening trips table RLS
CREATE OR REPLACE FUNCTION public.get_shared_trip_by_token(
  p_share_token text
)
RETURNS TABLE (
  id uuid,
  title text,
  start_date date,
  end_date date,
  status text,
  notes text,
  destination_id uuid,
  traveler_display_name text,
  stops jsonb
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT
    t.id,
    t.title,
    t.start_date,
    t.end_date,
    t.status,
    t.notes,
    t.destination_id,
    COALESCE(p.display_name, 'Solo Traveler') AS traveler_display_name,
    COALESCE(
      (
        SELECT jsonb_agg(
          jsonb_build_object(
            'id', s.id,
            'tripId', s.trip_id,
            'stopOrder', s.stop_order,
            'name', s.name,
            'arrivalTime', s.arrival_time,
            'departureTime', s.departure_time
          )
          ORDER BY s.stop_order ASC
        )
        FROM public.trip_stops s
        WHERE s.trip_id = t.id
      ),
      '[]'::jsonb
    ) AS stops
  FROM public.trips t
  LEFT JOIN public.profiles p ON p.id = t.user_id
  WHERE length(p_share_token) >= 32
    AND t.share_token = p_share_token
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_shared_trip_by_token(text) TO anon, authenticated;

-- 6. Protect immutable audit logs from updates or deletes
DROP POLICY IF EXISTS audit_logs_no_update ON public.audit_logs;
CREATE POLICY audit_logs_no_update ON public.audit_logs
  FOR UPDATE TO authenticated
  USING (false);

DROP POLICY IF EXISTS audit_logs_no_delete ON public.audit_logs;
CREATE POLICY audit_logs_no_delete ON public.audit_logs
  FOR DELETE TO authenticated
  USING (false);
