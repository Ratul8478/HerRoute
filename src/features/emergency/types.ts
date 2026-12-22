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

export type SosDeliveryStatus = "pending" | "delivered" | "failed" | "unknown";
export type SosEventStatus = "open" | "acknowledged" | "cancelled" | "resolved";

export interface SosEvent {
  id: string;
  userId: string;
  tripId: string | null;
  triggeredAt: string;
  latitude: number;
  longitude: number;
  accuracyMeters: number | null;
  silent: boolean;
  status: SosEventStatus;
  deliveryStatus: SosDeliveryStatus;
  contactsNotified: number;
  escalationLevel: number;
  cancelledAt: string | null;
}

export interface SosEventHistoryItem {
  id: string;
  triggeredAt: string;
  status: SosEventStatus;
  deliveryStatus: SosDeliveryStatus;
  contactsNotified: number;
  location: {
    latitude: number;
    longitude: number;
    accuracyMeters: number | null;
  };
}

export interface TriggerSosInput {
  latitude: number;
  longitude: number;
  accuracyMeters?: number | null;
  silent?: boolean;
  tripId?: string | null;
  escalationPreferences?: {
    notifyTrustedContacts: boolean;
    callEmergencyServices: boolean;
    maxEscalationLevel: number;
  };
}

export interface TriggerSosResult {
  sosEventId: string;
  status: SosEventStatus;
  deliveryStatus: SosDeliveryStatus;
  contactsNotified: number;
  message: string;
  serverConfirmed: boolean;
}

export interface CancelSosInput {
  sosEventId: string;
}

export interface CancelSosResult {
  sosEventId: string;
  cancelled: boolean;
  message: string;
}
