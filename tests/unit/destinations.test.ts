import { describe, it, expect } from "vitest";
import { getDestinations, getDestinationBySlug } from "@/features/destinations/actions";
import { ALL_INDIAN_STATES } from "@/features/destinations/statesData";

describe("Destination Safety Directory Actions", () => {
  it("retrieves all 36 Indian states and UT destinations without filters", async () => {
    const result = await getDestinations();
    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.data.length).toBe(36);

    // Verify presence of major solo travel destinations
    const names = result.data.map((d) => d.name);
    expect(names).toContain("Jaipur");
    expect(names).toContain("Bengaluru");
    expect(names).toContain("Mumbai");
    expect(names).toContain("Kochi");
    expect(names).toContain("Gangtok");
    expect(names).toContain("Leh");
    expect(names).toContain("Panaji");
    expect(names).toContain("Port Blair");
  });

  it("verifies comprehensive coverage of all 28 states and 8 union territories", async () => {
    const result = await getDestinations();
    expect(result.success).toBe(true);
    if (!result.success) return;

    const availableStates = new Set(result.data.map((d) => d.state.toLowerCase()));

    // Ensure all 36 defined Indian states & UTs exist in the returned list
    for (const item of ALL_INDIAN_STATES) {
      expect(availableStates.has(item.name.toLowerCase())).toBe(true);
    }
  });

  it("filters destinations by geographic region correctly", async () => {
    // Test North-East region (8 states)
    const neResult = await getDestinations(undefined, undefined, "North-East");
    expect(neResult.success).toBe(true);
    if (neResult.success) {
      expect(neResult.data.length).toBe(8);
      const neNames = neResult.data.map((d) => d.name);
      expect(neNames).toContain("Gangtok");
      expect(neNames).toContain("Shillong");
      expect(neNames).toContain("Guwahati");
    }

    // Test Union Territory region (8 UTs)
    const utResult = await getDestinations(undefined, undefined, "Union Territory");
    expect(utResult.success).toBe(true);
    if (utResult.success) {
      expect(utResult.data.length).toBe(8);
      const utNames = utResult.data.map((d) => d.name);
      expect(utNames).toContain("New Delhi");
      expect(utNames).toContain("Leh");
      expect(utNames).toContain("Srinagar");
      expect(utNames).toContain("Puducherry");
      expect(utNames).toContain("Port Blair");
    }

    // Test South region (5 states)
    const southResult = await getDestinations(undefined, undefined, "South");
    expect(southResult.success).toBe(true);
    if (southResult.success) {
      expect(southResult.data.length).toBe(5);
      const southNames = southResult.data.map((d) => d.name);
      expect(southNames).toContain("Bengaluru");
      expect(southNames).toContain("Kochi");
      expect(southNames).toContain("Chennai");
      expect(southNames).toContain("Hyderabad");
      expect(southNames).toContain("Visakhapatnam");
    }
  });

  it("filters destinations by state correctly", async () => {
    const result = await getDestinations(undefined, "Goa");
    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.data.length).toBe(1);
    expect(result.data[0].name).toBe("Panaji");
    expect(result.data[0].state).toBe("Goa");
  });

  it("searches across city name, state, and overview text", async () => {
    // Search by state name
    const stateSearch = await getDestinations("Sikkim");
    expect(stateSearch.success).toBe(true);
    if (stateSearch.success) {
      expect(stateSearch.data.length).toBeGreaterThanOrEqual(1);
      expect(stateSearch.data[0].name).toBe("Gangtok");
    }

    // Search by city name
    const citySearch = await getDestinations("bengaluru");
    expect(citySearch.success).toBe(true);
    if (citySearch.success) {
      expect(citySearch.data.length).toBe(1);
      expect(citySearch.data[0].name).toBe("Bengaluru");
    }
  });

  it("returns empty array for non-matching search term", async () => {
    const result = await getDestinations("NonExistentCityXYZ999");
    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.data).toEqual([]);
  });

  it("retrieves full destination safety dossiers across diverse Indian regions by slug", async () => {
    const slugsToTest = [
      "jaipur",
      "panaji",
      "kochi",
      "gangtok",
      "leh",
      "visakhapatnam",
      "kolkata",
      "port-blair"
    ];

    for (const slug of slugsToTest) {
      const result = await getDestinationBySlug(slug);
      expect(result.success).toBe(true);
      if (!result.success) continue;

      const dossier = result.data;
      expect(dossier.slug).toBe(slug);
      expect(dossier.safetyScore).toBeGreaterThanOrEqual(7.0);
      expect(dossier.curatedTips.length).toBeGreaterThan(0);
      expect(dossier.emergencyContacts.length).toBeGreaterThan(0);
      expect(dossier.latitude).toBeDefined();
      expect(dossier.longitude).toBeDefined();
    }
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
