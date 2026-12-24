import { describe, it, expect } from "vitest";
import { calculateHaversineDistance, formatDistance } from "@/lib/geo/haversine";
import { getNearbySafetyResources, getNearbySafetyReports } from "@/features/map/actions";
import { computeAreaSafetyScore } from "@/features/map/safety-score";

describe("Spatial Geo Utilities & Distance Calculations", () => {
  it("calculates 0 meters for identical coordinates", () => {
    const dist = calculateHaversineDistance(26.9124, 75.7873, 26.9124, 75.7873);
    expect(dist).toBe(0);
  });

  it("calculates accurate geodesic distance between Delhi and Jaipur (~238 km)", () => {
    const delhiLat = 28.6139;
    const delhiLng = 77.2090;
    const jaipurLat = 26.9124;
    const jaipurLng = 75.7873;

    const distMeters = calculateHaversineDistance(delhiLat, delhiLng, jaipurLat, jaipurLng);
    const distKm = distMeters / 1000;

    // Actual geodesic distance is ~238-242 km
    expect(distKm).toBeGreaterThan(235);
    expect(distKm).toBeLessThan(245);
  });

  it("formats distances under 1000 meters into integer meters", () => {
    expect(formatDistance(450.4)).toBe("450 m");
    expect(formatDistance(85)).toBe("85 m");
  });

  it("formats distances of 1000 meters or greater into kilometers with 1 decimal", () => {
    expect(formatDistance(1200)).toBe("1.2 km");
    expect(formatDistance(24560)).toBe("24.6 km");
  });
});

describe("Proximity Resource Actions", () => {
  it("rejects invalid out-of-range latitude", async () => {
    const result = await getNearbySafetyResources(105.0, 75.78);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.message).toContain("Invalid geographic coordinates");
    }
  });

  it("rejects invalid out-of-range longitude", async () => {
    const result = await getNearbySafetyResources(26.91, 195.0);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.message).toContain("Invalid geographic coordinates");
    }
  });

  it("returns verified resources near Jaipur within 25km radius sorted by proximity", async () => {
    // Center of Jaipur
    const result = await getNearbySafetyResources(26.9124, 75.7873, 25000);
    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.data.length).toBeGreaterThan(0);

    // Verify sorted ascending by distance
    for (let i = 1; i < result.data.length; i++) {
      expect(result.data[i].distanceMeters).toBeGreaterThanOrEqual(
        result.data[i - 1].distanceMeters
      );
    }

    // Verify all returned resources are verified
    result.data.forEach((res) => {
      expect(res.verifiedByTeam).toBe(true);
      expect(res.phonePrimary.length).toBeGreaterThan(0);
    });
  });

  it("returns verified community safety reports near Mumbai within 30km", async () => {
    const result = await getNearbySafetyReports(19.0760, 72.8777, 30000);
    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(Array.isArray(result.data)).toBe(true);
  });

  it("returns verified Kolkata, West Bengal safety resources by default", async () => {
    const result = await getNearbySafetyResources(22.5726, 88.3639, 10000);
    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.data.length).toBeGreaterThanOrEqual(4);
    expect(result.data.some((r) => r.address.includes("Kolkata") || r.address.includes("Howrah"))).toBe(true);
  });

  it("computes composite Area Safety Score from nearby resources and hazard reports", async () => {
    const [resResult, repResult] = await Promise.all([
      getNearbySafetyResources(26.9124, 75.7873, 25000),
      getNearbySafetyReports(26.9124, 75.7873, 25000),
    ]);
    expect(resResult.success).toBe(true);
    expect(repResult.success).toBe(true);
    if (!resResult.success || !repResult.success) return;

    const breakdown = computeAreaSafetyScore(resResult.data, repResult.data);
    expect(breakdown.score).toBeGreaterThanOrEqual(1.5);
    expect(breakdown.score).toBeLessThanOrEqual(9.8);
    expect(["Good verified coverage", "Moderate verified coverage", "Limited verified data"]).toContain(breakdown.label);
  });
});
