import { describe, it, expect } from "vitest";
import {
  ROOM_AUDIT_ITEMS,
  DETECTION_TECHNIQUES,
  HOTEL_SELECTION_RULES,
} from "@/features/stays/data";

describe("Accommodation Security & Room Safety Auditor Tests", () => {
  describe("1. 10-Point Room Audit Invariants", () => {
    it("ensures exactly 10 inspection criteria are defined", () => {
      expect(ROOM_AUDIT_ITEMS.length).toBe(10);
    });

    it("verifies the total weight of all 10 audit items sums to exactly 100%", () => {
      const totalWeight = ROOM_AUDIT_ITEMS.reduce((sum, item) => sum + item.weight, 0);
      expect(totalWeight).toBe(100);
    });

    it("ensures essential physical security items are flagged as mandatory", () => {
      const mandatoryItems = ROOM_AUDIT_ITEMS.filter((i) => i.isMandatory);
      expect(mandatoryItems.length).toBeGreaterThanOrEqual(4);

      const mandatoryIds = mandatoryItems.map((i) => i.id);
      expect(mandatoryIds).toContain("internal-deadbolt");
      expect(mandatoryIds).toContain("window-balcony-locks");
      expect(mandatoryIds).toContain("mirror-gap-test");
      expect(mandatoryIds).toContain("ir-camera-scan");
    });
  });

  describe("2. Room Security Scoring Calculation & Risk Thresholds", () => {
    function calculateRoomScore(checkedIds: string[]): {
      score: number;
      category: "excellent" | "moderate" | "high_risk";
    } {
      const score = ROOM_AUDIT_ITEMS.reduce((sum, item) => {
        return checkedIds.includes(item.id) ? sum + item.weight : sum;
      }, 0);

      let category: "excellent" | "moderate" | "high_risk" = "high_risk";
      if (score >= 90) category = "excellent";
      else if (score >= 70) category = "moderate";

      return { score, category };
    }

    it("calculates 0 score and high_risk when no items are checked", () => {
      const res = calculateRoomScore([]);
      expect(res.score).toBe(0);
      expect(res.category).toBe("high_risk");
    });

    it("calculates 100 score and excellent when all 10 items are verified", () => {
      const allIds = ROOM_AUDIT_ITEMS.map((i) => i.id);
      const res = calculateRoomScore(allIds);
      expect(res.score).toBe(100);
      expect(res.category).toBe("excellent");
    });

    it("evaluates moderate security score accurately", () => {
      // Check items totaling 75 points
      const sampleIds = [
        "internal-deadbolt", // 15
        "window-balcony-locks", // 15
        "mirror-gap-test", // 10
        "ir-camera-scan", // 15
        "desk-phone-connection", // 10
        "peephole-integrity", // 10
      ];
      const res = calculateRoomScore(sampleIds);
      expect(res.score).toBe(75);
      expect(res.category).toBe("moderate");
    });
  });

  describe("3. Hidden Camera & Optical Detection Techniques", () => {
    it("covers all 4 primary surveillance vectors in hospitality rooms", () => {
      const threats = DETECTION_TECHNIQUES.map((t) => t.threatType);
      expect(threats).toContain("infrared_night_vision");
      expect(threats).toContain("hidden_pinhole_camera");
      expect(threats).toContain("two_way_mirror");
      expect(threats).toContain("compromised_peephole");
    });

    it("verifies each technique details clear red flag indicators and safe indicators", () => {
      DETECTION_TECHNIQUES.forEach((tech) => {
        expect(tech.stepByStep.length).toBeGreaterThanOrEqual(3);
        expect(tech.redFlagSign.length).toBeGreaterThan(15);
        expect(tech.safeSign.length).toBeGreaterThan(15);
      });
    });
  });

  describe("4. Hotel Selection & Floor Rules", () => {
    it("enforces Floor 2 to 4 safety recommendation with fire ladder justification", () => {
      const floorRule = HOTEL_SELECTION_RULES.find((r) => r.id === "floor-selection");
      expect(floorRule).toBeDefined();
      if (!floorRule) return;

      expect(floorRule.title).toContain("Floors 2 to 4");
      expect(floorRule.rule).toContain("2nd and 4th floors");
      expect(floorRule.rationale).toContain("fire truck");
    });

    it("enforces reception room number assignment privacy", () => {
      const roomNumRule = HOTEL_SELECTION_RULES.find((r) => r.id === "reception-desk-protocol");
      expect(roomNumRule).toBeDefined();
      if (!roomNumRule) return;

      expect(roomNumRule.rule.toLowerCase()).toContain("room number");
    });
  });
});
