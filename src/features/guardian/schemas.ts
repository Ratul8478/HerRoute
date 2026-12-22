import { z } from "zod";
import type { GuardianInvitationStatus, AcknowledgementStatus } from "./types";

export const inviteGuardianSchema = z.object({
  trustedContactId: z.string().uuid("Invalid trusted contact ID."),
});

export const acceptGuardianInvitationSchema = z.object({
  invitationToken: z.string().min(1, "Invitation token is required."),
});

export const rejectGuardianInvitationSchema = z.object({
  invitationToken: z.string().min(1, "Invitation token is required."),
});

export const removeGuardianSchema = z.object({
  trustedContactId: z.string().uuid("Invalid trusted contact ID."),
});

export const selectGuardiansForJourneySchema = z.object({
  tripId: z.string().uuid("Invalid trip ID."),
  guardianContactIds: z
    .array(z.string().uuid("Invalid guardian contact ID."))
    .min(1, "Select at least one guardian.")
    .max(5, "You can share a journey with up to 5 guardians."),
});

export const acknowledgeAlertSchema = z.object({
  acknowledgementId: z.string().uuid("Invalid acknowledgement ID."),
  status: z.enum(["read", "acknowledged"] as const).default("acknowledged"),
});

export const terminateLocationSharingSessionSchema = z.object({
  sessionId: z.string().uuid("Invalid location sharing session ID."),
});

export type InviteGuardianInput = z.infer<typeof inviteGuardianSchema>;
export type AcceptGuardianInvitationInput = z.infer<typeof acceptGuardianInvitationSchema>;
export type RejectGuardianInvitationInput = z.infer<typeof rejectGuardianInvitationSchema>;
export type RemoveGuardianInput = z.infer<typeof removeGuardianSchema>;
export type SelectGuardiansForJourneyInput = z.infer<typeof selectGuardiansForJourneySchema>;
export type AcknowledgeAlertInput = z.infer<typeof acknowledgeAlertSchema>;
export type TerminateLocationSharingSessionInput = z.infer<
  typeof terminateLocationSharingSessionSchema
>;
