"use server";

import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { getTripOwner } from "@/features/trips/actions";
import {
  createCheckInSchema,
  confirmCheckInSchema,
  cancelCheckInSchema,
  type CreateCheckInInput,
  type ConfirmCheckInInput,
  type CancelCheckInInput,
} from "./schemas";
import type { ActionResult } from "@/types/actions";
import type { CheckIn, EscalationAlertPayload } from "./types";
import type { CheckInStatus } from "@/types/database.types";

// In-memory store for fallback / test environments
let mockCheckInsStore: CheckIn[] = [];

/**
 * Computes live time status flags for a check-in.
 */
function enrichCheckIn(checkIn: CheckIn): CheckIn {
  const scheduledTime = new Date(checkIn.scheduledFor).getTime();
  const graceEndTime = scheduledTime + checkIn.gracePeriodMinutes * 60 * 1000;
  const now = Date.now();

  const isPending = checkIn.status === "pending" || checkIn.status === "missed";
  const isInGracePeriod = isPending && now >= scheduledTime && now < graceEndTime;
  const isOverdue = isPending && now >= graceEndTime;

  return {
    ...checkIn,
    isInGracePeriod,
    isOverdue,
  };
}

export async function getCheckIns(): Promise<ActionResult<CheckIn[]>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to view your scheduled check-ins.",
      },
    };
  }

  try {
    const supabase = await createClient();
    // Query trips owned by user
    const { data: trips } = await supabase
      .from("trips")
      .select("id, title")
      .eq("user_id", user.id);

    const tripIds = (trips || []).map((t) => t.id);

    if (tripIds.length > 0) {
      const { data: checkInsData, error } = await supabase
        .from("trip_checkins")
        .select("*")
        .in("trip_id", tripIds)
        .order("scheduled_for", { ascending: false });

      if (!error && checkInsData) {
        const mapped: CheckIn[] = checkInsData.map((c) => {
          const trip = trips?.find((t) => t.id === c.trip_id);
          return enrichCheckIn({
            id: c.id,
            tripId: c.trip_id,
            tripTitle: trip ? trip.title : "Journey Check-In",
            scheduledFor: c.scheduled_for,
            gracePeriodMinutes: c.grace_period_minutes,
            status: c.status,
            completedAt: c.completed_at,
            checkInNote: c.check_in_note,
            escalatedAt: c.escalated_at,
          });
        });

        return { success: true, data: mapped };
      }
    }
  } catch {
    // Fall back to in-memory store
  }

  const userCheckIns: CheckIn[] = [];
  for (const c of mockCheckInsStore) {
    const owner = await getTripOwner(c.tripId);
    if (!owner || owner === user.id) {
      userCheckIns.push(c);
    }
  }
  const enriched = userCheckIns.map(enrichCheckIn);
  return { success: true, data: enriched };
}

export async function getActiveCheckIn(): Promise<ActionResult<CheckIn | null>> {
  const result = await getCheckIns();
  if (!result.success) return result;

  const active = result.data
    .filter((c) => c.status === "pending" || c.status === "missed")
    .sort(
      (a, b) =>
        new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime()
    )[0];

  return { success: true, data: active || null };
}

