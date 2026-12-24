import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  buildClientSosMessage,
  findNearestOfflineResources,
} from "@/lib/offline/sos";
import {
  clearOfflineVault,
  getVaultSnapshot,
  saveLastKnownGpsToVault,
  saveMedicalCardToVault,
  saveTrustedContactsToVault,
} from "@/lib/offline/vault";
import {
  enqueueOfflineAction,
  flushOfflineOutbox,
  listPendingOfflineActions,
} from "@/lib/offline/outbox";

describe("Offline-First Safety Vault, SOS Builder & Service Worker", () => {
  beforeEach(async () => {
    window.localStorage.clear();
    await clearOfflineVault();
  });

  describe("1. Client-Side Offline SOS Builder", () => {
    it("formats emergency SMS, WhatsApp URL, and pre-addressed recipients offline", () => {
      const sos = buildClientSosMessage({
        latitude: 26.9124,
        longitude: 75.7873,
        accuracyMeters: 18.4,
        customNote: "Coach B2\nJaipur Express",
        recipientPhones: ["+91-98765-43210", "+91 81234 56789"],
      });

      expect(sos.mapsUrl).toBe("https://maps.google.com/?q=26.912400,75.787300");
      expect(sos.formattedSmsText).toContain("26.91240, 75.78730");
      expect(sos.formattedSmsText).toContain("±18m");
      expect(sos.formattedSmsText).toContain("Note: Coach B2 Jaipur Express");
      expect(sos.smsUri.startsWith("sms:+919876543210,+918123456789?body=")).toBe(true);
      expect(sos.whatsappUrl.startsWith("https://wa.me/?text=")).toBe(true);
    });

    it("computes nearest verified safe hubs offline sorted by Haversine distance", () => {
      const hubs = findNearestOfflineResources(26.9124, 75.7873, 50000);
      expect(hubs.length).toBeGreaterThan(0);
      for (let i = 1; i < hubs.length; i++) {
        expect(hubs[i].distanceMeters).toBeGreaterThanOrEqual(hubs[i - 1].distanceMeters);
      }
      expect(hubs.every((h) => h.distanceMeters <= 50000)).toBe(true);
    });
  });

  describe("2. Offline Safety Vault Persistence", () => {
    it("persists trusted contacts, medical card, and last known GPS", async () => {
      await saveTrustedContactsToVault([
        { id: "c1", name: "Mom", phone: "+919876543210", relationship: "Mother" },
      ]);
      await saveMedicalCardToVault({
        fullName: "Ananya",
        bloodGroup: "O+",
        allergies: "None",
      });
      await saveLastKnownGpsToVault(26.9124, 75.7873, 12);

      const snapshot = await getVaultSnapshot();
      expect(snapshot.trustedContacts).toHaveLength(1);
      expect(snapshot.trustedContacts[0].name).toBe("Mom");
      expect(snapshot.medicalCard?.bloodGroup).toBe("O+");
      expect(snapshot.lastKnownGps?.latitude).toBe(26.9124);
    });
  });

  describe("3. Offline Action Outbox Queue", () => {
    it("queues offline check-ins and flushes them when handler succeeds", async () => {
      await enqueueOfflineAction("checkin_confirm", {
        note: "Boarded Metro Women Coach",
        latitude: 28.6139,
        longitude: 77.209,
      });

      const pending = await listPendingOfflineActions();
      expect(pending).toHaveLength(1);
      expect(pending[0].payload.note).toBe("Boarded Metro Women Coach");

      const result = await flushOfflineOutbox(async () => true);
      expect(result.synced).toBe(1);
      expect(result.failed).toBe(0);

      const afterFlush = await listPendingOfflineActions();
      expect(afterFlush).toHaveLength(0);
    });
  });

  describe("5. Offline Outbox Network Detection", () => {
    const originalOnLine = navigator.onLine;

    afterEach(() => {
      Object.defineProperty(navigator, "onLine", { value: originalOnLine, configurable: true });
    });

    it("skips flush when offline: nothing is removed and result is marked skipped", async () => {
      Object.defineProperty(navigator, "onLine", { value: false, configurable: true });

      await enqueueOfflineAction("checkin_confirm", { note: "offline test" });

      const result = await flushOfflineOutbox(async () => true);
      expect(navigator.onLine).toBe(false);
      expect(result.synced).toBe(0);
      expect(result.failed).toBe(0);

      const pending = await listPendingOfflineActions();
      expect(pending).toHaveLength(1); // nothing removed while offline
    });

    it("flushes when online: handler runs and synced items are removed", async () => {
      Object.defineProperty(navigator, "onLine", { value: true, configurable: true });

      await enqueueOfflineAction("checkin_confirm", { note: "online test" });

      const result = await flushOfflineOutbox(async () => true);
      expect(navigator.onLine).toBe(true);
      expect(result.synced).toBe(1);
      expect(result.failed).toBe(0);

      const pending = await listPendingOfflineActions();
      expect(pending).toHaveLength(0);
    });
  });

  describe("4. Service Worker Resilient Precaching", () => {
    it("does not precache protected /trip-dossier route and keeps /offline & /emergency", () => {
      const swPath = path.resolve(process.cwd(), "public/sw.js");
      const swContent = fs.readFileSync(swPath, "utf-8");

      const precacheMatch = swContent.match(/const PRECACHE_ASSETS = \[([\s\S]*?)\];/);
      expect(precacheMatch).not.toBeNull();
      const precacheBlock = precacheMatch![1];

      expect(swContent).toContain('"/offline"');
      expect(precacheBlock).toContain("OFFLINE_URL");
      expect(precacheBlock).toContain('"/emergency"');
      expect(precacheBlock).not.toContain('"/trip-dossier"');
    });
  });
});
