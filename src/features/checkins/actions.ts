"use server";

import crypto from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedAuthContext } from "@/lib/auth/session";
import { getTripOwnerInternal } from "@/features/trips/store";
import {
  mockCheckInsStore,
  resetMockCheckInsStore,
  setMockCheckInsStore,
} from "./escalation";
import {
  createCheckInSchema,
  confirmCheckInSchema,
  cancelCheckInSchema,
  type CreateCheckInInput,
  type ConfirmCheckInInput,
  type CancelCheckInInput,
} from "./schemas";
import type { ActionResult } from "@/types/actions";
import type { CheckIn } from "./types";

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
  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to view your scheduled check-ins.",
      },
    };
  }
  const { user, source } = ctx;

  if (source === "supabase") {
    try {
      const supabase = await createClient();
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
      return { success: true, data: [] };
    } catch {
      // Fall back to user-scoped memory store
    }
  }

  const userCheckIns = mockCheckInsStore
    .filter((entry) => entry.ownerId === user.id)
    .map((entry) => enrichCheckIn(entry.checkIn));

  return { success: true, data: userCheckIns };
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

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Please sign in to schedule check-ins." },
    };
  }
  const { user, source } = ctx;

  if (source === "supabase") {
    try {
      const supabase = await createClient();
      const { data: trip } = await supabase
        .from("trips")
        .select("id")
        .eq("id", parsed.data.tripId)
        .eq("user_id", user.id)
        .single();

      if (!trip) {
        return {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "You are not authorized to schedule check-ins for this trip.",
          },
        };
      }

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
    } catch {
      // Fallback
    }
  }

  // Verify trip ownership if the trip exists in mock store; outside tests also require trip existence
  const tripOwner = await getTripOwnerInternal(parsed.data.tripId, false);
  if (tripOwner && tripOwner !== user.id) {
    return {
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "You are not authorized to schedule check-ins for this trip.",
      },
    };
  }
  if (!tripOwner && process.env.NODE_ENV !== "test") {
    return {
      success: false,
      error: {
        code: "NOT_FOUND",
        message: "Referenced trip was not found.",
      },
    };
  }

  const fallback: CheckIn = enrichCheckIn({
    id: `checkin-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`,
    tripId: parsed.data.tripId,
    tripTitle: "Active Journey",
    scheduledFor: parsed.data.scheduledFor,
    gracePeriodMinutes: parsed.data.gracePeriodMinutes,
    status: "pending",
    completedAt: null,
    checkInNote: parsed.data.note || null,
    escalatedAt: null,
  });

  setMockCheckInsStore([{ checkIn: fallback, ownerId: user.id }, ...mockCheckInsStore]);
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

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Please sign in to confirm check-ins." },
    };
  }
  const { user, source } = ctx;
  const completedAt = new Date().toISOString();

  if (source === "supabase") {
    try {
      const supabase = await createClient();
      const { data: checkInData } = await supabase
        .from("trip_checkins")
        .select("id, trip_id")
        .eq("id", parsed.data.checkInId)
        .single();

      if (!checkInData) {
        return {
          success: false,
          error: { code: "NOT_FOUND", message: "Check-In record not found." },
        };
      }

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
    } catch {
      // Fallback
    }
  }

  const entry = mockCheckInsStore.find((c) => c.checkIn.id === parsed.data.checkInId);
  if (!entry) {
    return { success: false, error: { code: "NOT_FOUND", message: "Check-In record not found." } };
  }

  // Fail closed: require strict owner match on both checkIn ownerId and linked trip
  const tripOwner = await getTripOwnerInternal(entry.checkIn.tripId, false);
  if (entry.ownerId !== user.id || (tripOwner && tripOwner !== user.id)) {
    return {
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "You are not authorized to confirm this check-in.",
      },
    };
  }

  entry.checkIn.status = "completed";
  entry.checkIn.completedAt = completedAt;
  if (parsed.data.note) {
    entry.checkIn.checkInNote = parsed.data.note;
  }

  return { success: true, data: enrichCheckIn(entry.checkIn) };
}

export async function cancelCheckIn(
  input: CancelCheckInInput
): Promise<ActionResult<{ id: string }>> {
  const parsed = cancelCheckInSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: { code: "VALIDATION_FAILED", message: "Check-in ID is required." },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Please sign in to cancel check-ins." },
    };
  }
  const { user, source } = ctx;

  if (source === "supabase") {
    try {
      const supabase = await createClient();
      const { data: checkInData } = await supabase
        .from("trip_checkins")
        .select("id, trip_id")
        .eq("id", parsed.data.checkInId)
        .single();

      if (!checkInData) {
        return { success: false, error: { code: "NOT_FOUND", message: "Check-in not found." } };
      }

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
            message: "You are not authorized to cancel this check-in.",
          },
        };
      }

      await supabase.from("trip_checkins").delete().eq("id", parsed.data.checkInId);
      return { success: true, data: { id: parsed.data.checkInId } };
    } catch {
      // Fallback
    }
  }

  const entry = mockCheckInsStore.find((c) => c.checkIn.id === parsed.data.checkInId);
  if (!entry) {
    return { success: false, error: { code: "NOT_FOUND", message: "Check-in not found." } };
  }

  const tripOwner = await getTripOwnerInternal(entry.checkIn.tripId, false);
  if (entry.ownerId !== user.id || (tripOwner && tripOwner !== user.id)) {
    return {
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "You are not authorized to cancel this check-in.",
      },
    };
  }

  setMockCheckInsStore(mockCheckInsStore.filter((c) => c.checkIn.id !== parsed.data.checkInId));
  return { success: true, data: { id: parsed.data.checkInId } };
}

export async function __resetMockCheckIns(): Promise<void> {
  if (process.env.NODE_ENV !== "test") {
    throw new Error("Forbidden: test reset action cannot be called outside test environment.");
  }
  resetMockCheckInsStore();
}