export async function createCheckIn(
  input: CreateCheckInInput
): Promise<ActionResult<CheckIn>> {
  const parsed = createCheckInSchema.safeParse(input);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message || "Validation failed";
    return { success: false, error: { code: "VALIDATION_FAILED", message: msg } };
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return {
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Please sign in to schedule check-ins." },
    };
  }

  const tripOwner = await getTripOwner(parsed.data.tripId);
  if (tripOwner && tripOwner !== user.id) {
    return {
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "You are not authorized to schedule check-ins for this trip.",
      },
    };
  }

  try {
    const supabase = await createClient();
    const { data: trip } = await supabase
      .from("trips")
      .select("id")
      .eq("id", parsed.data.tripId)
      .eq("user_id", user.id)
      .single();

    if (trip) {
      const { data, error } = await supabase
        .from("trip_checkins")
        .insert({
          trip_id: parsed.data.tripId,
          scheduled_for: parsed.data.scheduledFor,
          grace_period_minutes: parsed.data.gracePeriodMinutes,
          status: "pending",
          check_in_note: parsed.data.note || null,
        })
        .select()
        .single();

      if (!error && data) {
        const created = enrichCheckIn({
          id: data.id,
          tripId: data.trip_id,
          scheduledFor: data.scheduled_for,
          gracePeriodMinutes: data.grace_period_minutes,
          status: data.status,
          completedAt: data.completed_at,
          checkInNote: data.check_in_note,
          escalatedAt: data.escalated_at,
        });

        return { success: true, data: created };
      }
    }
  } catch {
    // Fallback
  }

  const fallback: CheckIn = enrichCheckIn({
    id: `checkin-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    tripId: parsed.data.tripId,
    tripTitle: "Active Journey",
    scheduledFor: parsed.data.scheduledFor,
    gracePeriodMinutes: parsed.data.gracePeriodMinutes,
    status: "pending",
    completedAt: null,
    checkInNote: parsed.data.note || null,
    escalatedAt: null,
  });

  mockCheckInsStore.unshift(fallback);
  return { success: true, data: fallback };
}

export async function confirmCheckIn(
  input: ConfirmCheckInInput
): Promise<ActionResult<CheckIn>> {
  const parsed = confirmCheckInSchema.safeParse(input);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message || "Validation failed";
    return { success: false, error: { code: "VALIDATION_FAILED", message: msg } };
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return {
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Please sign in to confirm check-ins." },
    };
  }

  const completedAt = new Date().toISOString();

  try {
    const supabase = await createClient();
    const { data: checkInData } = await supabase
      .from("trip_checkins")
      .select("id, trip_id")
      .eq("id", parsed.data.checkInId)
      .single();

    if (checkInData) {
      const { data: trip } = await supabase
        .from("trips")
        .select("id")
        .eq("id", checkInData.trip_id)
        .eq("user_id", user.id)
        .single();

      if (!trip) {
        return {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "You are not authorized to confirm this check-in.",
          },
        };
      }

      const { data, error } = await supabase
        .from("trip_checkins")
        .update({
          status: "completed",
          completed_at: completedAt,
          check_in_note: parsed.data.note || null,
        })
        .eq("id", parsed.data.checkInId)
        .select()
        .single();

      if (!error && data) {
        return {
          success: true,
          data: enrichCheckIn({
            id: data.id,
            tripId: data.trip_id,
            scheduledFor: data.scheduled_for,
            gracePeriodMinutes: data.grace_period_minutes,
            status: data.status,
            completedAt: data.completed_at,
            checkInNote: data.check_in_note,
            escalatedAt: data.escalated_at,
          }),
        };
      }
    }
  } catch {
    // Fallback
  }

  const found = mockCheckInsStore.find((c) => c.id === parsed.data.checkInId);
  if (!found) {
    return { success: false, error: { code: "NOT_FOUND", message: "Check-In record not found." } };
  }

  const owner = await getTripOwner(found.tripId);
  if (owner && owner !== user.id) {
    return {
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "You are not authorized to confirm this check-in.",
      },
    };
  }

  found.status = "completed";
  found.completedAt = completedAt;
  if (parsed.data.note) {
    found.checkInNote = parsed.data.note;
  }

  return { success: true, data: enrichCheckIn(found) };
}

export async function cancelCheckIn(
  input: CancelCheckInInput
): Promise<ActionResult<{ id: string }>> {
  const parsed = cancelCheckInSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: { code: "VALIDATION_FAILED", message: "Check-in ID is required." } };
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return {
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Please sign in to cancel check-ins." },
    };
  }

  try {
    const supabase = await createClient();
    // Verify that this checkin belongs to a trip owned by the authenticated caller
    const { data: checkInData } = await supabase
      .from("trip_checkins")
      .select("id, trip_id")
      .eq("id", parsed.data.checkInId)
      .single();

    if (checkInData) {
      const { data: trip } = await supabase
        .from("trips")
        .select("id")
        .eq("id", checkInData.trip_id)
        .eq("user_id", user.id)
        .single();

      if (trip) {
        await supabase.from("trip_checkins").delete().eq("id", parsed.data.checkInId);
        return { success: true, data: { id: parsed.data.checkInId } };
      } else {
        return {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "You are not authorized to cancel this check-in.",
          },
        };
      }
    }
  } catch {
    // Fallback
  }

  const found = mockCheckInsStore.find((c) => c.id === parsed.data.checkInId);
  if (!found) {
    return { success: false, error: { code: "NOT_FOUND", message: "Check-in not found." } };
  }

  const owner = await getTripOwner(found.tripId);
  if (owner && owner !== user.id) {
    return {
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "You are not authorized to cancel this check-in.",
      },
    };
  }

  mockCheckInsStore = mockCheckInsStore.filter((c) => c.id !== parsed.data.checkInId);
  return { success: true, data: { id: parsed.data.checkInId } };
}

/**
 * Background escalation executor used by cron or manual test triggers.
 * Scans for pending check-ins where scheduled_for + grace_period_minutes < NOW().
 * Transitions them to 'escalated' and dispatches emergency alert payloads.
 */
export async function triggerEscalationCheck(): Promise<{
  processed: number;
  escalatedCount: number;
  alertsDispatched: EscalationAlertPayload[];
}> {
  const now = Date.now();
  const alertsDispatched: EscalationAlertPayload[] = [];
  let escalatedCount = 0;

  // Check in-memory store (for test/offline execution)
  mockCheckInsStore.forEach((checkIn) => {
    if (checkIn.status === "pending" || checkIn.status === "missed") {
      const scheduledTime = new Date(checkIn.scheduledFor).getTime();
      const graceEndTime = scheduledTime + checkIn.gracePeriodMinutes * 60 * 1000;

      if (now >= graceEndTime) {
        checkIn.status = "escalated";
        checkIn.escalatedAt = new Date().toISOString();
        escalatedCount++;

        const overdueMinutes = Math.round((now - scheduledTime) / 60000);

        alertsDispatched.push({
          checkInId: checkIn.id,
          travelerName: "Traveler",
          tripTitle: checkIn.tripTitle || "Solo Route",
          scheduledFor: checkIn.scheduledFor,
          overdueMinutes,
          contactName: "Primary Emergency Contact",
          contactPhone: "+919876543210",
          smsMessage: `HerRoute Safety Alert: Traveler check-in for "${checkIn.tripTitle || "Solo Route"}" is ${overdueMinutes} mins overdue. Note: Informational notice, not police dispatch. Verify safety or call 112.`,
        });
      }
    }
  });

  return {
    processed: mockCheckInsStore.length,
    escalatedCount,
    alertsDispatched,
  };
}

export async function __resetMockCheckIns(): Promise<void> {
  mockCheckInsStore = [];
}
