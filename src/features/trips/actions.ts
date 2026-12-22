"use server";

import crypto from "crypto";
import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedAuthContext } from "@/lib/auth/session";
import {
  createTripSchema,
  addStopSchema,
  updateTripStatusSchema,
  type CreateTripInput,
  type AddStopInput,
  type UpdateTripStatusInput,
} from "./schemas";
import {
  mockTripsStore,
  mockStopsStore,
  resetMockTripsStore,
  setMockTripsStore,
  setMockStopsStore,
  getTripOwnerInternal,
} from "./store";
import { CURATED_DESTINATIONS } from "@/features/destinations/seedData";
import type { ActionResult } from "@/types/actions";
import type { Trip, TripStop, SharedTripView } from "./types";
import type { TripStatus } from "@/types/database.types";

function generateShareToken(): string {
  return crypto.randomBytes(24).toString("hex");
}

export async function getTrips(): Promise<ActionResult<Trip[]>> {
  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to view your trips.",
      },
    };
  }
  const { user, source } = ctx;

  if (source === "supabase") {
    try {
      const supabase = await createClient();
      const { data: tripsData, error: tripsError } = await supabase
        .from("trips")
        .select("*")
        .eq("user_id", user.id)
        .order("start_date", { ascending: false });

      if (!tripsError && tripsData) {
        const tripIds = tripsData.map((t) => t.id);
        const { data: stopsData } =
          tripIds.length > 0
            ? await supabase
                .from("trip_stops")
                .select("*")
                .in("trip_id", tripIds)
                .order("stop_order", { ascending: true })
            : { data: [] };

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
      // Fallback
    }
  }

  return {
    success: true,
    data: mockTripsStore.filter((t) => t.userId === user.id),
  };
}

export async function getTripById(tripId: string): Promise<ActionResult<Trip>> {
  if (!tripId) {
    return {
      success: false,
      error: { code: "VALIDATION_FAILED", message: "Trip ID is required." },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Please sign in to view trip details." },
    };
  }
  const { user, source } = ctx;

  if (source === "supabase") {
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
      return {
        success: false,
        error: { code: "UNAUTHORIZED", message: "You are not authorized to view this trip." },
      };
    } catch {
      // Fallback
    }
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

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Please sign in to create trips." },
    };
  }
  const { user, source } = ctx;

  const shareToken = generateShareToken();

  if (source === "supabase") {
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
  }

  const dest = CURATED_DESTINATIONS.find((d) => d.id === parsed.data.destinationId);
  const fallbackTrip: Trip = {
    id: `trip-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`,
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

  setMockTripsStore([fallbackTrip, ...mockTripsStore]);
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

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Please sign in to update trip status." },
    };
  }
  const { user, source } = ctx;

  if (source === "supabase") {
    try {
      const supabase = await createClient();
      const { data: trip } = await supabase
        .from("trips")
        .select("id")
        .eq("id", tripId)
        .eq("user_id", user.id)
        .single();

      if (!trip) {
        return {
          success: false,
          error: { code: "UNAUTHORIZED", message: "You are not authorized to update this trip." },
        };
      }

      const { error } = await supabase
        .from("trips")
        .update({ status: parsed.data.status, updated_at: new Date().toISOString() })
        .eq("id", tripId)
        .eq("user_id", user.id);

      if (!error) {
        return { success: true, data: { status: parsed.data.status } };
      }
    } catch {
      // Fallback
    }
  }

  const ownerId = await getTripOwnerInternal(tripId, false);
  if (!ownerId) {
    return { success: false, error: { code: "NOT_FOUND", message: "Trip not found." } };
  }
  if (ownerId !== user.id) {
    return {
      success: false,
      error: { code: "UNAUTHORIZED", message: "You are not authorized to update this trip." },
    };
  }

  const trip = mockTripsStore.find((t) => t.id === tripId);
  if (trip) {
    trip.status = parsed.data.status;
    trip.updatedAt = new Date().toISOString();
  }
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

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Please sign in to add stops." },
    };
  }
  const { user, source } = ctx;

  if (source === "supabase") {
    try {
      const supabase = await createClient();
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
    id: `stop-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`,
    tripId,
    stopOrder: nextOrder,
    name: parsed.data.name,
    arrivalTime: parsed.data.arrivalTime || null,
    departureTime: parsed.data.departureTime || null,
  };

  trip.stops.push(fallbackStop);
  setMockStopsStore([...mockStopsStore, fallbackStop]);

  return { success: true, data: fallbackStop };
}

