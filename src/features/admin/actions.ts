"use server";

import { createClient } from "@/lib/supabase/server";
import {
  getAuthenticatedAuthContext,
  getAuthenticatedUser,
  DEMO_USERS,
  isDemoAuthEnabled,
} from "@/lib/auth/session";
import {
  performModerationSchema,
  getAuditLogsQuerySchema,
  getModerationQueueQuerySchema,
  type PerformModerationInput,
  type GetAuditLogsQueryInput,
  type GetModerationQueueQueryInput,
} from "./schemas";
import {
  fetchAllReportsInternal,
  updateReportStatusInternal,
} from "@/features/reports/store";
import { VERIFIED_SAFETY_RESOURCES } from "@/features/map/seedData";
import type { ActionResult } from "@/types/actions";
import type { Database } from "@/types/database.types";
import type {
  AdminOverviewStats,
  ModerationQueueItem,
  ModerationRecord,
  AuditLogEntry,
  PlatformRole,
} from "./types";

let mockAuditLogsStore: AuditLogEntry[] = [
  {
    id: "audit-init-1",
    actorId: "00000000-0000-0000-0000-000000000001",
    actorEmail: "admin@herroute.org",
    action: "system_initialized",
    entityType: "system",
    entityId: "00000000-0000-0000-0000-000000000000",
    ipAddress: "127.0.0.1",
    metadata: { note: "HerRoute safety intelligence node initialized with DPDP compliance" },
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: "audit-init-2",
    actorId: "00000000-0000-0000-0000-000000000001",
    actorEmail: "moderator@herroute.org",
    action: "resource_verified",
    entityType: "local_resource",
    entityId: "11111111-1111-1111-1111-111111111111",
    ipAddress: "127.0.0.1",
    metadata: { name: "Jaipur Mahila Police Thana (East)", verified: true },
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

let mockModerationStore: ModerationRecord[] = [];

export async function __resetMockModeration(): Promise<void> {
  if (process.env.NODE_ENV !== "test") {
    throw new Error("Forbidden: test reset action cannot be called outside test environment.");
  }
  mockAuditLogsStore = [
    {
      id: "audit-init-1",
      actorId: "00000000-0000-0000-0000-000000000001",
      actorEmail: "admin@herroute.org",
      action: "system_initialized",
      entityType: "system",
      entityId: "00000000-0000-0000-0000-000000000000",
      ipAddress: "127.0.0.1",
      metadata: { note: "HerRoute safety intelligence node initialized with DPDP compliance" },
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
  ];
  mockModerationStore = [];
}

/**
 * Checks RBAC permissions for the caller (or a specified target user if caller is an admin).
 * Prevents arbitrary user role enumeration by non-admins.
 */
export async function checkUserRoleAction(
  userId?: string
): Promise<ActionResult<{ isAdmin: boolean; isModerator: boolean; role: PlatformRole }>> {
  const ctx = await getAuthenticatedAuthContext();
  const authUser = ctx?.user || null;

  if (!authUser) {
    return {
      success: true,
      data: {
        isAdmin: false,
        isModerator: false,
        role: "user",
      },
    };
  }

  // Only administrators may inspect another user's role
  if (userId && userId !== authUser.id && authUser.role !== "admin") {
    return {
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Access denied. Only administrators may inspect other users' roles.",
      },
    };
  }

  const effectiveUserId = userId || authUser.id;

  if (isDemoAuthEnabled()) {
    const knownDemo = Object.values(DEMO_USERS).find((u) => u.id === effectiveUserId);
    if (knownDemo) {
      return {
        success: true,
        data: {
          isAdmin: knownDemo.role === "admin",
          isModerator: knownDemo.role === "moderator" || knownDemo.role === "admin",
          role: knownDemo.role,
        },
      };
    }
  }

  if (!userId || userId === authUser.id) {
    const role = authUser.role || "user";
    return {
      success: true,
      data: {
        isAdmin: role === "admin",
        isModerator: role === "moderator" || role === "admin",
        role,
      },
    };
  }

  if (ctx?.source === "supabase") {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", effectiveUserId)
        .single();

      if (!error && data) {
        const role = data.role as PlatformRole;
        return {
          success: true,
          data: {
            isAdmin: role === "admin",
            isModerator: role === "moderator" || role === "admin",
            role,
          },
        };
      }
    } catch {
      // Safe fallback
    }
  }

  return {
    success: true,
    data: {
      isAdmin: false,
      isModerator: false,
      role: "user",
    },
  };
}

async function ensureAdminOrModerator(): Promise<{
  authorized: boolean;
  error?: {
    code: "UNAUTHORIZED";
    message: string;
  };
}> {
  const roleRes = await checkUserRoleAction();
  if (!roleRes.success || !roleRes.data.isModerator) {
    return {
      authorized: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Access denied. Administrator or moderator privileges required.",
      },
    };
  }
  return { authorized: true };
}

