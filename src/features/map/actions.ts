"use server";

import { createClient } from "@/lib/supabase/server";
import { getCachedValue, setCachedValue } from "@/lib/cache/memory-cache";
import { calculateHaversineDistance } from "@/lib/geo/haversine";
import { VERIFIED_SAFETY_RESOURCES, VERIFIED_SAFETY_REPORTS } from "./seedData";
import type { ActionResult } from "@/types/actions";
import type { NearbyResource, NearbySafetyReport } from "./types";

/**
 * Validates coordinate bounding limits.
 */
function isValidCoordinate(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Fetches verified emergency safety resources (police, hospitals, help desks, transit hubs)
 * within a given radius in meters of the user's coordinate.
 */
export async function getNearbySafetyResources(
  lat: number,
  lng: number,
  radiusMeters: number = 10000
): Promise<ActionResult<NearbyResource[]>> {
  if (!isValidCoordinate(lat, lng)) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: "Invalid geographic coordinates provided.",
      },
    };
  }

  const boundedRadius = Math.min(Math.max(radiusMeters, 1000), 50000); // 1km - 50km
  const cacheKey = `map:res:${lat.toFixed(3)}:${lng.toFixed(3)}:${boundedRadius}`;
  const cached = getCachedValue<NearbyResource[]>(cacheKey);
  if (cached) {
    return { success: true, data: cached };
  }

  try {
    const supabase = await createClient();

    // Attempt PostGIS RPC query
    const { data, error } = await (supabase.rpc as any)("get_nearby_resources", {
      user_lat: lat,
      user_lng: lng,
      radius_meters: boundedRadius,
    });

    if (!error && Array.isArray(data) && data.length > 0) {
      const mapped: NearbyResource[] = data.map((item: any) => ({
        id: item.id,
        destinationId: item.destination_id,
        name: item.name,
        resourceType: item.resource_type,
        phonePrimary: item.phone_primary,
        phoneSecondary: item.phone_secondary,
        address: item.address,
        latitude: item.latitude,
        longitude: item.longitude,
        distanceMeters: Math.round(item.distance_meters),
        isOpen24x7: item.is_open_24x7,
        verifiedByTeam: item.verified_by_team,
      }));

      setCachedValue(cacheKey, mapped, 60_000);
      return { success: true, data: mapped };
    }
  } catch {
    // Fall through to resilient local calculation
  }

  // Resilient fallback with Haversine formula
  const calculated: NearbyResource[] = VERIFIED_SAFETY_RESOURCES.map((r) => {
    const dist = calculateHaversineDistance(lat, lng, r.latitude, r.longitude);
    return {
      ...r,
      distanceMeters: dist,
    };
  })
    .filter((r) => r.distanceMeters <= boundedRadius)
    .sort((a, b) => a.distanceMeters - b.distanceMeters);

  return {
    success: true,
    data: calculated,
  };
}

/**
 * Fetches verified community safety reports within a given radius.
 */
export async function getNearbySafetyReports(
  lat: number,
  lng: number,
  radiusMeters: number = 15000
): Promise<ActionResult<NearbySafetyReport[]>> {
  if (!isValidCoordinate(lat, lng)) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: "Invalid geographic coordinates provided.",
      },
    };
  }

  const boundedRadius = Math.min(Math.max(radiusMeters, 1000), 50000);

  try {
    const supabase = await createClient();

    const { data, error } = await (supabase.rpc as any)("get_nearby_safety_reports", {
      user_lat: lat,
      user_lng: lng,
      radius_meters: boundedRadius,
    });

    if (!error && Array.isArray(data) && data.length > 0) {
      const mapped: NearbySafetyReport[] = data.map((item: any) => ({
        id: item.id,
        category: item.category,
        severity: item.severity,
        title: item.title,
        description: item.description,
        latitude: item.latitude,
        longitude: item.longitude,
        distanceMeters: Math.round(item.distance_meters),
        isVerified: item.is_verified,
        createdAt: item.created_at,
      }));

      return { success: true, data: mapped };
    }
  } catch {
    // Fall through to resilient local calculation
  }

  const calculated: NearbySafetyReport[] = VERIFIED_SAFETY_REPORTS.map((r) => {
    const dist = calculateHaversineDistance(lat, lng, r.latitude, r.longitude);
    return {
      ...r,
      distanceMeters: dist,
    };
  })
    .filter((r) => r.distanceMeters <= boundedRadius)
    .sort((a, b) => a.distanceMeters - b.distanceMeters);

  return {
    success: true,
    data: calculated,
  };
}
