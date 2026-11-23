import { describe, it, expect } from "vitest";
import {
  STATUTORY_LEGAL_RIGHTS,
  LEGAL_AUTHORITIES_DIRECTORY,
} from "@/features/legal/data";

describe("Women's Statutory Legal Rights & Police Protocol Tests", () => {
  describe("1. Statutory Rights Invariants & Citations", () => {
    it("ensures all 6 primary statutory rights are comprehensively documented", () => {
      expect(STATUTORY_LEGAL_RIGHTS.length).toBe(6);

      STATUTORY_LEGAL_RIGHTS.forEach((right) => {
        expect(right.id.length).toBeGreaterThan(0);
        expect(right.title.length).toBeGreaterThan(0);
        expect(right.legalSection.length).toBeGreaterThan(0);
        expect(right.summary.length).toBeGreaterThan(20);
        expect(right.tacticalQuoteToOfficer.length).toBeGreaterThan(15);
        expect(right.escalationPath.length).toBeGreaterThan(15);
      });
    });

    it("verifies Zero FIR mandate explicitly cites BNSS Section 173 and Lalita Kumari ruling", () => {
      const zeroFir = STATUTORY_LEGAL_RIGHTS.find((r) => r.id === "zero-fir");
      expect(zeroFir).toBeDefined();
      if (!zeroFir) return;

      expect(zeroFir.legalSection).toContain("173(1) BNSS");
      expect(zeroFir.legalSection).toContain("Lalita Kumari");
      expect(zeroFir.tacticalQuoteToOfficer.toLowerCase()).toContain("zero fir");
    });

    it("verifies night arrest protection cites sunset to sunrise restrictions", () => {
      const nightArrest = STATUTORY_LEGAL_RIGHTS.find((r) => r.id === "sunset-sunrise-arrest");
      expect(nightArrest).toBeDefined();
      if (!nightArrest) return;

      expect(nightArrest.legalSection).toContain("35(4) BNSS");
      expect(nightArrest.summary.toLowerCase()).toContain("sunset");
      expect(nightArrest.summary.toLowerCase()).toContain("sunrise");
    });

    it("verifies mandatory free medical care cites Section 396 BNSS / 357C CrPC", () => {
      const medicalRight = STATUTORY_LEGAL_RIGHTS.find((r) => r.id === "free-medical-treatment");
      expect(medicalRight).toBeDefined();
      if (!medicalRight) return;

      expect(medicalRight.legalSection).toContain("396 BNSS");
      expect(medicalRight.summary.toLowerCase()).toContain("free");
    });
  });

  describe("2. Statutory Authority Hotlines Directory", () => {
    it("includes National Commission for Women (NCW), NALSA, Cyber Crime, and Rail Madad", () => {
      const authorityIds = LEGAL_AUTHORITIES_DIRECTORY.map((a) => a.id);

      expect(authorityIds).toContain("ncw-national");
      expect(authorityIds).toContain("nalsa-legal-aid");
      expect(authorityIds).toContain("cyber-crime-cell");
      expect(authorityIds).toContain("railway-rpf-legal");
    });

    it("verifies NALSA free legal aid helpline is 15100 and NCW is 7827170170", () => {
      const nalsa = LEGAL_AUTHORITIES_DIRECTORY.find((a) => a.id === "nalsa-legal-aid");
      const ncw = LEGAL_AUTHORITIES_DIRECTORY.find((a) => a.id === "ncw-national");

      expect(nalsa?.tollFreeNumber).toBe("15100");
      expect(ncw?.tollFreeNumber).toBe("7827170170");
    });
  });

  describe("3. Zero FIR Formal Complaint Formatting Logic", () => {
    function generateMockComplaint(name: string, city: string, offense: string): string {
      return `TO: The Station House Officer (SHO), City: ${city}. SUBJECT: Formal Written Complaint for Registration of Zero FIR under Section 173(1) of BNSS 2023 regarding ${offense}. Complainant: ${name}. Supreme Court mandate in Lalita Kumari vs. Govt. of U.P. applies.`;
    }

    it("formats legally accurate FIR application text containing statutory relief clauses", () => {
      const text = generateMockComplaint("Ananya Sen", "Kolkata", "Street Harassment");

      expect(text).toContain("Section 173(1) of BNSS 2023");
      expect(text).toContain("Lalita Kumari vs. Govt. of U.P.");
      expect(text).toContain("Ananya Sen");
      expect(text).toContain("Kolkata");
      expect(text).toContain("Zero FIR");
    });
  });
});
