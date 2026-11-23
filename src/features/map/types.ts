import type { ResourceType, SafetyCategory } from "@/types/database.types";

export interface GeoCoordinate {
  latitude: number;
  longitude: number;
}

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
}

export interface MapLayerState {
  police: boolean;
  hospitals: boolean;
  safeHavens: boolean;
  hazards: boolean;
}

export interface MapViewportState {
  center: [number, number]; // [longitude, latitude]
  zoom: number;
}
