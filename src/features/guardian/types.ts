/**
 * HerRoute — Live Solo Journey Guardian & Deviance Sentinel Types
 * Active real-time safety tracking for solo women in transit across India
 */

export interface JourneyDestination {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
}

export type GuardianStatus = "idle" | "monitoring" | "caution_warning" | "escalated";

export interface JourneyState {
  status: GuardianStatus;
  destination: JourneyDestination | null;
  currentCoords: { latitude: number; longitude: number } | null;
  distanceRemainingMeters: number | null;
  speedKmh: number | null;
  elapsedSeconds: number;
  etaMinutes: number | null;
  countdownSeconds: number; // 120s countdown if deviance alert triggers
  alertReason: string | null;
}

export interface Guardian {
  id: string;
  userId: string;
  name: string;
  phone: string;
  email: string | null;
  relationship: string;
  isVerified: boolean;
  notifyBySms: boolean;
  notifyByEmail: boolean;
  createdAt: string;
  invitationStatus: "pending" | "accepted" | "rejected";
}

export interface GuardianInvitation {
  id: string;
  inviter_user_id: string;
  traveler_user_id: string;
  guardian_phone: string;
  status: "pending" | "accepted" | "rejected";
  expires_at: string;
  created_at: string;
  // Extended camelCase fields used by UI layer
  inviterUserId?: string;
  trustedContactId?: string;
  inviteeEmail?: string | null;
  inviteePhone?: string | null;
  invitationToken?: string;
  expiresAt?: string;
  acceptedAt?: string | null;
  rejectedAt?: string | null;
  updatedAt?: string;
  contactName?: string | null;
  contactPhone?: string | null;
  contactRelationship?: string | null;
}

export interface LocationSharingSession {
  id: string;
  traveler_user_id: string;
  guardian_user_id: string;
  trip_id: string | null;
  is_active: boolean;
  started_at: string;
  expires_at: string | null;
  // Extended camelCase fields used by UI layer
  tripId?: string | null;
  guardianContactId?: string | null;
  travelerUserId?: string;
  isActive?: boolean;
  startedAt?: string;
  endedAt?: string | null;
  terminatedAt?: string | null;
  terminatedBy?: string | null;
  createdAt?: string;
  updatedAt?: string;
  tripTitle?: string | null;
  tripStatus?: string | null;
  guardianName?: string | null;
  guardianPhone?: string | null;
}

export interface GuardianAcknowledgement {
  id: string;
  alert_id: string;
  guardian_id: string;
  acknowledged: boolean;
  acknowledged_at: string | null;
  // Extended camelCase fields used by UI layer
  notificationId?: string | null;
  guardianContactId?: string | null;
  tripId?: string | null;
  status?: AcknowledgementStatus;
  deliveredAt?: string | null;
  readAt?: string | null;
  acknowledgedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export type GuardianInvitationStatus = "pending" | "accepted" | "rejected" | null;
export type AcknowledgementStatus = "acknowledged" | "not_acknowledged" | "delivered" | "read";

export interface GuardianStatusSummary {
  totalGuardians: number;
  activeGuardians: number;
  pendingInvitations: number;
  activeSessions: number;
  guardians: Guardian[];
  invitations: GuardianInvitation[];
  sessions: LocationSharingSession[];
  acknowledgements: GuardianAcknowledgement[];
}
