import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  submitSafetyReportAction,
  getSafetyReportsFeedAction,
  flagSafetyReportAction,
  __resetMockReports,
} from "@/features/reports/actions";
import { __setTestSessionUser, __clearTestSessionUser } from "@/lib/auth/session";

describe("Community Safety Reports & Hazard Alerts", () => {
  beforeEach(async () => {
    await __resetMockReports();
    __clearTestSessionUser();
  });

  afterEach(() => {
    __clearTestSessionUser();
  });

  it("should successfully submit a valid community safety report", async () => {
    const res = await submitSafetyReportAction({
      category: "poor_lighting",
      severity: 3,
      title: "Broken streetlight near bus terminus",
      description: "Streetlights have been non-functional for past 3 days. Recommend walking on main avenue.",
      latitude: 26.9124,
      longitude: 75.7873,
      consentToPublish: true,
    });

    expect(res.success).toBe(true);
    if (!res.success) return;

    expect(res.data.id).toBeDefined();
    expect(res.data.title).toBe("Broken streetlight near bus terminus");
    expect(res.data.category).toBe("poor_lighting");
    expect(res.data.severity).toBe(3);
    expect(res.data.status).toBe("approved");
  });

  it("should reject report submission with title less than 5 characters", async () => {
    const res = await submitSafetyReportAction({
      category: "harassment",
      severity: 4,
      title: "Bad", // too short
      description: "This is a detailed description of an unsafe location.",
      latitude: 26.9124,
      longitude: 75.7873,
      consentToPublish: true,
    });

    expect(res.success).toBe(false);
    if (res.success) return;
    expect(res.error.code).toBe("VALIDATION_FAILED");
    expect(res.error.message).toContain("Title must be at least 5 characters");
  });

  it("should reject report submission with description less than 15 characters", async () => {
    const res = await submitSafetyReportAction({
      category: "safe_haven",
      severity: 1,
      title: "Safe 24/7 Store",
      description: "Short note", // too short
      latitude: 26.9124,
      longitude: 75.7873,
      consentToPublish: true,
    });

    expect(res.success).toBe(false);
    if (res.success) return;
    expect(res.error.code).toBe("VALIDATION_FAILED");
    expect(res.error.message).toContain("at least 15 characters");
  });

  it("should reject report submission if consent to publish is not given", async () => {
    const res = await submitSafetyReportAction({
      category: "poor_lighting",
      severity: 2,
      title: "Dark pathway near metro station",
      description: "Pathway is very dark after 9pm. Take the main road instead.",
      latitude: 26.9124,
      longitude: 75.7873,
      consentToPublish: false as any,
    });

    expect(res.success).toBe(false);
    if (res.success) return;
    expect(res.error.code).toBe("VALIDATION_FAILED");
  });

  it("should filter community reports by category", async () => {
    const res = await getSafetyReportsFeedAction({
      category: "safe_haven",
    });

    expect(res.success).toBe(true);
    if (!res.success) return;

    for (const report of res.data) {
      expect(report.category).toBe("safe_haven");
    }
  });

  it("should flag an inaccurate report across 3 distinct users and auto-quarantine after 3 flags", async () => {
    // 1. Get initial reports
    const initialRes = await getSafetyReportsFeedAction();
    expect(initialRes.success).toBe(true);
    if (!initialRes.success) return;

    const targetReport = initialRes.data[0];
    expect(targetReport).toBeDefined();

    // 2. Submit Flag 1 (User 1)
    __setTestSessionUser({
      id: "flagger-user-1",
      email: "flagger1@herroute.in",
      displayName: "User 1",
      role: "user",
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    const flag1 = await flagSafetyReportAction({
      reportId: targetReport.id,
      reason: "misinformation",
      notes: "The street light was repaired yesterday.",
    });
    expect(flag1.success).toBe(true);
    if (!flag1.success) return;
    expect(flag1.data.quarantined).toBe(false);

    // 3. Submit Flag 2 (User 2)
    __setTestSessionUser({
      id: "flagger-user-2",
      email: "flagger2@herroute.in",
      displayName: "User 2",
      role: "user",
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    const flag2 = await flagSafetyReportAction({
      reportId: targetReport.id,
      reason: "outdated",
    });
    expect(flag2.success).toBe(true);
    if (!flag2.success) return;
    expect(flag2.data.quarantined).toBe(false);

    // 4. Submit Flag 3 (User 3) -> Should trigger auto-quarantine!
    __setTestSessionUser({
      id: "flagger-user-3",
      email: "flagger3@herroute.in",
      displayName: "User 3",
      role: "user",
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    const flag3 = await flagSafetyReportAction({
      reportId: targetReport.id,
      reason: "spam",
    });
    expect(flag3.success).toBe(true);
    if (!flag3.success) return;
    expect(flag3.data.quarantined).toBe(true);
    expect(flag3.data.message).toContain("quarantined");

    // 5. Verify the quarantined report is no longer served in public feed
    const updatedFeed = await getSafetyReportsFeedAction();
    expect(updatedFeed.success).toBe(true);
    if (!updatedFeed.success) return;

    const stillVisible = updatedFeed.data.some((r) => r.id === targetReport.id);
    expect(stillVisible).toBe(false);
  });
});
