/**
 * HerRoute — Safe Accommodations & Room Security Types
 * Field-tested security inspection criteria for solo women travelers across India
 */

export interface RoomAuditItem {
  id: string;
  category: "locks_doors" | "privacy_surveillance" | "facilities_communication" | "staff_procedures";
  title: string;
  action: string;
  failureRisk: string;
  weight: number; // 5 to 20 points
  isMandatory: boolean;
}

export interface DetectionTechnique {
  id: string;
  threatType: "hidden_pinhole_camera" | "infrared_night_vision" | "two_way_mirror" | "compromised_peephole";
  title: string;
  equipmentNeeded: string;
  stepByStep: string[];
  redFlagSign: string;
  safeSign: string;
}

export interface HotelSelectionRule {
  id: string;
  title: string;
  rule: string;
  rationale: string;
  importance: "essential" | "recommended";
}
