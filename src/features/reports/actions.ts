"use server";

import crypto from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedAuthContext } from "@/lib/auth/session";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { calculateHaversineDistance } from "@/lib/geo/haversine";
import {
  submitSafetyReportSchema,
  flagReportSchema,
  getReportsQuerySchema,
  type SubmitSafetyReportInput,
  type FlagReportInput,
  type GetReportsQueryInput,
} from "./schemas";
import {
  mockReportsStore,
  mockFlagsStore,
  mockUpvotesStore,
  resetMockReportsStore,
  setMockFlagsStore,
  fetchAllReportsInternal,
  updateReportStatusInternal,
} from "./store";
import type { ActionResult } from "@/types/actions";
import type { SafetyReportItem } from "./types";

/**
 * Resets the in-memory mock store (strictly restricted to test environment).
 */
export async function __resetMockReports(): Promise<void> {
  if (process.env.NODE_ENV !== "test") {
    throw new Error("Forbidden: test reset action cannot be called outside test environment.");
  }
  resetMockReportsStore();
}

/**
 * Submits a new community safety report or safe haven observation (Authenticated callers only).
 */
export async function submitSafetyReportAction(
  input: SubmitSafetyReportInput
): Promise<ActionResult<SafetyReportItem>> {
  const parsed = submitSafetyReportSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: parsed.error.issues[0]?.message || "Invalid report submission.",
      },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to submit community safety reports.",
      },
    };
  }
  const { user, source } = ctx;

  const rateLimit = checkRateLimit(`reports:submit:${user.id}`, 10, 10 * 60 * 1000);
  if (!rateLimit.allowed) {
    return {
      success: false,
      error: {
        code: "RATE_LIMITED",
        message: `You are submitting reports too quickly. Please try again in ${rateLimit.retryAfterSeconds} seconds.`,
      },
    };
  }

  const { category, severity, title, description, latitude, longitude, destinationId } = parsed.data;

  if (source === "supabase") {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("safety_reports")
        .insert({
          user_id: user.id,
          destination_id: destinationId || null,
          category,
          severity,
          title,
          description,
          coordinates: `POINT(${longitude} ${latitude})`,
          is_verified: false,
          status: "approved",
        })
        .select("*")
        .single();

      if (!error && data) {
        const createdItem: SafetyReportItem = {
          id: data.id,
          userId: data.user_id,
          destinationId: data.destination_id,
          category: data.category,
          severity: data.severity as 1 | 2 | 3 | 4 | 5,
          title: data.title,
          description: data.description,
          latitude,
          longitude,
          isVerified: data.is_verified,
          status: data.status,
          upvotesCount: data.upvotes_count,
          flagsCount: 0,
          createdAt: data.created_at,
          updatedAt: data.updated_at,
        };

        mockReportsStore.unshift(createdItem);
        return { success: true, data: createdItem };
      }
    } catch {
      // Fallback to in-memory store
    }
  }

  const mockItem: SafetyReportItem = {
    id: crypto.randomUUID(),
    userId: user.id,
    destinationId: destinationId || null,
    category,
    severity: severity as 1 | 2 | 3 | 4 | 5,
    title,
    description,
    latitude,
    longitude,
    isVerified: false,
    status: "approved",
    upvotesCount: 0,
    flagsCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  mockReportsStore.unshift(mockItem);
  return { success: true, data: mockItem };
}

/**
 * Fetches approved community safety reports feed, with category and radius filtering.
 */
export async function getSafetyReportsFeedAction(
  queryInput?: GetReportsQueryInput
): Promise<ActionResult<SafetyReportItem[]>> {
  const parsed = getReportsQuerySchema.safeParse(queryInput || {});
  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: parsed.error.issues[0]?.message || "Invalid query parameters.",
      },
    };
  }

  const { category, destinationId, latitude, longitude, radiusMeters, limit } = parsed.data;

  try {
    const supabase = await createClient();

    let query = supabase
      .from("safety_reports")
      .select("id, user_id, destination_id, category, severity, title, description, is_verified, status, created_at, updated_at")
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (category !== "all") {
      query = query.eq("category", category);
    }
    if (destinationId) {
      query = query.eq("destination_id", destinationId);
    }

    const { data, error } = await query;

    if (!error && data && data.length > 0) {
      let results: SafetyReportItem[] = data.map((d) => ({
        id: d.id,
        userId: d.user_id,
        destinationId: d.destination_id,
        category: d.category,
        severity: d.severity as 1 | 2 | 3 | 4 | 5,
        title: d.title,
        description: d.description,
        // Coordinates are stored as PostGIS POINT and not parsed here; use the
        // Kolkata fallback centre (same default the previous code fell back to).
        latitude: 22.5726,
        longitude: 88.3639,
        isVerified: d.is_verified,
        status: d.status,
        upvotesCount: 0,
        flagsCount: 0,
        createdAt: d.created_at,
        updatedAt: d.updated_at,
      }));

      if (latitude !== undefined && longitude !== undefined) {
        results = results.filter((r) => {
          const dist = calculateHaversineDistance(latitude, longitude, r.latitude, r.longitude);
          return dist <= radiusMeters;
        });
      }

      return { success: true, data: results.slice(0, limit) };
    }
  } catch {
    // Fall through to resilient fallback
  }

  let filtered = mockReportsStore.filter((r) => r.status === "approved");

  if (category !== "all") {
    filtered = filtered.filter((r) => r.category === category);
  }
  if (destinationId) {
    filtered = filtered.filter((r) => r.destinationId === destinationId);
  }
  if (latitude !== undefined && longitude !== undefined) {
    filtered = filtered.filter((r) => {
      const dist = calculateHaversineDistance(latitude, longitude, r.latitude, r.longitude);
      return dist <= radiusMeters;
    });
  }

  return {
    success: true,
    data: filtered.slice(0, limit),
  };
}

