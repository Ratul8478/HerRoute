"use server";

import crypto from "crypto";
import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/auth/session";
import {
  createTripSchema,
  addStopSchema,
  updateTripStatusSchema,
  type CreateTripInput,
  type AddStopInput,
  type UpdateTripStatusInput,
} from "./schemas";
import { CURATED_DESTINATIONS } from "@/features/destinations/seedData";
import type { ActionResult } from "@/types/actions";
import type { Trip, TripStop, SharedTripView } from "./types";
import type { TripStatus } from "@/types/database.types";

// In-memory fallback stores
let mockTripsStore: Trip[] = [];
let mockStopsStore: TripStop[] = [];

export async function getTripOwner(tripId: string): Promise<string | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("trips").select("user_id").eq("id", tripId).single();
    if (data?.user_id) return data.user_id;
  } catch {
    // Fallback
  }
  const found = mockTripsStore.find((t) => t.id === tripId);
  return found?.userId || null;
}

function generateShareToken(): string {
  return crypto.randomBytes(24).toString("hex");
}

export async function getTrips(): Promise<ActionResult<Trip[]>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to view your trips.",
      },
    };
  }

  try {
    const supabase = await createClient();
    const { data: tripsData, error: tripsError } = await supabase
      .from("trips")
      .select("*")
      .eq("user_id", user.id)
      .order("start_date", { ascending: false });

    if (!tripsError && tripsData) {
      const tripIds = tripsData.map((t) => t.id);

      const { data: stopsData } = await supabase
        .from("trip_stops")
        .select("*")
        .in("trip_id", tripIds)
        .order("stop_order", { ascending: true });

      const mapped: Trip[] = tripsData.map((t) => {
        const dest = CURATED_DESTINATIONS.find((d) => d.id === t.destination_id);
        const stops = (stopsData || [])
          .filter((s) => s.trip_id === t.id)
          .map((s) => ({
            id: s.id,
            tripId: s.trip_id,
            stopOrder: s.stop_order,
            name: s.name,
            arrivalTime: s.arrival_time,
            departureTime: s.departure_time,
          }));

        return {
          id: t.id,
          userId: t.user_id,
          destinationId: t.destination_id,
          destinationName: dest ? dest.name : undefined,
          title: t.title,
          startDate: t.start_date,
          endDate: t.end_date,
          status: t.status,
          shareToken: t.share_token,
          notes: t.notes,
          stops,
          createdAt: t.created_at,
          updatedAt: t.updated_at,
        };
      });

      return { success: true, data: mapped };
    }
  } catch {
    // Fall back to mock
  }

  const userTrips = mockTripsStore.filter((t) => t.userId === user.id);
  return { success: true, data: userTrips };
}

export async function getTripById(tripId: string): Promise<ActionResult<Trip>> {
  if (!tripId) {
    return { success: false, error: { code: "VALIDATION_FAILED", message: "Trip ID is required." } };
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return {
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Please sign in to view trip details." },
    };
  }

  try {
    const supabase = await createClient();
    const { data: tripData, error: tripError } = await supabase
      .from("trips")
      .select("*")
      .eq("id", tripId)
      .eq("user_id", user.id)
      .single();

    if (!tripError && tripData) {
      const { data: stopsData } = await supabase
        .from("trip_stops")
        .select("*")
        .eq("trip_id", tripId)
        .order("stop_order", { ascending: true });

      const dest = CURATED_DESTINATIONS.find((d) => d.id === tripData.destination_id);
      const stops: TripStop[] = (stopsData || []).map((s) => ({
        id: s.id,
        tripId: s.trip_id,
        stopOrder: s.stop_order,
        name: s.name,
        arrivalTime: s.arrival_time,
        departureTime: s.departure_time,
      }));

      const trip: Trip = {
        id: tripData.id,
        userId: tripData.user_id,
        destinationId: tripData.destination_id,
        destinationName: dest ? dest.name : undefined,
        title: tripData.title,
        startDate: tripData.start_date,
        endDate: tripData.end_date,
        status: tripData.status,
        shareToken: tripData.share_token,
        notes: tripData.notes,
        stops,
        createdAt: tripData.created_at,
        updatedAt: tripData.updated_at,
      };

      return { success: true, data: trip };
    }
  } catch {
    // Fallback
  }

  const found = mockTripsStore.find((t) => t.id === tripId);
  if (!found) {
    return { success: false, error: { code: "NOT_FOUND", message: "Trip not found." } };
  }
  if (found.userId !== user.id) {
    return {
      success: false,
      error: { code: "UNAUTHORIZED", message: "You are not authorized to view this trip." },
    };
  }
  return { success: true, data: found };
}

