"use server";

import { createClient } from "@/lib/supabase/server";
import { getCachedValue, setCachedValue } from "@/lib/cache/memory-cache";
import { calculateHaversineDistance } from "@/lib/geo/haversine";
import { z } from "zod";
import {
  VERIFIED_PUBLIC_TRANSPORT_STOPS,
  VERIFIED_SAFETY_REPORTS,
  VERIFIED_SAFETY_RESOURCES,
  VERIFIED_STREET_LIGHTING,
} from "./seedData";
import { nearbyMapQuerySchema } from "./schemas";
import type { ActionResult } from "@/types/actions";
import type {
  ConfidenceLevel,
  InformationFreshness,
  NearbyResource,
  NearbySafetyReport,
  PublicTransportStop,
  StreetLightInfo,
} from "./types";

const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Validates and bounds shared map proximity query inputs using zod, then
 * clamps the radius to the 1km - 50km window used across all map actions.
 */
function validateMapInputs(
  lat: number,
  lng: number,
  radiusMeters: number
): ActionResult<{
  latitude: number;
  longitude: number;
  boundedRadius: number;
}> {
  const parsed = nearbyMapQuerySchema.safeParse({
    latitude: lat,
    longitude: lng,
    radiusMeters,
  });

  if (!parsed.success) {
    const first = parsed.error.errors[0];
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: first?.message ?? "Invalid geographic coordinates provided.",
      },
    };
  }

  const boundedRadius = Math.min(Math.max(parsed.data.radiusMeters, 1000), 50000); // 1km - 50km
  return {
    success: true,
    data: {
      latitude: parsed.data.latitude,
      longitude: parsed.data.longitude,
      boundedRadius,
    },
  };
}

/**
 * How recently the underlying information was observed. Derived from the
 * record timestamp so callers never mistake stale intelligence for current
 * ground truth.
 */
export async function computeInformationFreshness(
  timestamp: string
): Promise<InformationFreshness> {
  const days = (Date.now() - new Date(timestamp).getTime()) / MS_PER_DAY;
  if (days < 1) return "fresh";
  if (days < 7) return "recent";
  if (days < 30) return "stale";
  return "outdated";
}

/**
 * Confidence in a report's accuracy. Verified reports are high confidence;
 * unverified reports gain confidence only when multiple sources corroborate.
 * Never implies an area is "safe" or "dangerous".
 */
export async function computeConfidenceLevel(
  isVerified: boolean,
  sourceCount?: number
): Promise<ConfidenceLevel> {
  if (isVerified) return "high";
  if (sourceCount !== undefined && sourceCount >= 3) return "medium";
  return "low";
}

/**
 * Enriches a raw safety report row with the information-freshness and
 * confidence fields required by the Smart Safety Map spec. Applied identically
 * for the PostGIS path and the Haversine fallback so both paths agree.
 */