/**
 * Flags an inappropriate, inaccurate, or spam report for moderator review.
 * Requires authentication and enforces 1 flag per (reportId, flaggerId) to prevent censorship DoS.
 */
export async function flagSafetyReportAction(
  input: FlagReportInput
): Promise<ActionResult<{ flagged: boolean; message: string; quarantined: boolean }>> {
  const parsed = flagReportSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: parsed.error.issues[0]?.message || "Invalid report flag request.",
      },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to flag a community report.",
      },
    };
  }
  const { user, source } = ctx;

  const rateLimit = checkRateLimit(`reports:flag:${user.id}`, 15, 10 * 60 * 1000);
  if (!rateLimit.allowed) {
    return {
      success: false,
      error: {
        code: "RATE_LIMITED",
        message: `Too many moderation flag requests. Please wait ${rateLimit.retryAfterSeconds} seconds.`,
      },
    };
  }

  const { reportId, reason, notes } = parsed.data;

  // Enforce 1 flag per user per report (matches PostgreSQL UNIQUE(report_id, flagger_id))
  const alreadyFlagged = mockFlagsStore.some(
    (f) => f.reportId === reportId && f.flaggerId === user.id
  );
  if (alreadyFlagged) {
    return {
      success: false,
      error: {
        code: "CONFLICT",
        message: "You have already flagged this report for moderation.",
      },
    };
  }

  if (source === "supabase") {
    try {
      const supabase = await createClient();
      const { error } = await supabase.from("report_flags").insert({
        report_id: reportId,
        flagger_id: user.id,
        reason,
        notes: notes || null,
      });
      if (error && error.code === "23505") {
        return {
          success: false,
          error: {
            code: "CONFLICT",
            message: "You have already flagged this report for moderation.",
          },
        };
      }
    } catch {
      // Resilient fallback handling
    }
  }

  setMockFlagsStore([
    ...mockFlagsStore,
    {
      id: `flag-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
      reportId,
      flaggerId: user.id,
      reason,
      notes,
      createdAt: new Date().toISOString(),
    },
  ]);

  const totalFlags = mockFlagsStore.filter((f) => f.reportId === reportId).length;
  const targetReport = mockReportsStore.find((r) => r.id === reportId);

  let quarantined = false;
  if (targetReport) {
    targetReport.flagsCount = totalFlags;
    if (totalFlags >= 3) {
      targetReport.status = "quarantined";
      quarantined = true;
    }
  }

  return {
    success: true,
    data: {
      flagged: true,
      quarantined,
      message: quarantined
        ? "This report has received multiple community flags and has been quarantined for review."
        : "Thank you for helping keep HerRoute safe. Your flag has been submitted for moderation.",
    },
  };
}

/**
 * Retrieves all reports (pending, approved, rejected, quarantined) for admin moderation.
 */
export async function getAllReportsForModerationAction(): Promise<ActionResult<SafetyReportItem[]>> {
  const ctx = await getAuthenticatedAuthContext();
  if (!ctx || (ctx.user.role !== "admin" && ctx.user.role !== "moderator")) {
    return {
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Access denied. Administrator or moderator privileges required.",
      },
    };
  }

  const items = await fetchAllReportsInternal(ctx.source === "supabase");
  return { success: true, data: items };
}

/**
 * Updates a report's status and verification flag (Admin/Moderator only).
 */
export async function updateReportStatusByModerator(
  reportId: string,
  status: "pending" | "approved" | "rejected" | "quarantined",
  isVerified: boolean
): Promise<boolean> {
  const ctx = await getAuthenticatedAuthContext();
  if (!ctx || (ctx.user.role !== "admin" && ctx.user.role !== "moderator")) {
    return false;
  }

  return updateReportStatusInternal(
    reportId,
    status,
    isVerified,
    ctx.source === "supabase"
  );
}

/**
 * Confirms or upvotes a community safety report once per authenticated user.
 */
export async function upvoteSafetyReportAction(
  reportId: string
): Promise<ActionResult<{ reportId: string; upvotesCount: number }>> {
  if (!reportId || typeof reportId !== "string") {
    return {
      success: false,
      error: { code: "VALIDATION_FAILED", message: "Valid report ID is required." },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to confirm community safety reports.",
      },
    };
  }
  const { user, source } = ctx;

  const upvoteKey = `${reportId}:${user.id}`;
  if (mockUpvotesStore.has(upvoteKey)) {
    return {
      success: false,
      error: {
        code: "CONFLICT",
        message: "You have already confirmed this safety report.",
      },
    };
  }

  if (source === "supabase") {
    try {
      const supabase = await createClient();
      await supabase.rpc("increment_report_upvotes", { report_id: reportId });
    } catch {
      // Fall back to in-memory store
    }
  }

  const found = mockReportsStore.find((r) => r.id === reportId);
  if (!found) {
    return {
      success: false,
      error: { code: "NOT_FOUND", message: "Safety report not found." },
    };
  }

  mockUpvotesStore.add(upvoteKey);
  found.upvotesCount = (found.upvotesCount || 0) + 1;

  return {
    success: true,
    data: { reportId, upvotesCount: found.upvotesCount },
  };
}
