import type {
  EmergencyMedicalProfile,
  GoodSamaritanStatute,
  BloodGroup,
} from "./types";

export const COMMON_ALLERGIES: string[] = [
  "Penicillin & Cephalosporins",
  "Aspirin & NSAIDs (Ibuprofen)",
  "Sulfa Drugs",
  "Peanuts & Tree Nuts",
  "Latex",
  "Contrast Dye / Radiologic Iodine",
  "Bee & Wasp Venom",
  "Shellfish / Seafood",
];

export const COMMON_CONDITIONS: string[] = [
  "Asthma (Carries Inhaler)",
  "Type 1 Diabetes (Insulin Dependent)",
  "Type 2 Diabetes",
  "Epilepsy / Seizure Disorder",
  "Cardiac Condition / Hypertension",
  "Severe Anaphylaxis (Carries EpiPen)",
  "Pacemaker Implanted",
  "Bleeding Disorder / On Anticoagulants",
];

export const GOOD_SAMARITAN_LAW: GoodSamaritanStatute = {
  title: "Good Samaritan Legal Shield & Protection (India)",
  statute: "Section 134A Motor Vehicles (Amendment) Act & Supreme Court of India Guidelines",
  protectionSummary:
    "Any bystander or citizen who assists an injured or unconscious person in an emergency shall NOT be subject to any civil or criminal liability, police questioning without consent, or compelled to act as a witness. No police officer or hospital authority can demand payment from a Good Samaritan.",
  hospitalMandate:
    "Section 396 BNSS 2023 strictly mandates that all government and private hospitals must administer immediate emergency treatment and stabilization free of cost without waiting for police clearance or registration fees.",
};

export const SAMPLE_MEDICAL_PROFILE: EmergencyMedicalProfile = {
  fullName: "Priya Sharma",
  bloodGroup: "O+",
  allergies: ["Penicillin & Cephalosporins", "Peanuts & Tree Nuts"],
  customAllergies: "Severe hives with cephalexin; carries antihistamines in purse.",
  conditions: ["Asthma (Carries Inhaler)"],
  medications: "Salbutamol Inhaler (PRN), Levocetirizine 5mg",
  rescueInstructions:
    "If found unconscious or gasping, sit upright and look for blue Ventolin inhaler in front zip pocket. Call 108 Ambulance immediately.",
  organDonor: true,
  insurancePolicyNumber: "STAR-HLTH-2026-889921",
  insuranceTpaPhone: "1800-425-2255 (24/7 Cashless TPA)",
  contacts: [
    {
      name: "Sunita Sharma",
      relation: "Mother",
      phone: "+91 98765 43210",
      altPhone: "+91 98111 22233",
    },
    {
      name: "Rohit Sharma",
      relation: "Brother",
      phone: "+91 98990 12345",
    },
  ],
  shareToken: "med-priya-2026-safe",
  lastUpdated: "2026-11-24",
};

/**
 * In-memory fallback registry for public emergency token lookups.
 */
const profileRegistry: Record<string, EmergencyMedicalProfile> = {
  "med-priya-2026-safe": SAMPLE_MEDICAL_PROFILE,
};

export function getMedicalProfileByToken(token: string): EmergencyMedicalProfile | null {
  if (profileRegistry[token]) {
    return profileRegistry[token];
  }
  // Return sample with current token for dynamic preview support
  return {
    ...SAMPLE_MEDICAL_PROFILE,
    shareToken: token,
  };
}

export function saveMedicalProfile(profile: EmergencyMedicalProfile): void {
  profileRegistry[profile.shareToken] = profile;
}