export async function createTrip(input: CreateTripInput): Promise<ActionResult<Trip>> {
  const parsed = createTripSchema.safeParse(input);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message || "Validation failed";
    return { success: false, error: { code: "VALIDATION_FAILED", message: msg } };
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return {
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Please sign in to create trips." },
    };
  }

  const shareToken = generateShareToken();

  try {
    const supabase = await createClient();
    const { data: tripData, error: tripError } = await supabase
      .from("trips")
      .insert({
        user_id: user.id,
        destination_id: parsed.data.destinationId || null,
        title: parsed.data.title,
        start_date: parsed.data.startDate,
        end_date: parsed.data.endDate,
        status: "planned",
        share_token: shareToken,
        notes: parsed.data.notes || null,
      })
      .select()
      .single();

    if (!tripError && tripData) {
      const dest = CURATED_DESTINATIONS.find((d) => d.id === tripData.destination_id);
      const createdTrip: Trip = {
        id: tripData.id,
        userId: tripData.user_id,
        destinationId: tripData.destination_id,
        destinationName: dest ? dest.name : undefined,
        title: tripData.title,
        startDate: tripData.start_date,
        endDate: tripData.end_date,
        status: tripData.status,
        shareToken: tripData.share_token,
        notes: tripData.notes,
        stops: [],
        createdAt: tripData.created_at,
        updatedAt: tripData.updated_at,
      };

      return { success: true, data: createdTrip };
    }
  } catch {
    // Fallback
  }

  const dest = CURATED_DESTINATIONS.find((d) => d.id === parsed.data.destinationId);
  const fallbackTrip: Trip = {
    id: `trip-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    userId: user.id,
    destinationId: parsed.data.destinationId || null,
    destinationName: dest ? dest.name : "Custom Route",
    title: parsed.data.title,
    startDate: parsed.data.startDate,
    endDate: parsed.data.endDate,
    status: "planned",
    shareToken,
    notes: parsed.data.notes || null,
    stops: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  mockTripsStore.unshift(fallbackTrip);
  return { success: true, data: fallbackTrip };
}

export async function updateTripStatus(
  tripId: string,
  input: UpdateTripStatusInput
): Promise<ActionResult<{ status: TripStatus }>> {
  const parsed = updateTripStatusSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: { code: "VALIDATION_FAILED", message: "Invalid trip status specified." },
    };
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return {
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Please sign in to update trip status." },
    };
  }

  try {
    const supabase = await createClient();
    const { data: trip } = await supabase
      .from("trips")
      .select("id")
      .eq("id", tripId)
      .eq("user_id", user.id)
      .single();

    if (trip) {
      const { error } = await supabase
        .from("trips")
        .update({ status: parsed.data.status, updated_at: new Date().toISOString() })
        .eq("id", tripId)
        .eq("user_id", user.id);

      if (!error) {
        return { success: true, data: { status: parsed.data.status } };
      }
    }
  } catch {
    // Fallback
  }

  const trip = mockTripsStore.find((t) => t.id === tripId);
  if (!trip) {
    return { success: false, error: { code: "NOT_FOUND", message: "Trip not found." } };
  }
  if (trip.userId !== user.id) {
    return {
      success: false,
      error: { code: "UNAUTHORIZED", message: "You are not authorized to update this trip." },
    };
  }

  trip.status = parsed.data.status;
  trip.updatedAt = new Date().toISOString();
  return { success: true, data: { status: parsed.data.status } };
}

export async function addTripStop(
  tripId: string,
  input: AddStopInput
): Promise<ActionResult<TripStop>> {
  const parsed = addStopSchema.safeParse(input);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message || "Validation failed";
    return { success: false, error: { code: "VALIDATION_FAILED", message: msg } };
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return {
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Please sign in to add stops." },
    };
  }

  try {
    const supabase = await createClient();
    // Enforce trip ownership before inserting stop
    const { data: trip } = await supabase
      .from("trips")
      .select("id")
      .eq("id", tripId)
      .eq("user_id", user.id)
      .single();

    if (!trip) {
      return {
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "You are not authorized to modify stops for this trip.",
        },
      };
    }

    // Find current max stop order
    const { data: stops } = await supabase
      .from("trip_stops")
      .select("stop_order")
      .eq("trip_id", tripId)
      .order("stop_order", { ascending: false })
      .limit(1);

    const nextOrder = (stops && stops[0] ? stops[0].stop_order : 0) + 1;

    const { data: createdStop, error } = await supabase
      .from("trip_stops")
      .insert({
        trip_id: tripId,
        stop_order: nextOrder,
        name: parsed.data.name,
        arrival_time: parsed.data.arrivalTime || null,
        departure_time: parsed.data.departureTime || null,
      })
      .select()
      .single();

    if (!error && createdStop) {
      return {
        success: true,
        data: {
          id: createdStop.id,
          tripId: createdStop.trip_id,
          stopOrder: createdStop.stop_order,
          name: createdStop.name,
          arrivalTime: createdStop.arrival_time,
          departureTime: createdStop.departure_time,
        },
      };
    }
  } catch {
    // Fallback
  }

  const trip = mockTripsStore.find((t) => t.id === tripId);
  if (!trip) {
    return { success: false, error: { code: "NOT_FOUND", message: "Trip not found." } };
  }
  if (trip.userId !== user.id) {
    return {
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "You are not authorized to modify stops for this trip.",
      },
    };
  }

  const nextOrder = trip.stops.length + 1;
  const fallbackStop: TripStop = {
    id: `stop-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    tripId,
    stopOrder: nextOrder,
    name: parsed.data.name,
    arrivalTime: parsed.data.arrivalTime || null,
    departureTime: parsed.data.departureTime || null,
  };

  trip.stops.push(fallbackStop);
  mockStopsStore.push(fallbackStop);

  return { success: true, data: fallbackStop };
}

