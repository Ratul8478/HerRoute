import { describe, it, expect, beforeEach } from "vitest";
import {
  createCheckIn,
  confirmCheckIn,
  cancelCheckIn,
  getCheckIns,
  getActiveCheckIn,
  __resetMockCheckIns,
} from "@/features/checkins/actions";

describe("Safety Check-In Lifecycle & Actions", () => {
  beforeEach(async () => {
    await __resetMockCheckIns();
  });

  it("creates a scheduled check-in for a future time", async () => {
    const futureTime = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
    const res = await createCheckIn({
      tripId: "test-trip-jaipur",
      scheduledFor: futureTime,
      gracePeriodMinutes: 30,
      note: "Evening arrival at Zostel Jaipur",
    });

    expect(res.success).toBe(true);
    if (!res.success) return;

    expect(res.data.status).toBe("pending");
    expect(res.data.gracePeriodMinutes).toBe(30);
    expect(res.data.checkInNote).toBe("Evening arrival at Zostel Jaipur");
    expect(res.data.completedAt).toBeNull();
  });

  it("rejects check-in scheduled in the past", async () => {
    const pastTime = new Date(Date.now() - 3600 * 1000).toISOString();
    const res = await createCheckIn({
      tripId: "test-trip-jaipur",
      scheduledFor: pastTime,
      gracePeriodMinutes: 30,
    });

    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.message).toContain("must be in the future");
    }
  });

  it("confirms a pending check-in with 1-tap 'I am Safe' action", async () => {
    const futureTime = new Date(Date.now() + 3600 * 1000).toISOString();
    const createRes = await createCheckIn({
      tripId: "test-trip-blr",
      scheduledFor: futureTime,
      gracePeriodMinutes: 15,
    });

    expect(createRes.success).toBe(true);
    if (!createRes.success) return;

    const confirmRes = await confirmCheckIn({
      checkInId: createRes.data.id,
      note: "Reached destination safely",
    });

    expect(confirmRes.success).toBe(true);
    if (!confirmRes.success) return;

    expect(confirmRes.data.status).toBe("completed");
    expect(confirmRes.data.completedAt).toBeDefined();
    expect(confirmRes.data.checkInNote).toBe("Reached destination safely");
  });

  it("cancels a scheduled check-in timer", async () => {
    const futureTime = new Date(Date.now() + 3600 * 1000).toISOString();
    const createRes = await createCheckIn({
      tripId: "test-trip-mum",
      scheduledFor: futureTime,
      gracePeriodMinutes: 30,
    });

    expect(createRes.success).toBe(true);
    if (!createRes.success) return;

    const cancelRes = await cancelCheckIn({ checkInId: createRes.data.id });
    expect(cancelRes.success).toBe(true);

    const listRes = await getCheckIns();
    expect(listRes.success).toBe(true);
    if (listRes.success) {
      const found = listRes.data.find((c) => c.id === createRes.data.id);
      expect(found).toBeUndefined();
    }
  });

  it("returns the earliest active pending check-in via getActiveCheckIn", async () => {
    const timeLater = new Date(Date.now() + 4 * 3600 * 1000).toISOString();
    const timeSooner = new Date(Date.now() + 1 * 3600 * 1000).toISOString();

    await createCheckIn({ tripId: "trip-1", scheduledFor: timeLater });
    const sooner = await createCheckIn({ tripId: "trip-2", scheduledFor: timeSooner });

    const activeRes = await getActiveCheckIn();
    expect(activeRes.success).toBe(true);
    if (!activeRes.success) return;

    expect(activeRes.data).toBeDefined();
    if (sooner.success) {
      expect(activeRes.data?.id).toBe(sooner.data.id);
    }
  });
});
