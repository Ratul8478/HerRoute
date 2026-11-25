import { describe, it, expect, beforeEach } from "vitest";
import {
  createCheckIn,
  __resetMockCheckIns,
} from "@/features/checkins/actions";
import { triggerEscalationCheck } from "@/features/checkins/escalation";
import { GET, POST } from "@/app/api/cron/check-missed-checkins/route";

describe("Automated Escalation Logic & Background Worker", () => {
  beforeEach(async () => {
    await __resetMockCheckIns();
  });

  it("does NOT escalate check-ins that are scheduled in the future", async () => {
    const futureTime = new Date(Date.now() + 2 * 3600 * 1000).toISOString();
    await createCheckIn({
      tripId: "future-trip",
      scheduledFor: futureTime,
      gracePeriodMinutes: 30,
    });

    const result = await triggerEscalationCheck();
    expect(result.escalatedCount).toBe(0);
    expect(result.alertsDispatched.length).toBe(0);
  });

  it("does NOT escalate check-ins that are currently inside their grace period window", async () => {
    // Scheduled 10 mins ago with 30 min grace period -> still has 20 mins grace period remaining
    // For testing, we mock an existing entry in the store
    const scheduled10MinAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();

    // Bypass createCheckIn validation for testing background time progression
    const futureTime = new Date(Date.now() + 1000).toISOString();
    const created = await createCheckIn({
      tripId: "grace-trip",
      scheduledFor: futureTime,
      gracePeriodMinutes: 30,
    });

    if (created.success) {
      created.data.scheduledFor = scheduled10MinAgo;
    }

    const result = await triggerEscalationCheck();
    expect(result.escalatedCount).toBe(0);
    expect(result.alertsDispatched.length).toBe(0);
  });

  it("escalates check-ins that have completely exceeded their grace window", async () => {
    // Scheduled 45 mins ago with 30 min grace period -> 15 mins overdue past grace period
    const scheduled45MinAgo = new Date(Date.now() - 45 * 60 * 1000).toISOString();

    const futureTime = new Date(Date.now() + 1000).toISOString();
    const created = await createCheckIn({
      tripId: "overdue-trip",
      scheduledFor: futureTime,
      gracePeriodMinutes: 30,
    });

    if (created.success) {
      created.data.scheduledFor = scheduled45MinAgo;
      created.data.tripTitle = "Manali Solo Backpacker";
    }

    const result = await triggerEscalationCheck();
    expect(result.escalatedCount).toBe(1);
    expect(result.alertsDispatched.length).toBe(1);

    const alert = result.alertsDispatched[0];
    expect(alert.tripTitle).toBe("Manali Solo Backpacker");
    expect(alert.overdueMinutes).toBeGreaterThanOrEqual(44);
    expect(alert.smsMessage).toContain("HerRoute Safety Alert");
    expect(alert.smsMessage).toContain("call 112");
  });

  it("executes the cron route handler and returns structured JSON summary", async () => {
    const req = new Request("http://localhost:3000/api/cron/check-missed-checkins", {
      method: "GET",
    });

    const res = await GET(req);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.timestamp).toBeDefined();
    expect(typeof data.escalatedCount).toBe("number");
  });
});
