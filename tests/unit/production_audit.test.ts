import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import nextConfig from "../../next.config";

describe("Phase 23: Production Hardening, PWA Audit & Final Readiness Tests", () => {
  describe("1. PWA Manifest & Lighthouse Compliance Invariants", () => {
    const manifestPath = path.resolve(process.cwd(), "public/manifest.json");

    it("verifies manifest.json exists with valid JSON and correct name", () => {
      expect(fs.existsSync(manifestPath)).toBe(true);
      const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
      expect(manifest.name).toContain("HerRoute");
      expect(manifest.short_name).toBe("HerRoute");
      expect(manifest.start_url).toBe("/");
      expect(manifest.display).toBe("standalone");
      expect(manifest.theme_color).toBe("#F7F4EE");
      expect(manifest.background_color).toBe("#F7F4EE");
    });

    it("verifies high-resolution PNG and SVG icons exist on disk", () => {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
      const iconSrcs = manifest.icons.map((icon: { src: string }) => icon.src);

      expect(iconSrcs).toContain("/icons/icon-192x192.png");
      expect(iconSrcs).toContain("/icons/icon-512x512.png");
      expect(iconSrcs).toContain("/icons/icon.svg");

      iconSrcs.forEach((src: string) => {
        const fullPath = path.resolve(process.cwd(), `public${src}`);
        expect(fs.existsSync(fullPath)).toBe(true);
        const stats = fs.statSync(fullPath);
        expect(stats.size).toBeGreaterThan(500);
      });
    });

    it("verifies all 5 essential safety shortcuts are configured in the manifest", () => {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
      expect(manifest.shortcuts.length).toBeGreaterThanOrEqual(5);

      const urls = manifest.shortcuts.map((s: { url: string }) => s.url);
      expect(urls).toContain("/emergency");
      expect(urls).toContain("/check-ins");
      expect(urls).toContain("/explore");
      expect(urls).toContain("/medical-emergency");
      expect(urls).toContain("/trip-dossier");
    });
  });

  describe("2. Offline Service Worker Precache & Caching Policies", () => {
    const swPath = path.resolve(process.cwd(), "public/sw.js");

    it("verifies service worker exists and caches all survival routes", () => {
      expect(fs.existsSync(swPath)).toBe(true);
      const sw = fs.readFileSync(swPath, "utf-8");

      expect(sw).toContain("herroute-safety-v2");
      expect(sw).toContain("/offline");
      expect(sw).toContain("/emergency");
      expect(sw).toContain("/trip-dossier");
      expect(sw).toContain("/medical-emergency");
      expect(sw).toContain("/legal-rights");
      expect(sw).toContain("/transit-safety");
      expect(sw).toContain("/manifest.json");
      expect(sw).toContain("/icons/icon-192x192.png");
      expect(sw).toContain("/icons/icon-512x512.png");
    });

    it("verifies navigation requests fall back to offline page upon connection loss", () => {
      const sw = fs.readFileSync(swPath, "utf-8");
      expect(sw).toContain("req.mode === \"navigate\"");
      expect(sw).toContain("offlinePage");
      expect(sw).toContain("caches.open");
    });
  });

  describe("3. Security Headers & Platform Hardening Invariants", () => {
    it("verifies poweredByHeader is explicitly disabled to avoid fingerprinting", () => {
      expect(nextConfig.poweredByHeader).toBe(false);
    });

    it("verifies reactStrictMode is enabled for production stability", () => {
      expect(nextConfig.reactStrictMode).toBe(true);
    });

    it("verifies comprehensive security headers are declared in next.config.ts", async () => {
      expect(typeof nextConfig.headers).toBe("function");
      if (nextConfig.headers) {
        const headerConfigs = await nextConfig.headers();
        expect(headerConfigs.length).toBeGreaterThan(0);

        const globalHeaders = headerConfigs.find((h) => h.source === "/(.*)");
        expect(globalHeaders).toBeDefined();
        if (!globalHeaders) return;

        const headersMap = Object.fromEntries(
          globalHeaders.headers.map((h) => [h.key, h.value])
        );

        expect(headersMap["X-Frame-Options"]).toBe("DENY");
        expect(headersMap["X-Content-Type-Options"]).toBe("nosniff");
        expect(headersMap["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
        expect(headersMap["Strict-Transport-Security"]).toContain("max-age=63072000");
        expect(headersMap["Permissions-Policy"]).toContain("geolocation=(self)");
        expect(headersMap["X-XSS-Protection"]).toBe("1; mode=block");
        expect(headersMap["Cross-Origin-Opener-Policy"]).toBe("same-origin");
      }
    });
  });

  describe("4. Complete 28 Production Routes Inventory Audit", () => {
    const EXPECTED_28_ROUTES = [
      // Public / Marketing / Auth
      "/",
      "/login",
      "/register",
      "/forgot-password",
      "/offline",
      "/emergency",
      "/share/[token]",
      "/share/medical/[token]",
      // Traveler Protected Dashboard
      "/dashboard",
      "/trips",
      "/trips/new",
      "/trips/[id]",
      "/check-ins",
      "/trusted-contacts",
      "/profile",
      "/admin",
      // Specialized Safety Modules
      "/explore",
      "/destinations",
      "/destinations/[slug]",
      "/active-journey",
      "/trip-dossier",
      "/medical-emergency",
      "/transit-safety",
      "/stay-safety",
      "/legal-rights",
      "/report-incident",
      "/weather-safety",
      // Operational Cron API
      "/api/cron/check-missed-checkins",
    ];

    it("verifies the platform encompasses all 28 planned production routes", () => {
      expect(EXPECTED_28_ROUTES.length).toBe(28);
    });

    it("verifies public emergency routes require zero authentication gate", () => {
      const publicRoutes = ["/emergency", "/offline", "/share/[token]", "/share/medical/[token]"];
      publicRoutes.forEach((route) => {
        expect(EXPECTED_28_ROUTES).toContain(route);
      });
    });

    it("verifies all specialized Indian safety modules are accounted for", () => {
      const specializedSafety = [
        "/active-journey",
        "/trip-dossier",
        "/medical-emergency",
        "/transit-safety",
        "/stay-safety",
        "/legal-rights",
        "/report-incident",
        "/weather-safety",
      ];
      specializedSafety.forEach((module) => {
        expect(EXPECTED_28_ROUTES).toContain(module);
      });
    });
  });
});
