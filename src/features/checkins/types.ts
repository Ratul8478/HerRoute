import type { CheckInStatus } from "@/types/database.types";

export interface CheckIn {
  id: string;
  tripId: string;
  tripTitle?: string;
  scheduledFor: string; // ISO timestamptz
  gracePeriodMinutes: number; // e.g. 15, 30, 60
  status: CheckInStatus;
  completedAt: string | null;
  checkInNote: string | null;
  checkInCoordinates?: { latitude: number; longitude: number } | null;
  escalatedAt: string | null;
  isOverdue?: boolean;
  isInGracePeriod?: boolean;
}

export interface EscalationAlertPayload {
  checkInId: string;
  travelerName: string;
  tripTitle: string;
  scheduledFor: string;
  overdueMinutes: number;
  contactName: string;
  contactPhone: string;
  smsMessage: string;
}