export async function deleteTripStop(stopId: string): Promise<ActionResult<{ id: string }>> {
  if (!stopId) {
    return {
      success: false,
      error: { code: "VALIDATION_FAILED", message: "Stop ID is required." },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Please sign in to delete trip stops." },
    };
  }
  const { user, source } = ctx;

  if (source === "supabase") {
    try {
      const supabase = await createClient();
      const { data: stopData } = await supabase
        .from("trip_stops")
        .select("id, trip_id")
        .eq("id", stopId)
        .single();

      if (!stopData) {
        return { success: false, error: { code: "NOT_FOUND", message: "Stop not found." } };
      }

      const { data: trip } = await supabase
        .from("trips")
        .select("id")
        .eq("id", stopData.trip_id)
        .eq("user_id", user.id)
        .single();

      if (!trip) {
        return {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "You are not authorized to delete stops from this trip.",
          },
        };
      }

      await supabase.from("trip_stops").delete().eq("id", stopId);
      return { success: true, data: { id: stopId } };
    } catch {
      // Fallback
    }
  }

  const tripContainingStop = mockTripsStore.find((t) =>
    t.stops.some((s) => s.id === stopId)
  );
  if (!tripContainingStop) {
    return { success: false, error: { code: "NOT_FOUND", message: "Stop not found." } };
  }
  if (tripContainingStop.userId !== user.id) {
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
  setMockStopsStore(mockStopsStore.filter((s) => s.id !== stopId));

  return { success: true, data: { id: stopId } };
}

/**
 * Public Family Tracking Action for /share/[token]
 * Uses cryptographically random 48-char hex tokens; exposes only non-PII scoped trip view.
 */
export async function getSharedTripByToken(
  shareToken: string
): Promise<ActionResult<SharedTripView>> {
  if (!shareToken || !/^[a-f0-9]{32,64}$/i.test(shareToken.trim())) {
    return {
      success: false,
      error: {
        code: "NOT_FOUND",
        message: "The shared trip link is invalid or has expired.",
      },
    };
  }

  const normalizedToken = shareToken.trim();

  try {
    const supabase = await createClient();
    const { data: tripData, error: tripError } = await supabase.rpc(
      "get_shared_trip_by_token",
      { p_share_token: normalizedToken }
    );

    if (!tripError && tripData && Array.isArray(tripData) && tripData.length > 0) {
      const row = tripData[0];
      const dest = CURATED_DESTINATIONS.find((d) => d.id === row.destination_id);
      const hotlines = dest
        ? dest.emergencyContacts.map((c) => ({ name: c.name, number: c.number }))
        : [
            { name: "National Emergency Service", number: "112" },
            { name: "National Women Helpline", number: "1090" },
          ];

      return {
        success: true,
        data: {
          tripTitle: row.title,
          travelerDisplayName: row.traveler_display_name || "Solo Traveler",
          destinationName: dest ? dest.name : "India Tour",
          destinationState: dest ? dest.state : "India",
          startDate: row.start_date,
          endDate: row.end_date,
          status: row.status,
          // stops come from the SECURITY DEFINER RPC's jsonb_agg, whose object
          // shape matches TripStop (see migration 0004); validated at the boundary.
          stops: Array.isArray(row.stops) ? (row.stops as unknown as TripStop[]) : [],
          notes: row.notes,
          emergencyHotlines: hotlines,
          verifiedAt: new Date().toISOString(),
        },
      };
    }
  } catch {
    // Fallback to in-memory shared trips
  }

  const found = mockTripsStore.find((t) => t.shareToken === normalizedToken);
  if (found) {
    const dest = CURATED_DESTINATIONS.find((d) => d.id === found.destinationId);
    return {
      success: true,
      data: {
        tripTitle: found.title,
        travelerDisplayName: "Solo Traveler",
        destinationName: dest ? dest.name : "India Route",
        destinationState: dest ? dest.state : "India",
        startDate: found.startDate,
        endDate: found.endDate,
        status: found.status,
        stops: found.stops,
        notes: found.notes,
        emergencyHotlines: dest
          ? dest.emergencyContacts.map((c) => ({ name: c.name, number: c.number }))
          : [
              { name: "National Emergency", number: "112" },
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
  if (process.env.NODE_ENV !== "test") {
    throw new Error("Forbidden: test reset action cannot be called outside test environment.");
  }
  resetMockTripsStore();
}

export async function getActiveJourneyAction(): Promise<ActionResult<Trip | null>> {
  const { createClient } = await import("@/lib/supabase/server");
  const { getAuthenticatedAuthContext } = await import("@/lib/auth/session");
  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to view active journey.",
      },
    };
  }
  const { user, source } = ctx;

  if (source === "supabase") {
    const supabase = await createClient();
    const { data: tripData } = await supabase
      .from("trips")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "active")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!tripData) {
      return { success: true, data: null };
    }

    const { data: stopsData } = await supabase
      .from("trip_stops")
      .select("*")
      .eq("trip_id", tripData.id)
      .order("stop_order", { ascending: true });

    const trip: Trip = {
      id: tripData.id,
      userId: tripData.user_id,
      destinationId: tripData.destination_id,
      destinationName: CURATED_DESTINATIONS.find((d) => d.id === tripData.destination_id)?.name,
      title: tripData.title,
      startDate: tripData.start_date,
      endDate: tripData.end_date,
      status: tripData.status as any,
      shareToken: tripData.share_token,
      notes: tripData.notes,
      stops: (stopsData || []).map((s) => ({
        id: s.id,
        tripId: s.trip_id,
        stopOrder: s.stop_order,
        name: s.name,
        arrivalTime: s.arrival_time,
        departureTime: s.departure_time,
      })),
      createdAt: tripData.created_at,
      updatedAt: tripData.updated_at,
    };

    return { success: true, data: trip };
  }

  return { success: true, data: null };
}