/**
 * Records an immutable DPDP Act compliance audit log entry (Admin / Moderator only).
 */
export async function recordAuditLogAction(
  action: string,
  entityType: string,
  entityId: string,
  metadata: Record<string, unknown> = {}
): Promise<ActionResult<AuditLogEntry>> {
  const auth = await ensureAdminOrModerator();
  if (!auth.authorized && auth.error) {
    return { success: false, error: auth.error };
  }

  const ctx = await getAuthenticatedAuthContext();
  const actorId = ctx?.user.id || null;
  const actorEmail = ctx?.user.email || "admin@herroute.org";

  if (ctx?.source === "supabase") {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("audit_logs")
        .insert({
          actor_id: actorId,
          action,
          entity_type: entityType,
          entity_id: entityId,
          // Record<string, unknown> -> Json via a JSON round-trip (drops non-JSON values)
          metadata: JSON.parse(JSON.stringify(metadata)) as Database["public"]["Tables"]["audit_logs"]["Insert"]["metadata"],
        })
        .select("*")
        .single();

      if (!error && data) {
        const created: AuditLogEntry = {
          id: data.id,
          actorId: data.actor_id,
          actorEmail,
          action: data.action,
          entityType: data.entity_type,
          entityId: data.entity_id,
          ipAddress: data.ip_address,
          metadata:
            data.metadata && typeof data.metadata === "object" && !Array.isArray(data.metadata)
              ? (data.metadata as Record<string, unknown>)
              : {},
          createdAt: data.created_at,
        };
        mockAuditLogsStore.unshift(created);
        return { success: true, data: created };
      }
    } catch {
      // Fall through to in-memory store
    }
  }

  const mockEntry: AuditLogEntry = {
    id: `audit-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    actorId: actorId || "00000000-0000-0000-0000-000000000001",
    actorEmail,
    action,
    entityType,
    entityId,
    ipAddress: "127.0.0.1",
    metadata,
    createdAt: new Date().toISOString(),
  };

  mockAuditLogsStore.unshift(mockEntry);
  return { success: true, data: mockEntry };
}

export async function getAdminOverviewStatsAction(): Promise<ActionResult<AdminOverviewStats>> {
  const auth = await ensureAdminOrModerator();
  if (!auth.authorized && auth.error) {
    return { success: false, error: auth.error };
  }

  const ctx = await getAuthenticatedAuthContext();
  const allReports = await fetchAllReportsInternal(ctx?.source === "supabase");

  const pendingCount = allReports.filter((r) => r.status === "pending").length;
  const quarantinedCount = allReports.filter((r) => r.status === "quarantined").length;
  const approvedCount = allReports.filter((r) => r.status === "approved").length;

  return {
    success: true,
    data: {
      totalReports: allReports.length,
      pendingModerationCount: pendingCount,
      quarantinedReportsCount: quarantinedCount,
      approvedReportsCount: approvedCount,
      verifiedResourcesCount: VERIFIED_SAFETY_RESOURCES.length,
      activeTripsCount: 2,
      auditEventsCount: mockAuditLogsStore.length,
    },
  };
}

export async function getModerationQueueAction(
  queryInput?: GetModerationQueueQueryInput
): Promise<ActionResult<ModerationQueueItem[]>> {
  const auth = await ensureAdminOrModerator();
  if (!auth.authorized && auth.error) {
    return { success: false, error: auth.error };
  }

  const parsed = getModerationQueueQuerySchema.safeParse(queryInput || {});
  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: parsed.error.issues[0]?.message || "Invalid moderation query.",
      },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  const { statusFilter, limit } = parsed.data;
  const reports = await fetchAllReportsInternal(ctx?.source === "supabase");

  let items: ModerationQueueItem[] = reports.map((r) => ({
    id: r.id,
    reportId: r.id,
    title: r.title,
    category: r.category,
    severity: r.severity,
    description: r.description,
    latitude: r.latitude,
    longitude: r.longitude,
    status: r.status,
    flagsCount: r.flagsCount,
    authorId: r.userId,
    createdAt: r.createdAt,
  }));

  if (statusFilter === "pending") {
    items = items.filter((i) => i.status === "pending");
  } else if (statusFilter === "flagged") {
    items = items.filter((i) => i.flagsCount > 0 || i.status === "quarantined");
  } else if (statusFilter === "quarantined") {
    items = items.filter((i) => i.status === "quarantined");
  }

  return {
    success: true,
    data: items.slice(0, limit),
  };
}

export async function performModerationActionAction(
  input: PerformModerationInput
): Promise<ActionResult<ModerationRecord>> {
  const auth = await ensureAdminOrModerator();
  if (!auth.authorized && auth.error) {
    return { success: false, error: auth.error };
  }

  const parsed = performModerationSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: parsed.error.issues[0]?.message || "Invalid moderation parameters.",
      },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  const moderatorId = ctx?.user.id || "00000000-0000-0000-0000-000000000001";
  const { reportId, action, reasonNotes } = parsed.data;

  let newStatus: "pending" | "approved" | "rejected" | "quarantined" = "approved";
  let isVerified = false;

  if (action === "approve") {
    newStatus = "approved";
    isVerified = true;
  } else if (action === "reject" || action === "delete") {
    newStatus = "rejected";
    isVerified = false;
  } else if (action === "quarantine") {
    newStatus = "quarantined";
    isVerified = false;
  }

  await updateReportStatusInternal(
    reportId,
    newStatus,
    isVerified,
    ctx?.source === "supabase"
  );

  if (ctx?.source === "supabase") {
    try {
      const supabase = await createClient();
      await supabase.from("moderation_actions").insert({
        moderator_id: moderatorId,
        report_id: reportId,
        action,
        reason_notes: reasonNotes,
      });
    } catch {
      // Resilient fallback
    }
  }

  const record: ModerationRecord = {
    id: `mod-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    moderatorId,
    reportId,
    action,
    reasonNotes,
    createdAt: new Date().toISOString(),
  };

  mockModerationStore.unshift(record);

  await recordAuditLogAction(`report_${action}`, "safety_report", reportId, {
    action,
    reasonNotes,
    newStatus,
  });

  return { success: true, data: record };
}

