import { describe, it, expect } from "vitest";
import {
  WEATHER_HOTSPOTS,
  WEATHER_SURVIVAL_RULES,
  DISASTER_HELPLINES,
  calculateWeatherTransitRisk,
} from "@/features/weather/data";
import type { WeatherRiskAssessmentInput } from "@/features/weather/types";

describe("Phase 20: Monsoon, Hill-Station & Extreme Weather Safety Sentinel Tests", () => {
  describe("1. High-Risk Hotspot Directory Invariants", () => {
    it("ensures major documented monsoon and landslide corridors in India are indexed", () => {
      expect(WEATHER_HOTSPOTS.length).toBeGreaterThanOrEqual(6);

      const locations = WEATHER_HOTSPOTS.map((h) => h.locationName);
      expect(locations.some((l) => l.includes("Milan Subway"))).toBe(true);
      expect(locations.some((l) => l.includes("Minto Bridge"))).toBe(true);
      expect(locations.some((l) => l.includes("Yamuna Expressway"))).toBe(true);
      expect(locations.some((l) => l.includes("Outer Ring Road"))).toBe(true);
      expect(locations.some((l) => l.includes("Mandi"))).toBe(true);
      expect(locations.some((l) => l.includes("Wayanad"))).toBe(true);
    });

    it("verifies every hotspot provides concrete, non-empty advice and alternative routes", () => {
      WEATHER_HOTSPOTS.forEach((h) => {
        expect(h.criticalVulnerability.length).toBeGreaterThan(20);
        expect(h.soloFemaleAdvice.length).toBeGreaterThan(20);
        expect(h.alternativeSafeRoute.length).toBeGreaterThan(15);
        expect(h.emergencyHelpline.length).toBeGreaterThan(3);
        expect(["green", "yellow", "orange", "red"]).toContain(h.alertLevel);
      });
    });

    it("verifies Mumbai Milan Subway directs travelers to elevated flyovers", () => {
      const milan = WEATHER_HOTSPOTS.find((h) => h.id === "mumbai-milan-subway");
      expect(milan).toBeDefined();
      if (!milan) return;

      expect(milan.alternativeSafeRoute.toLowerCase()).toContain("flyover");
      expect(milan.emergencyHelpline).toContain("1916");
    });
  });

  describe("2. Field Survival Rules & Evacuation Protocols", () => {
    it("verifies the 2-inch electric window short-circuit rule is marked critical", () => {
      const windowRule = WEATHER_SURVIVAL_RULES.find((r) => r.id === "rule-power-windows");
      expect(windowRule).toBeDefined();
      if (!windowRule) return;

      expect(windowRule.urgency).toBe("critical");
      expect(windowRule.rule).toContain("2 inches");
      expect(windowRule.rationale).toContain("short-circuit");
    });

    it("verifies the 5:00 PM mountain curfew rule prohibits night transit in the ghats", () => {
      const curfewRule = WEATHER_SURVIVAL_RULES.find((r) => r.id === "rule-mountain-sunset-curfew");
      expect(curfewRule).toBeDefined();
      if (!curfewRule) return;

      expect(curfewRule.urgency).toBe("critical");
      expect(curfewRule.rule).toContain("5:00 PM");
      expect(curfewRule.rationale).toContain("Falling boulders");
    });

    it("verifies three-wheeler auto evacuation threshold is 8 inches of water", () => {
      const autoRule = WEATHER_SURVIVAL_RULES.find((r) => r.id === "rule-auto-rickshaw-water");
      expect(autoRule).toBeDefined();
      if (!autoRule) return;

      expect(autoRule.urgency).toBe("critical");
      expect(autoRule.rule).toContain("8 inches");
    });
  });

  describe("3. Tactical Transit Risk Calculation Engine", () => {
    it("assigns critical or high risk to a solo female traveler taking a late-night auto in heavy monsoon flooding", () => {
      const input: WeatherRiskAssessmentInput = {
        region: "Mumbai MMR",
        hazardType: "monsoon_flood",
        transitMode: "auto_rickshaw",
        timeOfDay: "late_night",
        hasCompanion: false,
      };

      const result = calculateWeatherTransitRisk(input);
      expect(result.score).toBeGreaterThanOrEqual(80);
      expect(["high", "critical"]).toContain(result.riskTier);
      expect(result.mitigationSteps.some((m) => m.includes("windows"))).toBe(true);
      expect(result.mitigationSteps.some((m) => m.includes("auto-rickshaws"))).toBe(true);
    });

    it("assigns low risk to accompanied travelers taking an underground/elevated metro during daytime", () => {
      const input: WeatherRiskAssessmentInput = {
        region: "Delhi NCR",
        hazardType: "monsoon_flood",
        transitMode: "metro_train",
        timeOfDay: "daylight",
        hasCompanion: true,
      };

      const result = calculateWeatherTransitRisk(input);
      expect(result.score).toBeLessThanOrEqual(50);
      expect(["low", "moderate"]).toContain(result.riskTier);
      expect(result.mitigationSteps.some((m) => m.includes("Metro is the safest"))).toBe(true);
    });

    it("flags highway dense fog journeys with appropriate expressway warnings", () => {
      const input: WeatherRiskAssessmentInput = {
        region: "Northern Plains",
        hazardType: "dense_fog",
        transitMode: "night_bus",
        timeOfDay: "early_morning",
        hasCompanion: false,
      };

      const result = calculateWeatherTransitRisk(input);
      expect(result.mitigationSteps.some((m) => m.includes("toll plazas"))).toBe(true);
      expect(result.primaryWarning.toLowerCase()).toContain("fog");
    });
  });

  describe("4. Disaster Response & Rescue Directory Invariants", () => {
    it("ensures NDRF, NHAI, Rail Madad, and Emergency 112 are present", () => {
      const numbers = DISASTER_HELPLINES.map((h) => h.number);
      expect(numbers).toContain("1078"); // NDRF
      expect(numbers).toContain("1033"); // NHAI
      expect(numbers).toContain("139");  // Rail Madad
      expect(numbers).toContain("112");  // Emergency 112
    });
  });
});
