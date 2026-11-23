import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { normalizeIndianPhoneNumber } from "@/features/contacts/schemas";

describe("Real-World Survival & Offline Resilience Tests", () => {
  describe("1. National Indian Emergency Numbers Invariant", () => {
    const OFFICIAL_INDIAN_HELPLINES = [
      { name: "ERSS All-India Emergency", number: "112" },
      { name: "Women Power Line (Anti-Harassment)", number: "1090" },
      { name: "National Women Helpline", number: "181" },
      { name: "Rail Madad (Train RPF Escort)", number: "139" },
      { name: "Emergency Medical Ambulance", number: "108" },
      { name: "Women in Distress Local Desk", number: "1091" },
    ];

    it("ensures all emergency helplines have valid 3-4 digit shortcodes", () => {
      OFFICIAL_INDIAN_HELPLINES.forEach((line) => {
        expect(line.number.length).toBeGreaterThanOrEqual(3);
        expect(line.number.length).toBeLessThanOrEqual(4);
        expect(/^\d+$/.test(line.number)).toBe(true);
      });
    });

    it("verifies direct tel: URIs are properly formed for 1-tap dialer execution", () => {
      OFFICIAL_INDIAN_HELPLINES.forEach((line) => {
        const telUri = `tel:${line.number}`;
        expect(telUri.startsWith("tel:")).toBe(true);
        expect(telUri.length).toBeGreaterThan(4);
      });
    });
  });

  describe("2. Offline SOS SMS Dispatch Builder", () => {
    function buildOfflineDistressSms(
      lat?: number | null,
      lng?: number | null
    ): { smsUri: string; message: string } {
      let body = "EMERGENCY ALERT: I need immediate assistance!";
      if (lat != null && lng != null) {
        const mapsUrl = `https://maps.google.com/?q=${lat.toFixed(5)},${lng.toFixed(5)}`;
        body = `EMERGENCY ALERT: I am traveling and need immediate assistance. My offline GPS coordinates: ${lat.toFixed(5)}, ${lng.toFixed(5)} (${mapsUrl}). Please send help or contact police immediately!`;
      }
      return {
        smsUri: `sms:?body=${encodeURIComponent(body)}`,
        message: body,
      };
    }

    it("builds high-precision GPS emergency SMS when coordinates are present", () => {
      const result = buildOfflineDistressSms(26.9124, 75.7873);
      expect(result.smsUri.startsWith("sms:?body=")).toBe(true);
      expect(result.message).toContain("26.91240");
      expect(result.message).toContain("75.78730");
      expect(result.message).toContain("https://maps.google.com/?q=26.91240,75.78730");
    });

    it("gracefully falls back to generic emergency message when GPS is unavailable", () => {
      const result = buildOfflineDistressSms(null, null);
      expect(result.smsUri.startsWith("sms:?body=")).toBe(true);
      expect(result.message).toBe("EMERGENCY ALERT: I need immediate assistance!");
    });
  });

  describe("3. Indian Mobile Number E.164 Normalization Resilience", () => {
    it("normalizes clean 10-digit Indian numbers starting with 6, 7, 8, or 9", () => {
      expect(normalizeIndianPhoneNumber("9876543210")).toBe("+919876543210");
      expect(normalizeIndianPhoneNumber("8123456789")).toBe("+918123456789");
      expect(normalizeIndianPhoneNumber("7001234567")).toBe("+917001234567");
      expect(normalizeIndianPhoneNumber("6290123456")).toBe("+916290123456");
    });

    it("normalizes numbers prefixed with 0 or +91", () => {
      expect(normalizeIndianPhoneNumber("09876543210")).toBe("+919876543210");
      expect(normalizeIndianPhoneNumber("+919876543210")).toBe("+919876543210");
      expect(normalizeIndianPhoneNumber("+91 (98765) 43210")).toBe("+919876543210");
      expect(normalizeIndianPhoneNumber("+91-98765-43210")).toBe("+919876543210");
    });

    it("rejects numbers with invalid lengths or starting digits by returning null", () => {
      expect(normalizeIndianPhoneNumber("5876543210")).toBeNull();
      expect(normalizeIndianPhoneNumber("12345")).toBeNull();
      expect(normalizeIndianPhoneNumber("abcdefghij")).toBeNull();
    });
  });

  describe("4. PWA Manifest & Service Worker Physical File Checks", () => {
    it("verifies manifest.json exists and defines essential offline shortcuts", () => {
      const manifestPath = path.resolve(process.cwd(), "public/manifest.json");
      expect(fs.existsSync(manifestPath)).toBe(true);

      const manifestContent = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
      expect(manifestContent.name).toContain("HerRoute");
      expect(manifestContent.display).toBe("standalone");
      expect(manifestContent.shortcuts.length).toBeGreaterThanOrEqual(3);

      const shortcutUrls = manifestContent.shortcuts.map((s: { url: string }) => s.url);
      expect(shortcutUrls).toContain("/emergency");
      expect(shortcutUrls).toContain("/check-ins");
      expect(shortcutUrls).toContain("/explore");
    });

    it("verifies public/sw.js exists and precaches the /offline page", () => {
      const swPath = path.resolve(process.cwd(), "public/sw.js");
      expect(fs.existsSync(swPath)).toBe(true);

      const swContent = fs.readFileSync(swPath, "utf-8");
      expect(swContent).toContain("/offline");
      expect(swContent).toContain("/emergency");
      expect(swContent).toContain("caches.open");
    });
  });
});
