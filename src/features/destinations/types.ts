import type { NearbyResource } from "@/features/map/types";

export type IndianRegion =
  | "North"
  | "South"
  | "East"
  | "West"
  | "Central"
  | "North-East"
  | "Union Territory";

export interface IndianStateInfo {
  name: string;
  code: string;
  capital: string;
  hubCity: string;
  hubSlug: string;
  region: IndianRegion;
  type: "state" | "union_territory";
  womenHelpline: string;
  policeControl: string;
}

export interface DestinationSummary {
  id: string;
  name: string;
  slug: string;
  state: string;
  region?: IndianRegion;
  country: string;
  latitude: number;
  longitude: number;
  overviewText: string;
  safetyScore: number;
  nightLightingScore: number;
  soloTravelRating: number;
  transitReliability: number;
  verifiedResourcesCount: number;
  lastVerifiedAt: string;
}

export interface CuratedSafetyTip {
  title: string;
  category: "transport" | "accommodation" | "night_safety" | "general";
  description: string;
}

export interface DestinationEmergencyContact {
  name: string;
  number: string;
  description: string;
}

export interface DestinationDetail extends DestinationSummary {
  curatedTips: CuratedSafetyTip[];
  emergencyContacts: DestinationEmergencyContact[];
  verifiedResources: NearbyResource[];
  sources: Array<{ name: string; url: string; publishedAt: string }>;
  westBengalInfo?: WestBengalDistrictInfo;
}

export interface CellTowerInfo {
  carrier: "Jio" | "Airtel" | "Vodafone-Idea" | "BSNL" | "Multiple";
  towerName: string;
  location: string;
  latitude: number;
  longitude: number;
  signalStrength: "Excellent" | "Good" | "Fair" | "Poor";
  networkType: "4G" | "5G" | "3G" | "2G";
  distanceKm: number;
}

export interface SatelliteConnectionInfo {
  available: boolean;
  provider: string | null;
  coverage: "Full" | "Partial" | "Limited";
  notes: string;
}

export interface WestBengalDistrictInfo {
  cellTowers: CellTowerInfo[];
  satelliteConnection: SatelliteConnectionInfo;
  nearestPoliceStation: string;
  nearestHospital: string;
  railwayStation: string | null;
  busStand: string | null;
  pincode: string;
  subDivisions: string[];
  notablePlaces: string[];
}
