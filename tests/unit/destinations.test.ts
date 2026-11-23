import { describe, it, expect } from "vitest";
import { getDestinations, getDestinationBySlug } from "@/features/destinations/actions";

describe("Destination Safety Directory Actions", () => {
  it("retrieves curated destinations without filters", async () => {
    const result = await getDestinations();
    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.data.length).toBeGreaterThanOrEqual(5);

    // Verify presence of major solo travel destinations
    const names = result.data.map((d) => d.name);
    expect(names).toContain("Jaipur");
    expect(names).toContain("Bengaluru");
    expect(names).toContain("Mumbai");
  });

  it("filters destinations by state correctly", async () => {
    const result = await getDestinations(undefined, "Rajasthan");
    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.data.length).toBeGreaterThanOrEqual(1);

    result.data.forEach((d) => {
      expect(d.state).toBe("Rajasthan");
    });
  });

  it("filters destinations by search query", async () => {
    const result = await getDestinations("bengaluru");
    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.data.length).toBe(1);
    expect(result.data[0].name).toBe("Bengaluru");
  });

  it("returns empty array for non-matching search term", async () => {
    const result = await getDestinations("NonExistentCityXYZ999");
    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.data).toEqual([]);
  });

  it("retrieves full destination safety dossier by slug", async () => {
    const result = await getDestinationBySlug("jaipur");
    expect(result.success).toBe(true);
    if (!result.success) return;

    const dossier = result.data;
    expect(dossier.name).toBe("Jaipur");
    expect(dossier.safetyScore).toBeGreaterThan(0);
    expect(dossier.curatedTips.length).toBeGreaterThan(0);
    expect(dossier.emergencyContacts.length).toBeGreaterThan(0);
    expect(dossier.verifiedResources.length).toBeGreaterThan(0);
  });

  it("returns error result for invalid or empty slug", async () => {
    const emptyResult = await getDestinationBySlug("");
    expect(emptyResult.success).toBe(false);

    const nonExistent = await getDestinationBySlug("atlantis");
    expect(nonExistent.success).toBe(false);
    if (!nonExistent.success) {
      expect(nonExistent.error.message).toContain("not found in directory");
    }
  });
});
