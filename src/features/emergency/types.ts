/**
 * HerRoute Emergency Intelligence & Helplines Types
 */

import type { ResourceType } from "@/types/database.types";
import type { NearbyResource } from "@/features/map/types";

export type HelplineCategory =
  | "national_emergency"
  | "women_power_line"
  | "women_helpline"
  | "railway_security"
  | "medical_ambulance"
  | "tourist_police";

export interface EmergencyHelpline {
  id: string;
  code: string;
  number: string;
  telUri: string;
  name: string;
  subtitle: string;
  category: HelplineCategory;
  isPrimary: boolean;
  tollFree: boolean;
  description: string;
  availableHours: string;
  officialAgency: string;
}

export interface EmergencyLocationState {
  latitude: number | null;
  longitude: number | null;
  accuracyMeters: number | null;
  timestamp?: string;
  error?: string | null;
}

export interface SosMessageData {
  latitude: number;
  longitude: number;
  mapsUrl: string;
  formattedSmsText: string;
  whatsappUrl: string;
  smsUri: string;
}

export interface NearbyEmergencyResourcesResult {
  policeStations: NearbyResource[];
  hospitals: NearbyResource[];
  womenHelpDesks: NearbyResource[];
  transitHubs: NearbyResource[];
  all: NearbyResource[];
  totalFound: number;
}
