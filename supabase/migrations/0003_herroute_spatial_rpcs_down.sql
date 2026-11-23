-- =============================================================================
-- Rollback Migration: 0003_herroute_spatial_rpcs_down.sql
-- =============================================================================

DROP FUNCTION IF EXISTS public.get_nearby_safety_reports(double precision, double precision, double precision);
DROP FUNCTION IF EXISTS public.get_nearby_resources(double precision, double precision, double precision);
