import { describe, it, expect } from "vitest";
import {
  CITY_POLICE_DIRECTORY,
  BNSS_LEGAL_RIGHTS_SUMMARY,
  SAMPLE_DOSSIER,
} from "@/features/dossier/data";
import type { TripDossierData } from "@/features/dossier/types";

describe("Phase 21: Offline Pocket Emergency Safety Card & Printable Dossier Tests", () => {
  describe("1. City Police Station & Women Helpdesk Directory Invariants", () => {
    it("ensures major Indian solo travel destinations are indexed with complete station data", () => {
      expect(CITY_POLICE_DIRECTORY.length).toBeGreaterThanOrEqual(8);

      const cities = CITY_POLICE_DIRECTORY.map((c) => c.city);
      expect(cities.some((c) => c.includes("Jaipur"))).toBe(true);
      expect(cities.some((c) => c.includes("New Delhi"))).toBe(true);
      expect(cities.some((c) => c.includes("Mumbai"))).toBe(true);
      expect(cities.some((c) => c.includes("Bengaluru"))).toBe(true);
      expect(cities.some((c) => c.includes("Goa"))).toBe(true);
      expect(cities.some((c) => c.includes("Manali"))).toBe(true);
      expect(cities.some((c) => c.includes("Agra"))).toBe(true);
      expect(cities.some((c) => c.includes("Varanasi"))).toBe(true);
    });

    it("verifies every police station entry provides working landlines and women helpdesks", () => {
      CITY_POLICE_DIRECTORY.forEach((p) => {
        expect(p.stationName.length).toBeGreaterThan(10);
        expect(p.address.length).toBeGreaterThan(15);
        expect(p.landlinePhone.length).toBeGreaterThan(8);
        expect(p.womenHelpdeskPhone.length).toBeGreaterThan(2);
      });
    });

    it("verifies Jaipur police entry specifies Kotwali and Women Police Station North", () => {
      const jaipur = CITY_POLICE_DIRECTORY.find((p) => p.city.includes("Jaipur"));
      expect(jaipur).toBeDefined();
      if (!jaipur) return;

      expect(jaipur.stationName).toContain("Kotwali Police Station");
      expect(jaipur.landlinePhone).toBe("0141-2601243");
      expect(jaipur.womenHelpdeskPhone).toContain("1090");
    });
  });

  describe("2. BNSS 2023 Statutory Protection Notice Invariants", () => {
    it("verifies the printed legal notice cites Bharatiya Nagarik Suraksha Sanhita (BNSS) 2023", () => {
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("BHARATIYA NAGARIK SURAKSHA SANHITA (BNSS) 2023");
    });

    it("verifies Zero FIR Section 173(1) and Section 199 BNS penalty citation", () => {
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("ZERO FIR");
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("Section 173(1) BNSS");
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("Section 199 BNS");
    });

    it("verifies sunset-to-sunrise night arrest immunity for women under Section 35(4)", () => {
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("NIGHT ARREST IMMUNITY");
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("Section 35(4) BNSS");
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("sunset and before sunrise");
    });

    it("verifies female police officer arrest mandate under Section 35(3)", () => {
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("FEMALE OFFICER MANDATE");
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("Section 35(3) BNSS");
    });

    it("verifies free emergency medical aid in all hospitals under Section 396", () => {
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("FREE EMERGENCY MEDICAL AID");
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("Section 396 BNSS");
    });

    it("verifies statutory helplines: NALSA 15100, NCW 7827170170, and Police 112", () => {
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("15100");
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("7827170170");
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("112");
    });
  });

  describe("3. Trip Dossier & Wallet Card Model Invariants", () => {
    it("ensures sample dossier contains complete medical vitals, stay, and trusted contacts", () => {
      const dossier: TripDossierData = SAMPLE_DOSSIER;

      expect(dossier.travelerName.length).toBeGreaterThan(0);
      expect(dossier.medical.bloodGroup).toMatch(/^[ABO][+-]|\bAB[+-]/);
      expect(dossier.medical.allergies.length).toBeGreaterThan(0);
      expect(dossier.contacts.length).toBeGreaterThanOrEqual(1);

      dossier.contacts.forEach((contact) => {
        expect(contact.name.length).toBeGreaterThan(0);
        expect(contact.phone).toMatch(/^\+91/);
        expect(contact.relation.length).toBeGreaterThan(0);
      });

      expect(dossier.stay.propertyName.length).toBeGreaterThan(0);
      expect(dossier.stay.address.length).toBeGreaterThan(0);
      expect(dossier.stay.landlinePhone.length).toBeGreaterThan(0);
      expect(dossier.police.stationName.length).toBeGreaterThan(0);
    });
  });
});
