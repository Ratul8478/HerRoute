export type BloodGroup =
  | "A+"
  | "A-"
  | "B+"
  | "B-"
  | "AB+"
  | "AB-"
  | "O+"
  | "O-"
  | "Unknown";

export interface EmergencyContactRef {
  name: string;
  relation: string;
  phone: string;
  altPhone?: string;
}

export interface EmergencyMedicalProfile {
  fullName: string;
  bloodGroup: BloodGroup;
  allergies: string[];
  customAllergies?: string;
  conditions: string[];
  medications: string;
  rescueInstructions: string;
  organDonor: boolean;
  insurancePolicyNumber?: string;
  insuranceTpaPhone?: string;
  contacts: EmergencyContactRef[];
  shareToken: string;
  lastUpdated: string;
}

export interface GoodSamaritanStatute {
  title: string;
  statute: string;
  protectionSummary: string;
  hospitalMandate: string;
}
