-- =============================================================================
-- HerRoute — Rollback Migration 0002
-- Reverses 0002_herroute_core_schema.sql cleanly
-- =============================================================================

DROP TABLE IF EXISTS public.deletion_requests CASCADE;
DROP TABLE IF EXISTS public.subscriptions CASCADE;
DROP TABLE IF EXISTS public.audit_logs CASCADE;
DROP TABLE IF EXISTS public.notifications CASCADE;
DROP TABLE IF EXISTS public.trip_checkins CASCADE;
DROP TABLE IF EXISTS public.trip_shares CASCADE;
DROP TABLE IF EXISTS public.trusted_contacts CASCADE;
DROP TABLE IF EXISTS public.trip_stops CASCADE;
DROP TABLE IF EXISTS public.trips CASCADE;
DROP TABLE IF EXISTS public.resource_sources CASCADE;
DROP TABLE IF EXISTS public.local_resources CASCADE;
DROP TABLE IF EXISTS public.moderation_actions CASCADE;
DROP TABLE IF EXISTS public.report_flags CASCADE;
DROP TABLE IF EXISTS public.report_evidence CASCADE;
DROP TABLE IF EXISTS public.safety_reports CASCADE;
DROP TABLE IF EXISTS public.destination_sources CASCADE;
DROP TABLE IF EXISTS public.destinations CASCADE;
DROP TABLE IF EXISTS public.user_roles CASCADE;
DROP TABLE IF EXISTS public.user_consents CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
