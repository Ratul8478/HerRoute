import { describe, it, expect } from "vitest";
import {
  METRO_SAFETY_DIRECTORY,
  PREPAID_BOOTHS_DIRECTORY,
  TRANSIT_SAFETY_RULES,
} from "@/features/transit/data";

describe("India Transit Safety & Night Navigation Intelligence Tests", () => {
  describe("1. Metro Women Coach Directory Invariants", () => {
    it("ensures all major Indian metros are indexed with complete security specifications", () => {
      expect(METRO_SAFETY_DIRECTORY.length).toBeGreaterThanOrEqual(5);

      METRO_SAFETY_DIRECTORY.forEach((metro) => {
        expect(metro.city.length).toBeGreaterThan(0);
        expect(metro.systemName.length).toBeGreaterThan(0);
        expect(metro.womenCoachLocation.length).toBeGreaterThan(0);
        expect(metro.penaltyRules.length).toBeGreaterThan(0);
        expect(metro.emergencyHelpline.length).toBeGreaterThan(0);
        expect(metro.operatingHours.length).toBeGreaterThan(0);
        expect(metro.keySafetyFeatures.length).toBeGreaterThanOrEqual(2);
      });
    });

    it("verifies Delhi DMRC correctly designates the first coach and Section 64 penalty", () => {
      const dmrc = METRO_SAFETY_DIRECTORY.find((m) => m.id === "delhi-dmrc");
      expect(dmrc).toBeDefined();
      if (!dmrc) return;

      expect(dmrc.womenCoachLocation).toContain("First Coach");
      expect(dmrc.penaltyRules).toContain("Section 64");
      expect(dmrc.penaltyRules).toContain("250");
    });

    it("verifies Mumbai suburban railway includes GRP 1512 helpline and ladies coach details", () => {
      const mumbai = METRO_SAFETY_DIRECTORY.find((m) => m.id === "mumbai-suburban-metro");
      expect(mumbai).toBeDefined();
      if (!mumbai) return;

      expect(mumbai.emergencyHelpline).toContain("1512");
      expect(mumbai.womenCoachLocation.toLowerCase()).toContain("ladies compartments");
    });
  });

  describe("2. Verified Traffic Police Pre-Paid Booths Directory", () => {
    it("ensures key high-risk arrival hubs (NDLS, CSMT, Howrah, Jaipur, Bengaluru) are documented", () => {
      const hubs = PREPAID_BOOTHS_DIRECTORY.map((b) => b.transitHubName);

      expect(hubs.some((h) => h.includes("New Delhi Railway Station"))).toBe(true);
      expect(hubs.some((h) => h.includes("Chhatrapati Shivaji Maharaj Terminus"))).toBe(true);
      expect(hubs.some((h) => h.includes("Howrah"))).toBe(true);
      expect(hubs.some((h) => h.includes("Jaipur Junction"))).toBe(true);
      expect(hubs.some((h) => h.includes("Bengaluru"))).toBe(true);
    });

    it("verifies every pre-paid booth has explicit physical counter coordinates and grievance numbers", () => {
      PREPAID_BOOTHS_DIRECTORY.forEach((booth) => {
        expect(booth.counterLocation.length).toBeGreaterThan(10);
        expect(booth.verificationTip.length).toBeGreaterThan(15);
        expect(booth.policeHelpline.length).toBeGreaterThan(2);
      });
    });
  });

  describe("3. Tactical Transit Safety Guidelines", () => {
    it("enforces critical child-lock verification for private cabs", () => {
      const childLockRule = TRANSIT_SAFETY_RULES.find((r) => r.id === "cab-child-lock-check");
      expect(childLockRule).toBeDefined();
      if (!childLockRule) return;

      expect(childLockRule.severity).toBe("critical");
      expect(childLockRule.guideline.toLowerCase()).toContain("child-lock");
    });

    it("enforces Rail Madad 139 hotline for on-board train security", () => {
      const railRule = TRANSIT_SAFETY_RULES.find((r) => r.id === "train-rpf-escort");
      expect(railRule).toBeDefined();
      if (!railRule) return;

      expect(railRule.helplineShortcode).toBe("139");
      expect(railRule.guideline).toContain("RPF");
    });
  });
});
