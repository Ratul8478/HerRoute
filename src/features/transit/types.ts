/**
 * HerRoute — Transit Safety & Night Navigation Types
 * Real-world travel intelligence for solo women travelers across India
 */

export interface MetroSystemInfo {
  id: string;
  city: string;
  systemName: string;
  womenCoachLocation: string;
  coachIcon: string;
  penaltyRules: string;
  securityDetails: string;
  operatingHours: string;
  emergencyHelpline: string;
  keySafetyFeatures: string[];
}

export interface PrepaidBooth {
  id: string;
  city: string;
  transitHubName: string;
  hubType: "railway" | "airport" | "bus_terminal";
  boothType: "traffic_police" | "state_transport" | "authorized_prepaid";
  counterLocation: string;
  policeHelpline: string;
  operatingHours: string;
  verificationTip: string;
}

export interface TransitSafetyRule {
  id: string;
  category: "train" | "interstate_bus" | "cab_auto" | "metro";
  title: string;
  guideline: string;
  severity: "critical" | "recommended" | "info";
  helplineShortcode?: string;
}
