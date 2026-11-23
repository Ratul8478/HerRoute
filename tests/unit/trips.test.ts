import { describe, it, expect, beforeEach } from "vitest";
import {
  createTrip,
  getTrips,
  getTripById,
  updateTripStatus,
  addTripStop,
  deleteTripStop,
  getSharedTripByToken,
  __resetMockTrips,
} from "@/features/trips/actions";

describe("Trip Management & Public Family Sharing", () => {
  beforeEach(async () => {
    await __resetMockTrips();
  });

  it("creates a planned trip with a secure 48-character share token", async () => {
    const res = await createTrip({
      title: "Jaipur Solo Cultural Trip",
      destinationId: "11111111-1111-1111-1111-111111111111",
      startDate: "2026-04-10",
      endDate: "2026-04-15",
      notes: "Staying near MI Road. Verified daytime auto booths.",
    });

    expect(res.success).toBe(true);
    if (!res.success) return;

    expect(res.data.title).toBe("Jaipur Solo Cultural Trip");
    expect(res.data.status).toBe("planned");
    expect(res.data.shareToken).toBeDefined();
    expect(res.data.shareToken.length).toBe(48); // 24 bytes in hex
  });

  it("rejects trip when end date is earlier than start date", async () => {
    const res = await createTrip({
      title: "Invalid Timeline Trip",
      startDate: "2026-04-15",
      endDate: "2026-04-10",
    });

    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.message).toContain("End date must be on or after start date");
    }
  });

  it("updates trip status through its lifecycle", async () => {
    const createRes = await createTrip({
      title: "Bengaluru Tech & Solo Trek",
      destinationId: "22222222-2222-2222-2222-222222222222",
      startDate: "2026-05-01",
      endDate: "2026-05-05",
    });

    expect(createRes.success).toBe(true);
    if (!createRes.success) return;

    // Transition planned -> active
    const activeRes = await updateTripStatus(createRes.data.id, { status: "active" });
    expect(activeRes.success).toBe(true);
    if (activeRes.success) {
      expect(activeRes.data.status).toBe("active");
    }

    // Transition active -> completed
    const completedRes = await updateTripStatus(createRes.data.id, { status: "completed" });
    expect(completedRes.success).toBe(true);
    if (completedRes.success) {
      expect(completedRes.data.status).toBe("completed");
    }
  });

  it("adds and removes itinerary stops with ordering", async () => {
    const createRes = await createTrip({
      title: "Mumbai Coastal Promenade",
      destinationId: "33333333-3333-3333-3333-333333333333",
      startDate: "2026-06-01",
      endDate: "2026-06-04",
    });

    expect(createRes.success).toBe(true);
    if (!createRes.success) return;

    const stop1 = await addTripStop(createRes.data.id, {
      name: "Bandra Fort Promenade",
      arrivalTime: "16:00",
      departureTime: "18:00",
    });
    expect(stop1.success).toBe(true);
    if (stop1.success) {
      expect(stop1.data.stopOrder).toBe(1);
    }

    const stop2 = await addTripStop(createRes.data.id, {
      name: "Carter Road Cafe Corridor",
      arrivalTime: "18:30",
    });
    expect(stop2.success).toBe(true);
    if (stop2.success) {
      expect(stop2.data.stopOrder).toBe(2);
    }

    // Delete first stop
    if (stop1.success) {
      const delRes = await deleteTripStop(stop1.data.id);
      expect(delRes.success).toBe(true);
    }
  });

  it("retrieves shared trip by token for family viewing without login", async () => {
    const createRes = await createTrip({
      title: "Family Trackable Jaipur Route",
      destinationId: "11111111-1111-1111-1111-111111111111",
      startDate: "2026-07-01",
      endDate: "2026-07-04",
      notes: "Arriving on Shatabdi Express.",
    });

    expect(createRes.success).toBe(true);
    if (!createRes.success) return;

    const token = createRes.data.shareToken;
    const sharedRes = await getSharedTripByToken(token);

    expect(sharedRes.success).toBe(true);
    if (!sharedRes.success) return;

    expect(sharedRes.data.tripTitle).toBe("Family Trackable Jaipur Route");
    expect(sharedRes.data.emergencyHotlines.length).toBeGreaterThan(0);
    expect(sharedRes.data.verifiedAt).toBeDefined();
  });

  it("rejects non-existent or invalid share token", async () => {
    const invalidRes = await getSharedTripByToken("invalid_random_token_12345");
    expect(invalidRes.success).toBe(false);
    if (!invalidRes.success) {
      expect(invalidRes.error.message).toContain("invalid or has expired");
    }
  });
});