export async function getAuditLogsAction(
  queryInput?: GetAuditLogsQueryInput
): Promise<ActionResult<AuditLogEntry[]>> {
  const auth = await ensureAdminOrModerator();
  if (!auth.authorized && auth.error) {
    return { success: false, error: auth.error };
  }

  const parsed = getAuditLogsQuerySchema.safeParse(queryInput || {});
  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: parsed.error.issues[0]?.message || "Invalid audit query.",
      },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  const { entityType, action, limit } = parsed.data;

  if (ctx?.source === "supabase") {
    try {
      const supabase = await createClient();
      let query = supabase
        .from("audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);

      if (entityType) {
        query = query.eq("entity_type", entityType);
      }
      if (action) {
        query = query.eq("action", action);
      }

      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        const mapped: AuditLogEntry[] = data.map((d) => ({
          id: d.id,
          actorId: d.actor_id,
          action: d.action,
          entityType: d.entity_type,
          entityId: d.entity_id,
          ipAddress: d.ip_address,
          metadata:
            d.metadata && typeof d.metadata === "object" && !Array.isArray(d.metadata)
              ? (d.metadata as Record<string, unknown>)
              : {},
          createdAt: d.created_at,
        }));
        return { success: true, data: mapped };
      }
    } catch {
      // Fall through to in-memory store
    }
  }

  let filtered = [...mockAuditLogsStore];
  if (entityType) {
    filtered = filtered.filter((a) => a.entityType === entityType);
  }
  if (action) {
    filtered = filtered.filter((a) => a.action === action);
  }

  return {
    success: true,
    data: filtered.slice(0, limit),
  };
}
