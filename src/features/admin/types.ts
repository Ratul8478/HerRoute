/**
 * HerRoute Platform Admin, Moderation & Audit Types
 */

export type PlatformRole = "user" | "moderator" | "admin";
export type ModerationActionType = "approve" | "reject" | "quarantine" | "delete";

export interface AdminOverviewStats {
  totalReports: number;
  pendingModerationCount: number;
  quarantinedReportsCount: number;
  approvedReportsCount: number;
  verifiedResourcesCount: number;
  activeTripsCount: number;
  auditEventsCount: number;
}

export interface ModerationQueueItem {
  id: string;
  reportId: string;
  title: string;
  category: string;
  severity: number;
  description: string;
  latitude: number;
  longitude: number;
  status: "pending" | "approved" | "rejected" | "quarantined";
  flagsCount: number;
  authorId: string;
  authorName?: string;
  createdAt: string;
  latestFlagReason?: string;
}

export interface ModerationRecord {
  id: string;
  moderatorId: string;
  reportId: string;
  action: ModerationActionType;
  reasonNotes: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorId: string | null;
  actorEmail?: string;
  action: string;
  entityType: string;
  entityId: string;
  ipAddress?: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}
