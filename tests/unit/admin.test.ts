import { describe, it, expect, beforeEach } from "vitest";
import {
  getAdminOverviewStatsAction,
  getModerationQueueAction,
  performModerationActionAction,
  getAuditLogsAction,
  checkUserRoleAction,
  __resetMockModeration,
} from "@/features/admin/actions";
import {
  submitSafetyReportAction,
  __resetMockReports,
} from "@/features/reports/actions";

describe("Admin Console, Content Moderation & Audit Trail", () => {
  beforeEach(async () => {
    await __resetMockReports();
    await __resetMockModeration();
  });

  it("should check user roles and return admin access permissions", async () => {
    const res = await checkUserRoleAction();
    expect(res.success).toBe(true);
    if (!res.success) return;

    expect(res.data.isAdmin).toBe(true);
    expect(res.data.isModerator).toBe(true);
    expect(res.data.role).toBe("admin");
  });

  it("should aggregate platform overview metrics accurately", async () => {
    const res = await getAdminOverviewStatsAction();
    expect(res.success).toBe(true);
    if (!res.success) return;

    expect(res.data.totalReports).toBeGreaterThan(0);
    expect(res.data.verifiedResourcesCount).toBeGreaterThan(0);
    expect(res.data.activeTripsCount).toBeGreaterThanOrEqual(1);
    expect(res.data.auditEventsCount).toBeGreaterThanOrEqual(1);
  });

  it("should retrieve moderation queue with items and flag counts", async () => {
    const res = await getModerationQueueAction({ statusFilter: "all" });
    expect(res.success).toBe(true);
    if (!res.success) return;

    expect(res.data.length).toBeGreaterThan(0);
    const item = res.data[0];
    expect(item.id).toBeDefined();
    expect(item.title).toBeDefined();
    expect(item.status).toBeDefined();
  });

  it("should approve a report, mark verified, and write to audit trail", async () => {
    // 1. Submit a fresh report
    const subRes = await submitSafetyReportAction({
      category: "police_assistance",
      severity: 1,
      title: "Active Women Help Desk at Gate 1",
      description: "Constable on duty 24/7 with direct wireless radio connection.",
      latitude: 26.9124,
      longitude: 75.7873,
      consentToPublish: true,
    });
    expect(subRes.success).toBe(true);
    if (!subRes.success) return;

    const reportId = subRes.data.id;

    // 2. Perform approve moderation action
    const modRes = await performModerationActionAction({
      reportId,
      action: "approve",
      reasonNotes: "Confirmed location and verified police officer presence.",
    });

    expect(modRes.success).toBe(true);
    if (!modRes.success) return;

    expect(modRes.data.action).toBe("approve");
    expect(modRes.data.reportId).toBe(reportId);

    // 3. Verify audit log entry was created
    const auditRes = await getAuditLogsAction({ action: "report_approve" });
    expect(auditRes.success).toBe(true);
    if (!auditRes.success) return;

    const entry = auditRes.data.find((e) => e.entityId === reportId);
    expect(entry).toBeDefined();
    expect(entry?.entityType).toBe("safety_report");
  });

  it("should quarantine a report and hide from public queue", async () => {
    // 1. Submit report
    const subRes = await submitSafetyReportAction({
      category: "harassment",
      severity: 4,
      title: "Unverified disturbance near mall",
      description: "Needs investigation before broadcasting publicly to travelers.",
      latitude: 26.9124,
      longitude: 75.7873,
      consentToPublish: true,
    });
    expect(subRes.success).toBe(true);
    if (!subRes.success) return;

    const reportId = subRes.data.id;

    // 2. Quarantine report
    const modRes = await performModerationActionAction({
      reportId,
      action: "quarantine",
      reasonNotes: "Quarantined pending on-ground police confirmation.",
    });

    expect(modRes.success).toBe(true);

    // 3. Verify quarantine in queue
    const queueRes = await getModerationQueueAction({ statusFilter: "quarantined" });
    expect(queueRes.success).toBe(true);
    if (!queueRes.success) return;

    const quarantinedItem = queueRes.data.find((i) => i.reportId === reportId);
    expect(quarantinedItem).toBeDefined();
    expect(quarantinedItem?.status).toBe("quarantined");
  });

  it("should reject moderation action if reason notes are too brief", async () => {
    const res = await performModerationActionAction({
      reportId: "11111111-1111-1111-1111-111111111111",
      action: "reject",
      reasonNotes: "Bad", // too short, min 5 chars required
    });

    expect(res.success).toBe(false);
    if (res.success) return;
    expect(res.error.code).toBe("VALIDATION_FAILED");
    expect(res.error.message).toContain("at least 5 characters");
  });
});
