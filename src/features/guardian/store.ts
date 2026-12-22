import crypto from "node:crypto";
import type {
  GuardianInvitation,
  LocationSharingSession,
  GuardianAcknowledgement,
} from "./types";

/**
 * Server-only in-memory fallback store for the Trusted Guardian Network.
 * Used when Supabase is unavailable (offline / demo mode). Never exposed as
 * a public RPC action.
 */

export let mockGuardianInvitationsStore: GuardianInvitation[] = [];
export let mockLocationSharingSessionsStore: LocationSharingSession[] = [];
export let mockGuardianAcknowledgementsStore: GuardianAcknowledgement[] = [];

export function resetMockGuardianStore(): void {
  mockGuardianInvitationsStore = [];
  mockLocationSharingSessionsStore = [];
  mockGuardianAcknowledgementsStore = [];
}

export function setMockGuardianInvitationsStore(invitations: GuardianInvitation[]): void {
  mockGuardianInvitationsStore = invitations;
}

export function setMockLocationSharingSessionsStore(sessions: LocationSharingSession[]): void {
  mockLocationSharingSessionsStore = sessions;
}

export function setMockGuardianAcknowledgementsStore(acks: GuardianAcknowledgement[]): void {
  mockGuardianAcknowledgementsStore = acks;
}

export function generateInvitationToken(): string {
  return crypto.randomBytes(16).toString("hex");
}

export function nowISO(): string {
  return new Date().toISOString();
}
