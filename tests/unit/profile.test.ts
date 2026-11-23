import { describe, it, expect } from "vitest";
import { UpdateProfileSchema, ToggleConsentSchema } from "@/features/profile/schemas";

describe("HerRoute Profile & DPDP Consent Invariants", () => {
  it("validates valid profile update payload", () => {
    const valid = {
      displayName: "Simran Kaur",
      emergencyBio: "Blood Group B+, Asthma, Sister contact +91 9988776655",
      city: "Jaipur",
    };

    const res = UpdateProfileSchema.safeParse(valid);
    expect(res.success).toBe(true);
  });

  it("rejects emergency bio if it exceeds 300 character safety limit", () => {
    const tooLong = {
      displayName: "Simran Kaur",
      emergencyBio: "a".repeat(301),
      city: "Jaipur",
    };

    const res = UpdateProfileSchema.safeParse(tooLong);
    expect(res.success).toBe(false);
  });

  it("validates toggle consent with all supported DPDP purpose codes", () => {
    const supportedPurposes = [
      "account_creation",
      "scheduled_checkin",
      "trusted_contact_share",
      "community_reporting",
      "push_notifications",
    ] as const;

    for (const purpose of supportedPurposes) {
      const res = ToggleConsentSchema.safeParse({
        purposeCode: purpose,
        granted: true,
      });
      expect(res.success).toBe(true);
    }

    const invalidPurpose = ToggleConsentSchema.safeParse({
      purposeCode: "unauthorized_advertising_tracking",
      granted: true,
    });
    expect(invalidPurpose.success).toBe(false);
  });
});
