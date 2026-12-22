import type {
  ResourceType,
  SafetyCategory,
} from "@/types/database.types";

/**
 * Street light verification status.
 */
export type LightingStatus = "functional" | "dim" | "broken" | "unknown" | "partial" | "non_functional";

/**
 * Public transport mode.
 */
export type TransportMode = "bus" | "metro" | "train" | "tram" | "auto" | "ferry" | "other";

export interface GeoCoordinate {
  latitude: number;
  longitude: number;
}

/**
 * How recently the underlying information was observed/verified.
 * Used for community reports and verified infrastructure so callers never
 * mistake stale intelligence for current ground truth.
 */
export type InformationFreshness = "fresh" | "recent" | "stale" | "outdated";

/**
 * Confidence in the report's accuracy. Never implies an area is
 * "safe" or "dangerous" — only how much confidence to place in the report.
 */
export type ConfidenceLevel = "low" | "medium" | "high";

export interface NearbyResource {
  id: string;
  destinationId?: string;
  name: string;
  resourceType: ResourceType;
  phonePrimary: string;
  phoneSecondary: string | null;
  address: string;
  latitude: number;
  longitude: number;
  distanceMeters: number;
  isOpen24x7: boolean;
  verifiedByTeam: boolean;
}

/**
 * Verified street-lighting point. Only included on the map where verified
 * data exists; never used to declare an area safe or dangerous.
 */
export interface StreetLightInfo {
  id: string;
  destinationId?: string;
  poleId: string | null;
  status: LightingStatus;
  brightnessLevel: "bright" | "dim" | "unknown" | null;
  latitude: number;
  longitude: number;
  distanceMeters: number;
  lastVerifiedAt: string;
  verifiedByTeam: boolean;
  source: string | null;
  notes: string | null;
}

/**
 * Verified public transport stop (bus, metro, train, tram, auto stand, ferry).
 * Only included on the map where verified data exists.
 */
export interface PublicTransportStop {
  id: string;
  destinationId?: string;
  stopName: string;
  transportMode: TransportMode;
  routes: string[];
  operator: string | null;
  servesNightService: boolean;
  latitude: number;
  longitude: number;
  distanceMeters: number;
  lastVerifiedAt: string;
  verifiedByTeam: boolean;
  source: string | null;
}

export interface NearbySafetyReport {
  id: string;
  category: SafetyCategory;
  severity: number;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  distanceMeters: number;
  isVerified: boolean;
  createdAt: string;
  /**
   * Human-readable date/time of the report (formatted in the UI).
   */
  informationFreshness: InformationFreshness;
  confidenceLevel: ConfidenceLevel;
  sourceCount?: number;
}

export interface MapLayerState {
  police: boolean;
  hospitals: boolean;
  safeHavens: boolean;
  hazards: boolean;
  streetLighting: boolean;
  publicTransport: boolean;
}

export interface MapViewportState {
  center: [number, number]; // [longitude, latitude]
  zoom: number;
}