export async function deleteTripStop(stopId: string): Promise<ActionResult<{ id: string }>> {
  if (!stopId) {
    return { success: false, error: { code: "VALIDATION_FAILED", message: "Stop ID is required." } };
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return {
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Please sign in to delete trip stops." },
    };
  }

  try {
    const supabase = await createClient();
    // Enforce object-level authorization: ensure target stop belongs to a trip owned by caller
    const { data: stopData } = await supabase
      .from("trip_stops")
      .select("id, trip_id")
      .eq("id", stopId)
      .single();

    if (stopData) {
      const { data: trip } = await supabase
        .from("trips")
        .select("id")
        .eq("id", stopData.trip_id)
        .eq("user_id", user.id)
        .single();

      if (trip) {
        await supabase.from("trip_stops").delete().eq("id", stopId);
        return { success: true, data: { id: stopId } };
      } else {
        return {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "You are not authorized to delete stops from this trip.",
          },
        };
      }
    }
  } catch {
    // Fallback
  }

  const tripContainingStop = mockTripsStore.find((t) => t.stops.some((s) => s.id === stopId));
  if (tripContainingStop && tripContainingStop.userId !== user.id) {
    return {
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "You are not authorized to delete stops from this trip.",
      },
    };
  }

  mockTripsStore.forEach((t) => {
    t.stops = t.stops.filter((s) => s.id !== stopId);
  });
  mockStopsStore = mockStopsStore.filter((s) => s.id !== stopId);

  return { success: true, data: { id: stopId } };
}

/**
 * Public Family Tracking Action for /share/[token]
 * Does NOT require authentication. Reads scoped trip information safely.
 */
export async function getSharedTripByToken(
  shareToken: string
): Promise<ActionResult<SharedTripView>> {
  if (!shareToken || shareToken.trim().length === 0) {
    return { success: false, error: { code: "VALIDATION_FAILED", message: "Invalid share token." } };
  }

  try {
    const supabase = await createClient();

    const { data: tripData, error: tripError } = await supabase
      .from("trips")
      .select("id, title, start_date, end_date, status, notes, destination_id, user_id")
      .eq("share_token", shareToken)
      .single();

    if (!tripError && tripData) {
      const [profileRes, stopsRes] = await Promise.all([
        supabase.from("profiles").select("display_name").eq("id", tripData.user_id).single(),
        supabase.from("trip_stops").select("*").eq("trip_id", tripData.id).order("stop_order", { ascending: true }),
      ]);

      const dest = CURATED_DESTINATIONS.find((d) => d.id === tripData.destination_id);
      const travelerName = profileRes.data?.display_name || "Solo Traveler";

      const stops: TripStop[] = (stopsRes.data || []).map((s) => ({
        id: s.id,
        tripId: s.trip_id,
        stopOrder: s.stop_order,
        name: s.name,
        arrivalTime: s.arrival_time,
        departureTime: s.departure_time,
      }));

      const hotlines = dest
        ? dest.emergencyContacts.map((c) => ({ name: c.name, number: c.number }))
        : [
            { name: "National Emergency Service", number: "112" },
            { name: "National Women Helpline", number: "1090" },
          ];

      return {
        success: true,
        data: {
          tripTitle: tripData.title,
          travelerDisplayName: travelerName,
          destinationName: dest ? dest.name : "India Tour",
          destinationState: dest ? dest.state : "India",
          startDate: tripData.start_date,
          endDate: tripData.end_date,
          status: tripData.status,
          stops,
          notes: tripData.notes,
          emergencyHotlines: hotlines,
          verifiedAt: new Date().toISOString(),
        },
      };
    }
  } catch {
    // Fallback to mock
  }

  const found = mockTripsStore.find((t) => t.shareToken === shareToken);
  if (found) {
    const dest = CURATED_DESTINATIONS.find((d) => d.id === found.destinationId);
    return {
      success: true,
      data: {
        tripTitle: found.title,
        travelerDisplayName: "Solo Traveler",
        destinationName: dest ? dest.name : "Jaipur",
        destinationState: dest ? dest.state : "Rajasthan",
        startDate: found.startDate,
        endDate: found.endDate,
        status: found.status,
        stops: found.stops,
        notes: found.notes,
        emergencyHotlines: [
          { name: "Jaipur Police Emergency", number: "112" },
          { name: "Women Power Line", number: "1090" },
        ],
        verifiedAt: new Date().toISOString(),
      },
    };
  }

  return {
    success: false,
    error: {
      code: "NOT_FOUND",
      message: "The shared trip link is invalid or has expired.",
    },
  };
}

export async function __resetMockTrips(): Promise<void> {
  mockTripsStore = [];
  mockStopsStore = [];
}
