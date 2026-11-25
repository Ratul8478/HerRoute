import { createClient } from "@/lib/supabase/server";
import type { Trip, TripStop } from "./types";

/**
 * Server-only internal store for trip fallback & cross-module ownership verification.
 * Intentionally kept outside `"use server"` modules so it is never exposed as a public RPC action.
 */
export let mockTripsStore: Trip[] = [];
export let mockStopsStore: TripStop[] = [];

export function resetMockTripsStore(): void {
  mockTripsStore = [];
  mockStopsStore = [];
}

export function setMockTripsStore(trips: Trip[]): void {
  mockTripsStore = trips;
}

export function setMockStopsStore(stops: TripStop[]): void {
  mockStopsStore = stops;
}

export async function getTripOwnerInternal(
  tripId: string,
  useSupabase: boolean
): Promise<string | null> {
  if (useSupabase) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from("trips")
        .select("user_id")
        .eq("id", tripId)
        .single();
      if (data?.user_id) return data.user_id;
    } catch {
      // Fall through to memory store
    }
  }
  const found = mockTripsStore.find((t) => t.id === tripId);
  return found?.userId || null;
}
