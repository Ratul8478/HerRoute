import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { getNearbySafetyResources } from "@/features/map/actions";
import { getDestinationBySlug } from "@/features/destinations/actions";
import { getEmergencyHelplinesAction, generateSosMessageAction } from "@/features/emergency/actions";
import { addTrustedContact, getTrustedContacts, __resetMockContacts } from "@/features/contacts/actions";
import { createTrip, getTripById, getSharedTripByToken, __resetMockTrips } from "@/features/trips/actions";
import { createCheckIn, confirmCheckIn, __resetMockCheckIns } from "@/features/checkins/actions";
import { triggerEscalationCheck } from "@/features/checkins/escalation";
import { submitSafetyReportAction, flagSafetyReportAction, getSafetyReportsFeedAction, __resetMockReports } from "@/features/reports/actions";
import { getAdminOverviewStatsAction, getModerationQueueAction, performModerationActionAction, getAuditLogsAction, __resetMockModeration } from "@/features/admin/actions";
import { __setTestSessionUser, __clearTestSessionUser } from "@/lib/auth/session";

describe("E2E Full Platform Life-Cycle: Solo Female Traveler Journey", () => {
  beforeEach(async () => {
    __clearTestSessionUser();
    await __resetMockContacts();
    await __resetMockTrips();
    await __resetMockCheckIns();
    await __resetMockReports();
    await __resetMockModeration();
  });

  afterEach(() => {
    __clearTestSessionUser();
  });

  it("1. Step 1: Browse safety intel & explore destinations before traveling", async () => {
    // 1. Check destination dossier for Jaipur
    const destRes = await getDestinationBySlug("jaipur");
    expect(destRes.success).toBe(true);
    if (!destRes.success) return;

    expect(destRes.data.name).toBe("Jaipur");
    expect(destRes.data.safetyScore).toBeGreaterThanOrEqual(7.0);
    expect(destRes.data.verifiedResources.length).toBeGreaterThan(0);

    // 2. Spatial lookup for nearest verified police station
    const stationsRes = await getNearbySafetyResources(26.9124, 75.7873, 10000);
    expect(stationsRes.success).toBe(true);
    if (!stationsRes.success) return;

    expect(stationsRes.data.length).toBeGreaterThan(0);
    expect(stationsRes.data[0].phonePrimary).toBeDefined();
  });

  it("2. Step 2: Emergency Hub & SOS alert generation readiness", async () => {
    // 1. Verify 112 National Emergency is loaded
    const helplinesRes = await getEmergencyHelplinesAction();
    expect(helplinesRes.success).toBe(true);
    if (!helplinesRes.success) return;

    const n112 = helplinesRes.data.find((h) => h.code === "112");
    expect(n112?.telUri).toBe("tel:112");

    // 2. Build live SOS GPS message
    const sosRes = await generateSosMessageAction({
      latitude: 26.9124,
      longitude: 75.7873,
      accuracyMeters: 10,
      customNote: "Waiting at railway taxi stand",
      recipientPhones: ["+919876543210"],
    });

    expect(sosRes.success).toBe(true);
    if (!sosRes.success) return;
    expect(sosRes.data.formattedSmsText).toContain("dial National Emergency 112");
    expect(sosRes.data.whatsappUrl).toContain("wa.me");
  });

  it("3. Step 3: Register trusted emergency contacts with strict limit of 5", async () => {
    // Add 5 trusted contacts
    for (let i = 1; i <= 5; i++) {
      const addRes = await addTrustedContact({
        name: `Emergency Guardian ${i}`,
        relationship: i === 1 ? ("Parent" as any) : ("Sister" as any),
        phone: `+91987654321${i}`,
        email: `guardian${i}@example.com`,
        notifyBySms: true,
        notifyByEmail: true,
      });
      expect(addRes.success).toBe(true);
    }

    // 6th contact should be rejected
    const sixthRes = await addTrustedContact({
      name: "Excess Contact",
      relationship: "Friend",
      phone: "+919876543299",
      notifyBySms: true,
      notifyByEmail: false,
    });
    expect(sixthRes.success).toBe(false);
    if (sixthRes.success) return;
    expect(sixthRes.error.code).toBe("VALIDATION_FAILED");
    expect(sixthRes.error.message).toContain("maximum of 5 trusted contacts");
  });

  it("4. Step 4: Plan a solo journey and generate cryptographic share token", async () => {
    const tripRes = await createTrip({
      title: "Jaipur Heritage Solo Trip",
      destinationId: "11111111-1111-1111-1111-111111111111",
      startDate: "2026-12-01",
      endDate: "2026-12-05",
      notes: "Staying at verified hostel near MI Road",
    });

    expect(tripRes.success).toBe(true);
    if (!tripRes.success) return;

    expect(tripRes.data.id).toBeDefined();
    expect(tripRes.data.shareToken).toBeDefined();
    expect(tripRes.data.shareToken?.length).toBe(48);

    // Verify read-only live tracking via share token
    const sharedRes = await getSharedTripByToken(tripRes.data.shareToken!);
    expect(sharedRes.success).toBe(true);
    if (!sharedRes.success) return;
    expect(sharedRes.data.tripTitle).toBe("Jaipur Heritage Solo Trip");
  });

  it("5. Step 5: Schedule check-in, confirm safety, and test escalation check", async () => {
    // 1. Create a trip first
    const tripRes = await createTrip({
      title: "Udaipur Lakes",
      startDate: "2026-12-10",
      endDate: "2026-12-12",
      notes: "Lake Pichola boat cruise",
    });
    expect(tripRes.success).toBe(true);
    if (!tripRes.success) return;

    const tripId = tripRes.data.id;

    // 2. Schedule a check-in
    const futureTime = new Date(Date.now() + 3600000).toISOString();
    const checkinRes = await createCheckIn({
      tripId,
      scheduledFor: futureTime,
      gracePeriodMinutes: 30,
      note: "Reaching hotel by auto",
    });

    expect(checkinRes.success).toBe(true);
    if (!checkinRes.success) return;

    const checkInId = checkinRes.data.id;
    expect(checkinRes.data.status).toBe("pending");

    // 3. User taps "I'm Safe" 1-tap confirmation
    const confirmRes = await confirmCheckIn({
      checkInId,
      note: "Reached hotel safely",
    });
    expect(confirmRes.success).toBe(true);
    if (!confirmRes.success) return;
    expect(confirmRes.data.status).toBe("completed");

    // 4. Run background escalation check
    const escalationRes = await triggerEscalationCheck();
    expect(escalationRes.processed).toBeDefined();
  });

  it("6. Step 6: Submit community safety report and flag inappropriate content", async () => {
    // 1. Submit community report
    const reportRes = await submitSafetyReportAction({
      category: "poor_lighting",
      severity: 3,
      title: "Dark pathway under metro flyover",
      description: "Streetlights currently not functioning. Take the brightly lit main road instead.",
      latitude: 26.9124,
      longitude: 75.7873,
      consentToPublish: true,
    });

    expect(reportRes.success).toBe(true);
    if (!reportRes.success) return;

    const reportId = reportRes.data.id;

    // 2. Community flags spam 3 times from distinct users -> triggers auto-quarantine
    __setTestSessionUser({
      id: "e2e-flagger-1",
      email: "f1@herroute.in",
      displayName: "F1",
      role: "user",
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    await flagSafetyReportAction({ reportId, reason: "spam", notes: "Fake commercial promotion" });

    __setTestSessionUser({
      id: "e2e-flagger-2",
      email: "f2@herroute.in",
      displayName: "F2",
      role: "user",
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    await flagSafetyReportAction({ reportId, reason: "misinformation" });

    __setTestSessionUser({
      id: "e2e-flagger-3",
      email: "f3@herroute.in",
      displayName: "F3",
      role: "user",
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    const finalFlag = await flagSafetyReportAction({ reportId, reason: "abusive_language" });
    __clearTestSessionUser();

    expect(finalFlag.success).toBe(true);
    if (!finalFlag.success) return;
    expect(finalFlag.data.quarantined).toBe(true);

    // 3. Admin review and moderation
    const modRes = await performModerationActionAction({
      reportId,
      action: "reject",
      reasonNotes: "Confirmed spam advertisement. Permanently rejected.",
    });

    expect(modRes.success).toBe(true);

    // 4. Verify immutable audit log
    const auditRes = await getAuditLogsAction({ action: "report_reject" });
    expect(auditRes.success).toBe(true);
    if (!auditRes.success) return;
    const logItem = auditRes.data.find((e) => e.entityId === reportId);
    expect(logItem).toBeDefined();
  });
});