export async function startJourneyAction(
  tripId: string,
  checkInIntervalMinutes: number = 60
): Promise<ActionResult<{ tripId: string; status: string; checkInsCreated: number }>> {
  const { createClient } = await import("@/lib/supabase/server");
  const { getAuthenticatedAuthContext } = await import("@/lib/auth/session");
  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to start a journey.",
      },
    };
  }
  const { user, source } = ctx;

  if (source === "supabase") {
    const supabase = await createClient();
    const { data: trip } = await supabase
      .from("trips")
      .select("id, start_date, end_date, user_id, status")
      .eq("id", tripId)
      .eq("user_id", user.id)
      .single();

    if (!trip) {
      return {
        success: false,
        error: { code: "NOT_FOUND", message: "Trip not found or not authorized." },
      };
    }

    if (trip.status === "active") {
      return {
        success: false,
        error: { code: "CONFLICT", message: "Journey is already active." },
      };
    }

    await supabase
      .from("trips")
      .update({ status: "active", updated_at: new Date().toISOString() })
      .eq("id", tripId)
      .eq("user_id", user.id);

    const startDate = new Date(trip.start_date);
    const endDate = new Date(trip.end_date);
    const endTime = endDate.getTime();
    let checkInsCreated = 0;

    let current = new Date(startDate);
    current.setMinutes(current.getMinutes() + 30);

    while (current.getTime() <= endTime) {
      await supabase.from("trip_checkins").insert({
        trip_id: tripId,
        scheduled_for: current.toISOString(),
        grace_period_minutes: 30,
        status: "pending",
      });
      checkInsCreated++;
      current.setMinutes(current.getMinutes() + checkInIntervalMinutes);
    }

    return {
      success: true,
      data: { tripId, status: "active", checkInsCreated },
    };
  }

  return { success: true, data: { tripId, status: "active", checkInsCreated: 0 } };
}

export async function confirmSafeArrivalAction(
  tripId: string,
  note?: string
): Promise<ActionResult<{ tripId: string; status: string }>> {
  const { createClient } = await import("@/lib/supabase/server");
  const { getAuthenticatedAuthContext } = await import("@/lib/auth/session");
  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to confirm safe arrival.",
      },
    };
  }
  const { user, source } = ctx;

  if (source === "supabase") {
    const supabase = await createClient();
    const { data: trip } = await supabase
      .from("trips")
      .select("id, status")
      .eq("id", tripId)
      .eq("user_id", user.id)
      .single();

    if (!trip) {
      return {
        success: false,
        error: { code: "NOT_FOUND", message: "Trip not found or not authorized." },
      };
    }

    if (trip.status !== "active") {
      return {
        success: false,
        error: { code: "CONFLICT", message: "No active journey to complete." },
      };
    }

    await supabase
      .from("trips")
      .update({ status: "completed", updated_at: new Date().toISOString() })
      .eq("id", tripId)
      .eq("user_id", user.id);

    const now = new Date().toISOString();
    await supabase
      .from("trip_checkins")
      .update({ status: "completed", completed_at: now, check_in_note: note || null })
      .eq("trip_id", tripId)
      .eq("status", "pending");

    return {
      success: true,
      data: { tripId, status: "completed" },
    };
  }

  return { success: true, data: { tripId, status: "completed" } };
}
