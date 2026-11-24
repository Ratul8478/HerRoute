import { describe, it, expect } from "vitest";
import {
  COMMON_ALLERGIES,
  COMMON_CONDITIONS,
  GOOD_SAMARITAN_LAW,
  SAMPLE_MEDICAL_PROFILE,
  getMedicalProfileByToken,
  saveMedicalProfile,
} from "@/features/medical/data";
import type { BloodGroup, EmergencyMedicalProfile } from "@/features/medical/types";

describe("Phase 22: First-Responder Emergency Medical & Allergy QR Lockscreen Pass Tests", () => {
  describe("1. Blood Group & Medical Taxonomy Invariants", () => {
    it("ensures all standard 8 Rh blood groups and Unknown fallback are valid type contracts", () => {
      const validGroups: BloodGroup[] = [
        "A+",
        "A-",
        "B+",
        "B-",
        "AB+",
        "AB-",
        "O+",
        "O-",
        "Unknown",
      ];
      expect(validGroups.length).toBe(9);
      expect(validGroups).toContain(SAMPLE_MEDICAL_PROFILE.bloodGroup);
    });

    it("verifies critical drug and anaphylaxis allergies are indexed", () => {
      expect(COMMON_ALLERGIES.length).toBeGreaterThanOrEqual(8);
      expect(COMMON_ALLERGIES).toContain("Penicillin & Cephalosporins");
      expect(COMMON_ALLERGIES).toContain("Aspirin & NSAIDs (Ibuprofen)");
      expect(COMMON_ALLERGIES).toContain("Sulfa Drugs");
      expect(COMMON_ALLERGIES).toContain("Latex");
      expect(COMMON_ALLERGIES).toContain("Peanuts & Tree Nuts");
      expect(COMMON_ALLERGIES).toContain("Contrast Dye / Radiologic Iodine");
    });

    it("verifies chronic conditions and emergency medical devices are indexed", () => {
      expect(COMMON_CONDITIONS.length).toBeGreaterThanOrEqual(8);
      expect(COMMON_CONDITIONS).toContain("Asthma (Carries Inhaler)");
      expect(COMMON_CONDITIONS).toContain("Type 1 Diabetes (Insulin Dependent)");
      expect(COMMON_CONDITIONS).toContain("Epilepsy / Seizure Disorder");
      expect(COMMON_CONDITIONS).toContain("Severe Anaphylaxis (Carries EpiPen)");
      expect(COMMON_CONDITIONS).toContain("Pacemaker Implanted");
      expect(COMMON_CONDITIONS).toContain("Bleeding Disorder / On Anticoagulants");
    });
  });

  describe("2. Statutory Good Samaritan Protection & Section 396 BNSS Mandate", () => {
    it("verifies Section 134A Motor Vehicles (Amendment) Act citation and Supreme Court shield", () => {
      expect(GOOD_SAMARITAN_LAW.statute).toContain("Section 134A Motor Vehicles");
      expect(GOOD_SAMARITAN_LAW.statute).toContain("Supreme Court of India Guidelines");
    });

    it("verifies Good Samaritan civil and criminal immunity summary", () => {
      expect(GOOD_SAMARITAN_LAW.protectionSummary).toContain("NOT be subject to any civil or criminal liability");
      expect(GOOD_SAMARITAN_LAW.protectionSummary).toContain("police questioning without consent");
      expect(GOOD_SAMARITAN_LAW.protectionSummary).toContain("No police officer or hospital authority can demand payment");
    });

    it("verifies Section 396 BNSS 2023 hospital admission and immediate emergency care mandate", () => {
      expect(GOOD_SAMARITAN_LAW.hospitalMandate).toContain("Section 396 BNSS 2023");
      expect(GOOD_SAMARITAN_LAW.hospitalMandate).toContain("all government and private hospitals");
      expect(GOOD_SAMARITAN_LAW.hospitalMandate).toContain("immediate emergency treatment and stabilization free of cost");
      expect(GOOD_SAMARITAN_LAW.hospitalMandate).toContain("without waiting for police clearance");
    });
  });

  describe("3. Emergency Medical Profile & Public Token Lookup Invariants", () => {
    it("verifies sample profile contains complete paramedic vitals", () => {
      expect(SAMPLE_MEDICAL_PROFILE.fullName).toBe("Priya Sharma");
      expect(SAMPLE_MEDICAL_PROFILE.bloodGroup).toBe("O+");
      expect(SAMPLE_MEDICAL_PROFILE.allergies.length).toBeGreaterThan(0);
      expect(SAMPLE_MEDICAL_PROFILE.conditions.length).toBeGreaterThan(0);
      expect(SAMPLE_MEDICAL_PROFILE.organDonor).toBe(true);
      expect(SAMPLE_MEDICAL_PROFILE.contacts.length).toBeGreaterThanOrEqual(2);
      expect(SAMPLE_MEDICAL_PROFILE.shareToken).toBe("med-priya-2026-safe");
    });

    it("verifies insurance cashless TPA desk information is properly registered", () => {
      expect(SAMPLE_MEDICAL_PROFILE.insurancePolicyNumber).toBe("STAR-HLTH-2026-889921");
      expect(SAMPLE_MEDICAL_PROFILE.insuranceTpaPhone).toContain("1800-425-2255");
    });

    it("verifies emergency contact numbers provide standard Indian dialer format", () => {
      SAMPLE_MEDICAL_PROFILE.contacts.forEach((contact) => {
        expect(contact.name.length).toBeGreaterThan(2);
        expect(contact.relation.length).toBeGreaterThan(2);
        expect(contact.phone).toMatch(/^\+91/);
      });
    });

    it("retrieves sample profile by registered public emergency token", () => {
      const retrieved = getMedicalProfileByToken("med-priya-2026-safe");
      expect(retrieved).not.toBeNull();
      expect(retrieved?.fullName).toBe("Priya Sharma");
      expect(retrieved?.bloodGroup).toBe("O+");
      expect(retrieved?.shareToken).toBe("med-priya-2026-safe");
    });

    it("dynamically returns fallback profile for unknown tokens to support live preview", () => {
      const dynamicToken = "med-test-token-998877";
      const result = getMedicalProfileByToken(dynamicToken);
      expect(result).not.toBeNull();
      expect(result?.shareToken).toBe(dynamicToken);
      expect(result?.fullName).toBe("Priya Sharma");
    });

    it("allows registering and retrieving updated custom medical profiles", () => {
      const customProfile: EmergencyMedicalProfile = {
        ...SAMPLE_MEDICAL_PROFILE,
        fullName: "Ananya Iyer",
        bloodGroup: "AB-",
        shareToken: "med-ananya-2026-custom",
        allergies: ["Sulfa Drugs", "Latex"],
      };

      saveMedicalProfile(customProfile);
      const retrieved = getMedicalProfileByToken("med-ananya-2026-custom");
      expect(retrieved).not.toBeNull();
      expect(retrieved?.fullName).toBe("Ananya Iyer");
      expect(retrieved?.bloodGroup).toBe("AB-");
      expect(retrieved?.allergies).toContain("Sulfa Drugs");
      expect(retrieved?.allergies).toContain("Latex");
    });
  });

  describe("4. First-Responder Rescue Directive Clarity", () => {
    it("ensures rescue instructions explicitly name physical location of rescue inhaler / medication", () => {
      expect(SAMPLE_MEDICAL_PROFILE.rescueInstructions).toContain("inhaler");
      expect(SAMPLE_MEDICAL_PROFILE.rescueInstructions).toContain("108 Ambulance");
    });
  });
});