export async function enrichSafetyReport(item: {
  createdAt: string;
  isVerified: boolean;
  sourceCount?: number;
}): Promise<{
  informationFreshness: InformationFreshness;
  confidenceLevel: ConfidenceLevel;
  sourceCount?: number;
}> {
  return {
    informationFreshness: await computeInformationFreshness(item.createdAt),
    confidenceLevel: await computeConfidenceLevel(item.isVerified, item.sourceCount),
    sourceCount: item.sourceCount,
  };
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
    const { data, error } = await supabase.rpc("get_nearby_resources", {
      user_lat: lat,
      user_lng: lng,
      radius_meters: boundedRadius,
    });

    if (!error && Array.isArray(data) && data.length > 0) {
      const mapped: NearbyResource[] = data.map((item) => ({
        id: item.id,
        destinationId: (item as any).destination_id,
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
 * Validates coordinate bounding limits (kept for the pre-existing actions
 * that still use manual validation).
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
 * Fetches verified community safety reports within a given radius.
 * Every returned report carries category, date/time (createdAt),
 * verification status, information freshness and confidence level.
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

    const { data, error } = await supabase.rpc("get_nearby_safety_reports", {
      user_lat: lat,
      user_lng: lng,
      radius_meters: boundedRadius,
    });

    if (!error && Array.isArray(data) && data.length > 0) {
      const mapped: NearbySafetyReport[] = await Promise.all(
        data.map(async (item) => ({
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
          ...(await enrichSafetyReport({
            createdAt: item.created_at,
            isVerified: item.is_verified,
          })),
        }))
      );

      return { success: true, data: mapped };
    }
  } catch {
    // Fall through to resilient local calculation
  }

  const calculated: NearbySafetyReport[] = await Promise.all(
    VERIFIED_SAFETY_REPORTS.map(async (r) => {
      const dist = calculateHaversineDistance(lat, lng, r.latitude, r.longitude);
      return {
        ...r,
        distanceMeters: dist,
        ...(await enrichSafetyReport({
          createdAt: r.createdAt,
          isVerified: r.isVerified,
        })),
      };
    })
  );

  return {
    success: true,
    data: calculated,
  };
}

/**
 * Fetches verified street lighting near the user's coordinate.
 * Returns verified points only; unverified lighting is never presented as fact.
 */
export async function getNearbyStreetLighting(
  lat: number,
  lng: number,
  radiusMeters: number = 10000
): Promise<ActionResult<StreetLightInfo[]>> {
  const validation = validateMapInputs(lat, lng, radiusMeters);
  if (!validation.success) return validation;
  const { latitude, longitude, boundedRadius } = validation.data;

  const cacheKey = `map:light:${latitude.toFixed(3)}:${longitude.toFixed(3)}:${boundedRadius}`;
  const cached = getCachedValue<StreetLightInfo[]>(cacheKey);
  if (cached) {
    return { success: true, data: cached };
  }

  try {
    const supabase = await createClient();

    const { data, error } = await supabase.rpc("get_nearby_street_lighting", {
      user_lat: latitude,
      user_lng: longitude,
      radius_meters: boundedRadius,
    });

    if (!error && Array.isArray(data) && data.length > 0) {
      const mapped: StreetLightInfo[] = data.map((item) => ({
        id: item.id,
        destinationId: (item as any).destination_id,
        poleId: item.pole_id,
        status: item.status as StreetLightInfo["status"],
        brightnessLevel: item.brightness_level as StreetLightInfo["brightnessLevel"],
        latitude: item.latitude,
        longitude: item.longitude,
        distanceMeters: Math.round(item.distance_meters),
        lastVerifiedAt: item.last_verified_at,
        verifiedByTeam: item.verified_by_team,
        source: item.source,
        notes: item.notes,
      }));

      setCachedValue(cacheKey, mapped, 60_000);
      return { success: true, data: mapped };
    }
  } catch {
    // Fall through to resilient local calculation
  }

  // Resilient fallback with Haversine formula
  const calculated: StreetLightInfo[] = VERIFIED_STREET_LIGHTING.map((l) => {
    const dist = calculateHaversineDistance(latitude, longitude, l.latitude, l.longitude);
    return {
      ...l,
      distanceMeters: dist,
    };
  })
    .filter((l) => l.distanceMeters <= boundedRadius)
    .sort((a, b) => a.distanceMeters - b.distanceMeters);

  return {
    success: true,
    data: calculated,
  };
}

/**
 * Fetches verified public transport stops near the user's coordinate.
 * Returns verified stops only; unverified stops are never presented as fact.
 */
export async function getNearbyPublicTransportStops(
  lat: number,
  lng: number,
  radiusMeters: number = 10000
): Promise<ActionResult<PublicTransportStop[]>> {
  const validation = validateMapInputs(lat, lng, radiusMeters);
  if (!validation.success) return validation;
  const { latitude, longitude, boundedRadius } = validation.data;

  const cacheKey = `map:transit:${latitude.toFixed(3)}:${longitude.toFixed(3)}:${boundedRadius}`;
  const cached = getCachedValue<PublicTransportStop[]>(cacheKey);
  if (cached) {
    return { success: true, data: cached };
  }

  try {
    const supabase = await createClient();

    const { data, error } = await supabase.rpc("get_nearby_public_transport_stops", {
      user_lat: latitude,
      user_lng: longitude,
      radius_meters: boundedRadius,
    });

    if (!error && Array.isArray(data) && data.length > 0) {
      const mapped: PublicTransportStop[] = data.map((item) => ({
        id: item.id,
        destinationId: (item as any).destination_id,
        stopName: item.stop_name,
        transportMode: item.transport_mode as PublicTransportStop["transportMode"],
        routes: Array.isArray(item.routes) ? item.routes : [],
        operator: item.operator,
        servesNightService: item.serves_night_service,
        latitude: item.latitude,
        longitude: item.longitude,
        distanceMeters: Math.round(item.distance_meters),
        lastVerifiedAt: item.last_verified_at,
        verifiedByTeam: item.verified_by_team,
        source: item.source,
      }));

      setCachedValue(cacheKey, mapped, 60_000);
      return { success: true, data: mapped };
    }
  } catch {
    // Fall through to resilient local calculation
  }

  // Resilient fallback with Haversine formula
  const calculated: PublicTransportStop[] = VERIFIED_PUBLIC_TRANSPORT_STOPS.map((s) => {
    const dist = calculateHaversineDistance(latitude, longitude, s.latitude, s.longitude);
    return {
      ...s,
      distanceMeters: dist,
    };
  })
    .filter((s) => s.distanceMeters <= boundedRadius)
    .sort((a, b) => a.distanceMeters - b.distanceMeters);

  return {
    success: true,
    data: calculated,
  };
}
