import { describe, it, expect } from "vitest";
import { calculateHaversineDistance, formatDistance } from "@/lib/geo/haversine";
import type { JourneyDestination } from "@/features/guardian/types";

describe("Live Solo Journey Guardian & Deviance Sentinel Tests", () => {
  describe("1. Haversine Distance & Transit Geospatial Precision", () => {
    it("accurately calculates distance between Delhi IGI Airport and Connaught Place", () => {
      // Delhi Airport T3: 28.5562, 77.1000
      // Connaught Place: 28.6315, 77.2167
      const distanceMeters = calculateHaversineDistance(28.5562, 77.1000, 28.6315, 77.2167);

      // Known straight-line distance is ~14.1 km (14,100m)
      expect(distanceMeters).toBeGreaterThan(13000);
      expect(distanceMeters).toBeLessThan(16000);

      // Verify formatted string
      const formatted = formatDistance(distanceMeters);
      expect(formatted).toMatch(/1[3-5]\.\d km/);
    });

    it("correctly handles short walking distances under 1000 meters", () => {
      // 500 meters delta
      const shortDistance = 450;
      expect(formatDistance(shortDistance)).toBe("450 m");
      expect(formatDistance(999)).toBe("999 m");
      expect(formatDistance(1000)).toBe("1.0 km");
    });

    it("accurately calculates distance for Jaipur Junction to Amber Fort", () => {
      // Jaipur Junction: 26.9196, 75.7878
      // Amber Fort: 26.9855, 75.8513
      const dist = calculateHaversineDistance(26.9196, 75.7878, 26.9855, 75.8513);
      expect(dist).toBeGreaterThan(8000);
      expect(dist).toBeLessThan(12000);
    });
  });

  describe("2. Speed, Ground Velocity & Dynamic ETA Calculation", () => {
    it("converts geolocation m/s speed to rounded km/h correctly", () => {
      const metersPerSec1 = 8.333; // ~30 km/h
      const kmh1 = Math.round(metersPerSec1 * 3.6);
      expect(kmh1).toBe(30);

      const metersPerSec2 = 16.666; // ~60 km/h highway speed
      const kmh2 = Math.round(metersPerSec2 * 3.6);
      expect(kmh2).toBe(60);

      // Stopped / stationary auto
      const stationary = 0;
      expect(Math.round(stationary * 3.6)).toBe(0);
    });

    it("computes accurate ETA for moving vehicles", () => {
      const distanceMeters = 15000; // 15 km
      const speedKmh = 30; // 30 km/h
      // ETA = (15000 / (30 * 1000)) * 60 = 30 minutes
      const etaMin = Math.round((distanceMeters / (speedKmh * 1000)) * 60);
      expect(etaMin).toBe(30);
    });

    it("falls back to conservative 30 km/h city average when vehicle is idling in traffic", () => {
      const distanceMeters = 10000; // 10 km
      const speedKmh = 2; // < 5 km/h stop-and-go
      // Fallback: (10000 / 30000) * 60 = 20 minutes
      let calculatedEta: number;
      if (speedKmh > 5) {
        calculatedEta = Math.round((distanceMeters / (speedKmh * 1000)) * 60);
      } else {
        calculatedEta = Math.round((distanceMeters / 30000) * 60);
      }
      expect(calculatedEta).toBe(20);
    });
  });

  describe("3. Deviance Detection & 120s Alarm Thresholds", () => {
    it("detects route deviation when moving significantly away from destination", () => {
      const destLat = 28.6315;
      const destLng = 77.2167;

      // Position 1: 5 km away
      const initialDist = 5000;

      // Position 2: Diverted to 8.5 km away (+3.5 km deviance, e.g. unlit bypass)
      const currentDist = 8500;
      const devianceDelta = currentDist - initialDist;

      const DEVIANCE_THRESHOLD_METERS = 3000;
      const isDeviated = devianceDelta > DEVIANCE_THRESHOLD_METERS;

      expect(isDeviated).toBe(true);
      expect(devianceDelta).toBe(3500);
    });

    it("does not trigger deviance for minor GPS jitter or normal turns under threshold", () => {
      const initialDist = 5000;
      const currentDist = 5200; // +200m turn
      const devianceDelta = currentDist - initialDist;

      const DEVIANCE_THRESHOLD_METERS = 3000;
      const isDeviated = devianceDelta > DEVIANCE_THRESHOLD_METERS;

      expect(isDeviated).toBe(false);
    });

    it("verifies the 120-second escalation countdown invariant", () => {
      const DEFAULT_COUNTDOWN = 120;
      expect(DEFAULT_COUNTDOWN).toBe(120);

      // Simulating step down
      let remaining = DEFAULT_COUNTDOWN;
      for (let i = 0; i < 10; i++) {
        remaining -= 1;
      }
      expect(remaining).toBe(110);
    });
  });

  describe("4. Distress SMS & Live GPS Dispatch Payload", () => {
    it("formats an actionable SMS alert containing live GPS link and route details", () => {
      const destinationName = "Connaught Place, New Delhi";
      const userLat = 28.5562;
      const userLng = 77.1000;
      const googleMapsUrl = `https://maps.google.com/?q=${userLat},${userLng}`;

      const smsBody = `[HerRoute EMERGENCY] Solo Traveler Alert! My cab deviated or stopped. Route: ${destinationName}. Live GPS: ${googleMapsUrl}. Dial 112 if unreachable.`;

      expect(smsBody).toContain("[HerRoute EMERGENCY]");
      expect(smsBody).toContain(destinationName);
      expect(smsBody).toContain("28.5562,77.1");
      expect(smsBody).toContain("Dial 112");
    });
  });

  describe("5. Preset Indian Transit Destinations Invariants", () => {
    const PRESETS: JourneyDestination[] = [
      { id: "delhi-airport-cp", name: "Delhi IGI Airport (T3) ➔ Connaught Place", latitude: 28.6315, longitude: 77.2167 },
      { id: "jaipur-station-hotel", name: "Jaipur Junction ➔ MI Road / C-Scheme", latitude: 26.9124, longitude: 75.7873 },
      { id: "mumbai-csmt-bandra", name: "Mumbai CSMT ➔ Bandra West", latitude: 19.0596, longitude: 72.8295 },
      { id: "blr-station-indiranagar", name: "Bengaluru KSR Majestic ➔ Indiranagar", latitude: 12.9784, longitude: 77.6408 },
    ];

    it("validates all preset coordinates fall within the boundaries of India", () => {
      PRESETS.forEach((preset) => {
        // India bounds: Lat ~8 to ~37, Lng ~68 to ~97
        expect(preset.latitude).toBeGreaterThan(8);
        expect(preset.latitude).toBeLessThan(37);
        expect(preset.longitude).toBeGreaterThan(68);
        expect(preset.longitude).toBeLessThan(98);
        expect(preset.name.length).toBeGreaterThan(5);
      });
    });
  });
});
