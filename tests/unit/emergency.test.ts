import { describe, it, expect } from "vitest";
import {
  getEmergencyHelplinesAction,
  generateSosMessageAction,
  getNearbyEmergencyStationsAction,
} from "@/features/emergency/actions";
import { INDIA_EMERGENCY_HELPLINES } from "@/features/emergency/constants";

describe("Emergency Hub Actions & Services", () => {
  it("should return official verified Indian emergency helplines", async () => {
    const res = await getEmergencyHelplinesAction();
    expect(res.success).toBe(true);
    if (!res.success) return;

    expect(res.data.length).toBeGreaterThanOrEqual(6);

    const national112 = res.data.find((h) => h.code === "112");
    expect(national112).toBeDefined();
    expect(national112?.telUri).toBe("tel:112");
    expect(national112?.isPrimary).toBe(true);

    const women1090 = res.data.find((h) => h.code === "1090");
    expect(women1090).toBeDefined();
    expect(women1090?.category).toBe("women_power_line");

    const women181 = res.data.find((h) => h.code === "181");
    expect(women181).toBeDefined();

    const rail139 = res.data.find((h) => h.code === "139");
    expect(rail139).toBeDefined();
    expect(rail139?.category).toBe("railway_security");
  });

  it("should format instant SOS alert message with GPS pin and WhatsApp URI", async () => {
    const res = await generateSosMessageAction({
      latitude: 26.9124,
      longitude: 75.7873,
      accuracyMeters: 12,
      customNote: "Cab driver took detour into unlit alley",
      recipientPhones: ["+919876543210"],
    });

    expect(res.success).toBe(true);
    if (!res.success) return;

    expect(res.data.mapsUrl).toContain("26.912400,75.787300");
    expect(res.data.formattedSmsText).toContain("EMERGENCY ALERT (HerRoute)!");
    expect(res.data.formattedSmsText).toContain("Cab driver took detour into unlit alley");
    expect(res.data.formattedSmsText).toContain("dial National Emergency 112");
    expect(res.data.whatsappUrl).toContain("wa.me/?text=");
    expect(res.data.smsUri).toContain("sms:+919876543210");
  });

  it("should reject SOS message generation with invalid coordinates", async () => {
    const res = await generateSosMessageAction({
      latitude: 105, // invalid latitude
      longitude: 75.7873,
    });

    expect(res.success).toBe(false);
    if (res.success) return;
    expect(res.error.code).toBe("VALIDATION_FAILED");
  });

  it("should fetch and categorize nearby verified emergency stations", async () => {
    const res = await getNearbyEmergencyStationsAction({
      latitude: 26.9124, // Jaipur
      longitude: 75.7873,
      radiusMeters: 20000,
      resourceType: "all",
    });

    expect(res.success).toBe(true);
    if (!res.success) return;

    expect(res.data.all.length).toBeGreaterThan(0);
    expect(res.data.policeStations.length).toBeGreaterThan(0);
    expect(res.data.hospitals.length).toBeGreaterThan(0);

    // Verify distance sorting: first station should be nearest
    for (let i = 0; i < res.data.all.length - 1; i++) {
      expect(res.data.all[i].distanceMeters).toBeLessThanOrEqual(
        res.data.all[i + 1].distanceMeters
      );
    }
  });

  it("should filter emergency stations specifically by police / hospital type", async () => {
    const res = await getNearbyEmergencyStationsAction({
      latitude: 26.9124,
      longitude: 75.7873,
      radiusMeters: 20000,
      resourceType: "hospital_24x7",
    });

    expect(res.success).toBe(true);
    if (!res.success) return;

    for (const item of res.data.all) {
      expect(item.resourceType).toBe("hospital_24x7");
    }
  });
});
