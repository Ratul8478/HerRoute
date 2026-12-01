import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { sanitizeLiveShareParams } from "@/lib/security/share-params";

describe("Strix Security Audit Remediation Suite", () => {
  describe("1. Public /share/live Input & Coordinate Bounds (CWE-20)", () => {
    it("accepts valid GPS coordinates and numeric speed", () => {
      const res = sanitizeLiveShareParams({
        lat: "26.9124",
        lng: "75.7873",
        speed: "42.7",
        name: "Ananya",
        dest: "Jaipur Junction",
        ts: "1733060000000",
      });

      expect(res.hasCoords).toBe(true);
      expect(res.speedLabel).toBe("43 km/h");
      expect(res.mapsHref).toBe("https://maps.google.com/?q=26.912400,75.787300");
      expect(res.sharedAt).not.toBe("Invalid Date");
    });

    it("rejects out-of-range coordinates and arbitrary speed text injection", () => {
      const res = sanitizeLiveShareParams({
        lat: "999.99",
        lng: "-500",
        speed: "SPOOFED_TEXT<script>",
        name: "Test\x00\x07User",
        ts: "not-a-date",
      });

      expect(res.hasCoords).toBe(false);
      expect(res.mapsHref).toBe("https://maps.google.com");
      expect(res.speedLabel).toBe("Live");
      expect(res.travelerName).toBe("Test  User");
      expect(res.sharedAt).toBe("Just now");
    });
  });

  describe("2. Public Share Pages Anti-Indexing (PII Protection)", () => {
    const shareFiles = [
      "src/app/(public)/share/live/page.tsx",
      "src/app/(public)/share/[token]/page.tsx",
      "src/app/(public)/share/medical/[token]/page.tsx",
    ];

    it("enforces robots noindex/nofollow on all public share routes", () => {
      for (const relPath of shareFiles) {
        const content = fs.readFileSync(path.resolve(process.cwd(), relPath), "utf-8");
        expect(content).toContain("robots:");
        expect(content).toContain("index: false");
        expect(content).toContain("follow: false");
      }
    });
  });

  describe("3. Strix CI/CD Security Gate", () => {
    it("configures .github/workflows/security.yml with fail-closed completion check", () => {
      const wfPath = path.resolve(process.cwd(), ".github/workflows/security.yml");
      expect(fs.existsSync(wfPath)).toBe(true);
      const wf = fs.readFileSync(wfPath, "utf-8");
      expect(wf).toContain("strix -n -t ./");
      expect(wf).toContain("run.json");
      expect(wf).toContain("upload-sarif");
    });
  });
});
