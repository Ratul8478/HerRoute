-- =============================================================================
-- Migration: 0003_herroute_spatial_rpcs.sql
-- Description: PostGIS Spatial RPC Functions for High-Performance Proximity Queries
-- =============================================================================

-- 1. Get Nearby Verified Safety Resources (Police, Hospitals, Help Desks)
CREATE OR REPLACE FUNCTION public.get_nearby_resources(
  user_lat double precision,
  user_lng double precision,
  radius_meters double precision DEFAULT 5000
)
RETURNS TABLE (
  id uuid,
  destination_id uuid,
  name text,
  resource_type resource_type,
  phone_primary text,
  phone_secondary text,
  address text,
  latitude double precision,
  longitude double precision,
  distance_meters double precision,
  is_open_24x7 boolean,
  verified_by_team boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT
    r.id,
    r.destination_id,
    r.name,
    r.resource_type,
    r.phone_primary,
    r.phone_secondary,
    r.address,
    ST_Y(r.coordinates::geometry) AS latitude,
    ST_X(r.coordinates::geometry) AS longitude,
    ST_Distance(r.coordinates, ST_SetSRID(ST_MakePoint(user_lng, user_lat), 4326)::geography) AS distance_meters,
    r.is_open_24x7,
    r.verified_by_team
  FROM public.local_resources r
  WHERE r.verified_by_team = true
    AND ST_DWithin(r.coordinates, ST_SetSRID(ST_MakePoint(user_lng, user_lat), 4326)::geography, radius_meters)
  ORDER BY distance_meters ASC
  LIMIT 50;
$$;

-- 2. Get Nearby Community Safety Reports (Approved only)
CREATE OR REPLACE FUNCTION public.get_nearby_safety_reports(
  user_lat double precision,
  user_lng double precision,
  radius_meters double precision DEFAULT 10000
)
RETURNS TABLE (
  id uuid,
  category safety_category,
  severity integer,
  title text,
  description text,
  latitude double precision,
  longitude double precision,
  distance_meters double precision,
  is_verified boolean,
  created_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT
    s.id,
    s.category,
    s.severity,
    s.title,
    s.description,
    ST_Y(s.coordinates::geometry) AS latitude,
    ST_X(s.coordinates::geometry) AS longitude,
    ST_Distance(s.coordinates, ST_SetSRID(ST_MakePoint(user_lng, user_lat), 4326)::geography) AS distance_meters,
    s.is_verified,
    s.created_at
  FROM public.safety_reports s
  WHERE s.status = 'approved'
    AND ST_DWithin(s.coordinates, ST_SetSRID(ST_MakePoint(user_lng, user_lat), 4326)::geography, radius_meters)
  ORDER BY distance_meters ASC
  LIMIT 50;
$$;

GRANT EXECUTE ON FUNCTION public.get_nearby_resources(double precision, double precision, double precision) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_nearby_safety_reports(double precision, double precision, double precision) TO anon, authenticated;
