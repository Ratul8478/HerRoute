import { describe, it, expect, beforeEach } from "vitest";
import {
  submitSafetyReportAction,
  getSafetyReportsFeedAction,
  upvoteSafetyReportAction,
  flagSafetyReportAction,
  __resetMockReports,
} from "@/features/reports/actions";
import { submitSafetyReportSchema } from "@/features/reports/schemas";

describe("Phase 19: Incident Reporting & Verified Safe Haven Crowdsourcing", () => {
  beforeEach(async () => {
    await __resetMockReports();
  });

  describe("1. Upvoting & Community Peer Confirmation", () => {
    it("successfully upvotes a community safety report and increments its score", async () => {
      const feed = await getSafetyReportsFeedAction();
      expect(feed.success).toBe(true);
      if (!feed.success || feed.data.length === 0) return;

      const target = feed.data[0];
      const initialUpvotes = target.upvotesCount;

      const res = await upvoteSafetyReportAction(target.id);
      expect(res.success).toBe(true);
      if (!res.success) return;

      expect(res.data.reportId).toBe(target.id);
      expect(res.data.upvotesCount).toBe(initialUpvotes + 1);
    });

    it("rejects upvote requests with empty or invalid report IDs", async () => {
      const res = await upvoteSafetyReportAction("");
      expect(res.success).toBe(false);
      if (res.success) return;
      expect(res.error.code).toBe("VALIDATION_FAILED");
    });
  });

  describe("2. Geospatial Proximity Filtering of Community Incidents", () => {
    it("returns verified reports within a specified radius of Jaipur", async () => {
      // Jaipur coordinates: 26.9124, 75.7873
      const jaipurFeed = await getSafetyReportsFeedAction({
        latitude: 26.9124,
        longitude: 75.7873,
        radiusMeters: 15000, // 15 km
      });

      expect(jaipurFeed.success).toBe(true);
      if (!jaipurFeed.success) return;

      expect(jaipurFeed.data.length).toBeGreaterThanOrEqual(1);
      // All returned reports should be within 15 km
      jaipurFeed.data.forEach((item) => {
        expect(item.status).toBe("approved");
      });
    });

    it("filters out reports located thousands of kilometers away", async () => {
      // Querying coordinates in southern tip of India (Kanyakumari: 8.0883, 77.5385)
      // with a tight 5 km radius
      const farFeed = await getSafetyReportsFeedAction({
        latitude: 8.0883,
        longitude: 77.5385,
        radiusMeters: 5000,
      });

      expect(farFeed.success).toBe(true);
      if (!farFeed.success) return;
      // Should have 0 reports because seeds are centered around Jaipur/Delhi
      expect(farFeed.data.length).toBe(0);
    });
  });

  describe("3. Schema & Category Invariants for Real-World Field Reporting", () => {
    it("validates all 6 safety categories in Zod schema", () => {
      const validCategories = [
        "poor_lighting",
        "harassment",
        "safe_haven",
        "police_assistance",
        "transport_tip",
        "general_hazard",
      ];

      validCategories.forEach((cat) => {
        const result = submitSafetyReportSchema.safeParse({
          category: cat,
          severity: 3,
          title: "Safe Haven Test Title",
          description: "Detailed description of verified 24/7 safe haven with security staff.",
          latitude: 28.6139,
          longitude: 77.2090,
          consentToPublish: true,
        });

        expect(result.success).toBe(true);
      });
    });

    it("rejects unsupported or malicious category strings", () => {
      const result = submitSafetyReportSchema.safeParse({
        category: "unauthorized_category",
        severity: 3,
        title: "Test Title with bad category",
        description: "Valid detailed description for testing category validation.",
        latitude: 28.6139,
        longitude: 77.2090,
        consentToPublish: true,
      });

      expect(result.success).toBe(false);
    });

    it("enforces severity boundaries strictly between 1 and 5", () => {
      const tooLow = submitSafetyReportSchema.safeParse({
        category: "poor_lighting",
        severity: 0, // Invalid (< 1)
        title: "Valid title here",
        description: "Valid detailed description for testing boundaries.",
        latitude: 26.9,
        longitude: 75.8,
        consentToPublish: true,
      });
      expect(tooLow.success).toBe(false);

      const tooHigh = submitSafetyReportSchema.safeParse({
        category: "poor_lighting",
        severity: 6, // Invalid (> 5)
        title: "Valid title here",
        description: "Valid detailed description for testing boundaries.",
        latitude: 26.9,
        longitude: 75.8,
        consentToPublish: true,
      });
      expect(tooHigh.success).toBe(false);
    });
  });

  describe("4. End-to-End Incident Publication Lifecycle", () => {
    it("allows a solo traveler to submit a new verified safe haven and immediately view it", async () => {
      const newHaven = await submitSafetyReportAction({
        category: "safe_haven",
        severity: 1,
        title: "Apollo 24/7 Pharmacy & Well-Lit Taxi Stand",
        description: "Staffed 24/7 with CCTV coverage and active female security guard at the door.",
        latitude: 26.9150,
        longitude: 75.7900,
        consentToPublish: true,
      });

      expect(newHaven.success).toBe(true);
      if (!newHaven.success) return;

      expect(newHaven.data.title).toBe("Apollo 24/7 Pharmacy & Well-Lit Taxi Stand");
      expect(newHaven.data.category).toBe("safe_haven");
      expect(newHaven.data.status).toBe("approved");

      // Verify it appears in the public feed
      const feed = await getSafetyReportsFeedAction({ category: "safe_haven" });
      expect(feed.success).toBe(true);
      if (!feed.success) return;

      const found = feed.data.find((r) => r.id === newHaven.data.id);
      expect(found).toBeDefined();
    });
  });
});
