"use server";

import crypto from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedAuthContext } from "@/lib/auth/session";
import {
  getTrustedContacts,
  deleteTrustedContact,
} from "@/features/contacts/actions";
import {
  getTrips,
} from "@/features/trips/actions";
import {
  inviteGuardianSchema,
  acceptGuardianInvitationSchema,
  rejectGuardianInvitationSchema,
  removeGuardianSchema,
  selectGuardiansForJourneySchema,
  acknowledgeAlertSchema,
  terminateLocationSharingSessionSchema,
  type InviteGuardianInput,
  type AcceptGuardianInvitationInput,
  type RejectGuardianInvitationInput,
  type RemoveGuardianInput,
  type SelectGuardiansForJourneyInput,
  type AcknowledgeAlertInput,
  type TerminateLocationSharingSessionInput,
} from "./schemas";
import {
  mockGuardianInvitationsStore,
  mockLocationSharingSessionsStore,
  mockGuardianAcknowledgementsStore,
  resetMockGuardianStore,
  setMockGuardianInvitationsStore,
  generateInvitationToken,
  nowISO,
} from "./store";
import type { ActionResult } from "@/types/actions";
import type {
  GuardianInvitation,
  LocationSharingSession,
  GuardianAcknowledgement,
  Guardian,
  GuardianStatusSummary,
  GuardianInvitationStatus,
  AcknowledgementStatus,
} from "./types";

const INVITATION_TTL_DAYS = 7;
const MAX_GUARDIANS_PER_JOURNEY = 5;

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */

function mapDbInvitation(
  row: any,
  contact?: { name: string; phone: string; relationship: string } | null
): GuardianInvitation {
  return {
    id: row.id,
    inviter_user_id: row.inviter_user_id,
    traveler_user_id: row.traveler_user_id,
    guardian_phone: row.guardian_phone,
    status: row.status as GuardianInvitationStatus,
    expires_at: row.expires_at,
    created_at: row.created_at,
    // Extended camelCase fields used by UI layer
    inviterUserId: row.inviter_user_id,
    trustedContactId: row.trusted_contact_id,
    inviteeEmail: row.invitee_email,
    inviteePhone: row.invitee_phone,
    invitationToken: row.invitation_token,
    expiresAt: row.expires_at,
    acceptedAt: row.accepted_at,
    rejectedAt: row.rejected_at,
    updatedAt: row.updated_at,
    createdAt: row.created_at,
    contactName: contact?.name ?? null,
    contactPhone: contact?.phone ?? null,
    contactRelationship: contact?.relationship ?? null,
  } as unknown as GuardianInvitation;
}

function mapDbSession(row: any): LocationSharingSession {
  return {
    id: row.id,
    traveler_user_id: row.traveler_user_id,
    guardian_user_id: row.guardian_user_id,
    trip_id: row.trip_id,
    guardian_contact_id: row.guardian_contact_id,
    is_active: row.is_active,
    started_at: row.started_at,
    expires_at: row.expires_at,
    // Extended camelCase fields used by UI layer
    tripId: row.trip_id,
    guardianContactId: row.guardian_contact_id,
    travelerUserId: row.traveler_user_id,
    isActive: row.is_active,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    terminatedAt: row.terminated_at,
    terminatedBy: row.terminated_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    tripTitle: row.trip_title ?? null,
    tripStatus: row.trip_status ?? null,
    guardianName: row.guardian_name ?? null,
    guardianPhone: row.guardian_phone ?? null,
  } as unknown as LocationSharingSession;
}

function mapDbAcknowledgement(row: any): GuardianAcknowledgement {
  return {
    id: row.id,
    alert_id: row.alert_id,
    guardian_id: row.guardian_id,
    acknowledged: row.acknowledged,
    acknowledged_at: row.acknowledged_at,
    // Extended camelCase fields used by UI layer
    notificationId: row.notification_id,
    guardianContactId: row.guardian_contact_id,
    tripId: row.trip_id,
    status: row.status as AcknowledgementStatus,
    deliveredAt: row.delivered_at,
    readAt: row.read_at,
    acknowledgedAt: row.acknowledged_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  } as GuardianAcknowledgement;
}

function mapDbGuardian(
  contact: any,
  invitationStatus: GuardianInvitationStatus | null
): Guardian {
  return {
    id: contact.id,
    userId: contact.user_id,
    name: contact.name,
    relationship: contact.relationship,
    phone: contact.phone,
    email: contact.email,
    isVerified: contact.is_verified,
    notifyBySms: contact.notify_by_sms,
    notifyByEmail: contact.notify_by_email,
    createdAt: contact.created_at,
    invitationStatus: invitationStatus ?? "pending",
  };
}

/* ------------------------------------------------------------------ */
/*  1. Invite a trusted contact to become a guardian                  */
/* ------------------------------------------------------------------ */

export async function inviteGuardian(
  input: InviteGuardianInput
): Promise<ActionResult<GuardianInvitation>> {
  const parsed = inviteGuardianSchema.safeParse(input);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message || "Validation failed";
    return {
      success: false,
      error: { code: "VALIDATION_FAILED", message: firstError },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to invite a guardian.",
      },
    };
  }
  const { user, source } = ctx;
  const { trustedContactId } = parsed.data;

  if (source === "supabase") {
    try {
      const supabase = await createClient();

      // Verify the trusted contact exists and belongs to the current user
      const { data: contact, error: contactError } = await supabase
        .from("trusted_contacts")
        .select("id, name, phone, relationship, user_id")
        .eq("id", trustedContactId)
        .single();

      if (contactError || !contact) {
        return {
          success: false,
          error: { code: "NOT_FOUND", message: "Trusted contact not found." },
        };
      }

      if (contact.user_id !== user.id) {
        return {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "You are not authorized to invite this contact as a guardian.",
          },
        };
      }

      // Reject if a pending or accepted invitation already exists for this contact
      const { data: existing } = await supabase
        .from("guardian_invitations")
        .select("id, status")
        .eq("trusted_contact_id", trustedContactId)
        .eq("inviter_user_id", user.id)
        .in("status", ["pending", "accepted"])
        .maybeSingle();

      if (existing) {
        return {
          success: false,
          error: {
            code: "CONFLICT",
            message:
              existing.status === "accepted"
                ? "This contact is already a guardian."
                : "A pending invitation already exists for this contact.",
          },
        };
      }

      const expiresAt = new Date(
        Date.now() + INVITATION_TTL_DAYS * 24 * 60 * 60 * 1000
      ).toISOString();

      const { data, error } = await supabase
        .from("guardian_invitations")
        .insert({
          inviter_user_id: user.id,
          traveler_user_id: user.id,
          guardian_phone: contact.phone,
          trusted_contact_id: trustedContactId,
          status: "pending",
          expires_at: expiresAt,
        })
        .select()
        .single();

      if (!error && data) {
        const invitation: GuardianInvitation = mapDbInvitation(data, {
          name: contact.name,
          phone: contact.phone,
          relationship: contact.relationship,
        });

        // Record an in-app notification for the invitation being sent
        await supabase.from("notifications").insert({
          recipient_user_id: user.id,
          channel: "in_app",
          title: "Guardian invitation sent",
          body: `An invitation to be a guardian has been sent to ${contact.name} (${contact.phone}).`,
          status: "sent",
          sent_at: new Date().toISOString(),
        });

        return { success: true, data: invitation };
      }
    } catch {
      // Fall back to mock store
    }
  }

  // ---- Mock store fallback (offline / demo) ----
  const contactsRes = await getTrustedContacts();
  if (!contactsRes.success || !contactsRes.data) {
    return {
      success: false,
      error: { code: "NOT_FOUND", message: "Trusted contact not found." },
    };
  }

  const contact = contactsRes.data.find((c) => c.id === trustedContactId);
  if (!contact) {
    return {
      success: false,
      error: { code: "NOT_FOUND", message: "Trusted contact not found." },
    };
  }

  const existing = mockGuardianInvitationsStore.find(
    (i) =>
      i.trustedContactId === trustedContactId &&
      i.inviterUserId === user.id &&
      (i.status === "pending" || i.status === "accepted")
  );
  if (existing) {
    return {
      success: false,
      error: {
        code: "CONFLICT",
        message:
          existing.status === "accepted"
            ? "This contact is already a guardian."
            : "A pending invitation already exists for this contact.",
      },
    };
  }

  const expiresAt = new Date(
    Date.now() + INVITATION_TTL_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();

  const invitation: GuardianInvitation = {
    id: `invitation-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`,
    inviterUserId: user.id,
    trustedContactId,
    inviteeEmail: null,
    inviteePhone: null,
    status: "pending",
    invitationToken: generateInvitationToken(),
    expiresAt,
    acceptedAt: null,
    rejectedAt: null,
    createdAt: nowISO(),
    updatedAt: nowISO(),
    contactName: contact.name,
    contactPhone: contact.phone,
    contactRelationship: contact.relationship,
  } as unknown as GuardianInvitation;

  mockGuardianInvitationsStore.push(invitation);
  return { success: true, data: invitation };
}

/* ------------------------------------------------------------------ */
/*  2. Accept a guardian invitation                                   */
/* ------------------------------------------------------------------ */

export async function acceptGuardianInvitation(
  input: AcceptGuardianInvitationInput
): Promise<ActionResult<{ invitationId: string; status: GuardianInvitationStatus }>> {
  const parsed = acceptGuardianInvitationSchema.safeParse(input);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message || "Validation failed";
    return {
      success: false,
      error: { code: "VALIDATION_FAILED", message: firstError },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to respond to a guardian invitation.",
      },
    };
  }
  const { user, source } = ctx;
  const { invitationToken } = parsed.data;

  if (source === "supabase") {
    try {
      const supabase = await createClient();

      const { data: invitation, error: fetchError } = await supabase
        .from("guardian_invitations")
        .select("*, trusted_contacts!inner(user_id)")
        .eq("invitation_token", invitationToken)
        .single();

      if (fetchError || !invitation) {
        return {
          success: false,
          error: { code: "NOT_FOUND", message: "Invitation not found." },
        };
      }

      const trustedContact = (invitation as any).trusted_contacts as
        | { user_id: string }
        | undefined;

      if (!trustedContact || trustedContact.user_id !== user.id) {
        return {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "You are not authorized to accept this invitation.",
          },
        };
      }

      if (invitation.status !== "pending") {
        return {
          success: false,
          error: {
            code: "CONFLICT",
            message: `This invitation has already been ${invitation.status}.`,
          },
        };
      }

      const now = new Date().toISOString();
      if (new Date(invitation.expires_at) < new Date(now)) {
        // Mark expired
        await supabase
          .from("guardian_invitations")
          .update({ status: "expired", updated_at: now })
          .eq("id", invitation.id);
        return {
          success: false,
          error: { code: "CONFLICT", message: "This invitation has expired." },
        };
      }

      const { error } = await supabase
        .from("guardian_invitations")
        .update({
          status: "accepted",
          accepted_at: now,
          updated_at: now,
        })
        .eq("id", invitation.id);

      if (error) {
        return {
          success: false,
          error: { code: "INTERNAL_ERROR", message: "Failed to accept invitation." },
        };
      }

      return {
        success: true,
        data: { invitationId: invitation.id, status: "accepted" },
      };
    } catch {
      // Fall back to mock store
    }
  }

  // ---- Mock store fallback ----
  const invitation = mockGuardianInvitationsStore.find(
    (i) => i.invitationToken === invitationToken
  );
  if (!invitation) {
    return {
      success: false,
      error: { code: "NOT_FOUND", message: "Invitation not found." },
    };
  }

  // The invitee is the user who owns the trusted contact
  const contactsRes = await getTrustedContacts();
  if (!contactsRes.success || !contactsRes.data) {
    return {
      success: false,
      error: { code: "NOT_FOUND", message: "Trusted contact not found." },
    };
  }

  const contact = contactsRes.data.find((c) => c.id === invitation.trustedContactId);
  if (!contact || contact.userId !== user.id) {
    return {
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "You are not authorized to accept this invitation.",
      },
    };
  }

  if (invitation.status !== "pending") {
    return {
      success: false,
      error: {
        code: "CONFLICT",
        message: `This invitation has already been ${invitation.status}.`,
      },
    };
  }

  if (invitation.expiresAt && new Date(invitation.expiresAt) < new Date(nowISO())) {
    invitation.status = "rejected";
    invitation.updatedAt = nowISO();
    return {
      success: false,
      error: { code: "CONFLICT", message: "This invitation has expired." },
    };
  }

  invitation.status = "accepted";
  invitation.acceptedAt = nowISO();
  invitation.updatedAt = nowISO();

  return {
    success: true,
    data: { invitationId: invitation.id, status: "accepted" },
  };
}

/* ------------------------------------------------------------------ */
/*  3. Reject a guardian invitation                                   */
/* ------------------------------------------------------------------ */

export async function rejectGuardianInvitation(
  input: RejectGuardianInvitationInput
): Promise<ActionResult<{ invitationId: string; status: GuardianInvitationStatus }>> {
  const parsed = rejectGuardianInvitationSchema.safeParse(input);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message || "Validation failed";
    return {
      success: false,
      error: { code: "VALIDATION_FAILED", message: firstError },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to respond to a guardian invitation.",
      },
    };
  }
  const { user, source } = ctx;
  const { invitationToken } = parsed.data;

  if (source === "supabase") {
    try {
      const supabase = await createClient();

      const { data: invitation, error: fetchError } = await supabase
        .from("guardian_invitations")
        .select("*, trusted_contacts!inner(user_id)")
        .eq("invitation_token", invitationToken)
        .single();

      if (fetchError || !invitation) {
        return {
          success: false,
          error: { code: "NOT_FOUND", message: "Invitation not found." },
        };
      }

      const trustedContact = (invitation as any).trusted_contacts as
        | { user_id: string }
        | undefined;

      if (!trustedContact || trustedContact.user_id !== user.id) {
        return {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "You are not authorized to reject this invitation.",
          },
        };
      }

      if (invitation.status !== "pending") {
        return {
          success: false,
          error: {
            code: "CONFLICT",
            message: `This invitation has already been ${invitation.status}.`,
          },
        };
      }

      const now = new Date().toISOString();

      const { error } = await supabase
        .from("guardian_invitations")
        .update({ status: "rejected", rejected_at: now, updated_at: now })
        .eq("id", invitation.id);

      if (error) {
        return {
          success: false,
          error: { code: "INTERNAL_ERROR", message: "Failed to reject invitation." },
        };
      }

      return {
        success: true,
        data: { invitationId: invitation.id, status: "rejected" },
      };
    } catch {
      // Fall back to mock store
    }
  }

  // ---- Mock store fallback ----
  const invitation = mockGuardianInvitationsStore.find(
    (i) => i.invitationToken === invitationToken
  );
  if (!invitation) {
    return {
      success: false,
      error: { code: "NOT_FOUND", message: "Invitation not found." },
    };
  }

  const contactsRes = await getTrustedContacts();
  if (!contactsRes.success || !contactsRes.data) {
    return {
      success: false,
      error: { code: "NOT_FOUND", message: "Trusted contact not found." },
    };
  }

  const contact = contactsRes.data.find((c) => c.id === invitation.trustedContactId);
  if (!contact || contact.userId !== user.id) {
    return {
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "You are not authorized to reject this invitation.",
      },
    };
  }

  if (invitation.status !== "pending") {
    return {
      success: false,
      error: {
        code: "CONFLICT",
        message: `This invitation has already been ${invitation.status}.`,
      },
    };
  }

  invitation.status = "rejected";
  invitation.rejectedAt = nowISO();
  invitation.updatedAt = nowISO();

  return {
    success: true,
    data: { invitationId: invitation.id, status: "rejected" },
  };
}

/* ------------------------------------------------------------------ */
/*  4. Remove a guardian                                              */
/* ------------------------------------------------------------------ */

export async function removeGuardian(
  input: RemoveGuardianInput
): Promise<ActionResult<{ id: string }>> {
  const parsed = removeGuardianSchema.safeParse(input);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message || "Validation failed";
    return {
      success: false,
      error: { code: "VALIDATION_FAILED", message: firstError },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to remove a guardian.",
      },
    };
  }
  const { user, source } = ctx;
  const { trustedContactId } = parsed.data;

  if (source === "supabase") {
    try {
      const supabase = await createClient();

      // Verify ownership of the trusted contact
      const { data: contact } = await supabase
        .from("trusted_contacts")
        .select("id, user_id")
        .eq("id", trustedContactId)
        .single();

      if (!contact) {
        return {
          success: false,
          error: { code: "NOT_FOUND", message: "Guardian not found." },
        };
      }

      if (contact.user_id !== user.id) {
        return {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "You are not authorized to remove this guardian.",
          },
        };
      }

      // Terminate any active location sharing sessions for this guardian
      await supabase
        .from("location_sharing_sessions")
        .update({
          is_active: false,
          terminated_at: new Date().toISOString(),
          terminated_by: user.id,
        })
        .eq("guardian_contact_id", trustedContactId)
        .eq("is_active", true);

      // Delete related invitations for this contact
      await supabase.from("guardian_invitations").delete().eq("trusted_contact_id", trustedContactId).eq("inviter_user_id", user.id);

      // Delete the trusted contact itself
      const { error } = await supabase
        .from("trusted_contacts")
        .delete()
        .eq("id", trustedContactId)
        .eq("user_id", user.id);

      if (!error) {
        return { success: true, data: { id: trustedContactId } };
      }
    } catch {
      // Fall back to mock store
    }
  }

  // ---- Mock store fallback ----
  const contactIdx = mockGuardianInvitationsStore.findIndex(
    (i) => i.trustedContactId === trustedContactId && i.inviterUserId === user.id
  );
  // We need access to the contacts store to verify ownership. Re-fetch via getTrustedContacts.
  const contactsRes = await getTrustedContacts();
  if (!contactsRes.success || !contactsRes.data) {
    return {
      success: false,
      error: { code: "NOT_FOUND", message: "Guardian not found." },
    };
  }

  const contact = contactsRes.data.find((c) => c.id === trustedContactId);
  if (!contact) {
    return {
      success: false,
      error: { code: "NOT_FOUND", message: "Guardian not found." },
    };
  }
  if (contact.userId !== user.id) {
    return {
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "You are not authorized to remove this guardian.",
      },
    };
  }

  // Terminate active sharing sessions for this guardian
  for (const session of mockLocationSharingSessionsStore) {
    if (
      session.guardianContactId === trustedContactId &&
      session.travelerUserId === user.id &&
      session.isActive
    ) {
      session.isActive = false;
      session.endedAt = nowISO();
      session.terminatedAt = nowISO();
      session.terminatedBy = user.id;
      session.updatedAt = nowISO();
    }
  }

  // Remove invitations for this contact
  setMockGuardianInvitationsStore(
    mockGuardianInvitationsStore.filter(
      (i) => !(i.trustedContactId === trustedContactId && i.inviterUserId === user.id)
    )
  );

  // Remove the contact from the mock contacts store via deleteTrustedContact
  const delRes = await deleteTrustedContact(trustedContactId);
  if (!delRes.success) {
    return {
      success: false,
      error: { code: "NOT_FOUND", message: "Guardian not found." },
    };
  }

  return { success: true, data: { id: trustedContactId } };
}

/* ------------------------------------------------------------------ */
/*  5. Select guardians for a journey (per-trip guardian selection)   */
/* ------------------------------------------------------------------ */

export async function selectGuardiansForJourney(
  input: SelectGuardiansForJourneyInput
): Promise<ActionResult<LocationSharingSession[]>> {
  const parsed = selectGuardiansForJourneySchema.safeParse(input);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message || "Validation failed";
    return {
      success: false,
      error: { code: "VALIDATION_FAILED", message: firstError },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to select guardians for a journey.",
      },
    };
  }
  const { user, source } = ctx;
  const { tripId, guardianContactIds } = parsed.data;

  if (source === "supabase") {
    try {
      const supabase = await createClient();

      // Verify the trip belongs to the current user
      const { data: trip, error: tripError } = await supabase
        .from("trips")
        .select("id, user_id, title, status")
        .eq("id", tripId)
        .single();

      if (tripError || !trip) {
        return {
          success: false,
          error: { code: "NOT_FOUND", message: "Journey not found." },
        };
      }

      if (trip.user_id !== user.id) {
        return {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "You are not authorized to select guardians for this journey.",
          },
        };
      }

      // Verify each guardian contact belongs to the user and has an accepted invitation
      const { data: guardians, error: guardiansError } = await supabase
        .from("guardian_invitations")
        .select("trusted_contact_id, status")
        .eq("inviter_user_id", user.id)
        .in("trusted_contact_id", guardianContactIds)
        .eq("status", "accepted");

      if (guardiansError) {
        return {
          success: false,
          error: { code: "INTERNAL_ERROR", message: "Failed to verify guardians." },
        };
      }

      const acceptedGuardianIds = new Set(
        (guardians || []).map((g) => g.trusted_contact_id)
      );

      const invalidGuardians = guardianContactIds.filter(
        (id) => !acceptedGuardianIds.has(id)
      );

      if (invalidGuardians.length > 0) {
        return {
          success: false,
          error: {
            code: "VALIDATION_FAILED",
            message:
              "One or more selected contacts are not accepted guardians. Invite and accept them first.",
          },
        };
      }

      // Deactivate existing sessions for this trip that are not in the new selection
      if (guardianContactIds.length > 0) {
        await supabase
          .from("location_sharing_sessions")
          .update({
            is_active: false,
            ended_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq("trip_id", tripId)
          .eq("is_active", true)
          .filter("guardian_contact_id", "not.in", `(${guardianContactIds.join(",")})`);
      } else {
        await supabase
          .from("location_sharing_sessions")
          .update({ is_active: false, ended_at: new Date().toISOString(), updated_at: new Date().toISOString() })
          .eq("trip_id", tripId)
          .eq("is_active", true);
      }

      // Upsert active sessions for each selected guardian
      const sessions: LocationSharingSession[] = [];
      const now = new Date().toISOString();

      for (const guardianContactId of guardianContactIds) {
        // Check if a session already exists
        const { data: existing } = await supabase
          .from("location_sharing_sessions")
          .select("*")
          .eq("trip_id", tripId)
          .eq("guardian_contact_id", guardianContactId)
          .maybeSingle();

        if (existing) {
          const { data: updated, error: updError } = await supabase
            .from("location_sharing_sessions")
            .update({
              is_active: true,
              started_at: now,
              ended_at: null,
              terminated_at: null,
              terminated_by: null,
              updated_at: now,
            })
            .eq("id", existing.id)
            .select()
            .single();

          if (!updError && updated) {
            sessions.push(mapDbSession(updated));
          }
        } else {
          const { data: created, error: createError } = await supabase
            .from("location_sharing_sessions")
            .insert({
              trip_id: tripId,
              guardian_user_id: user.id,
              guardian_contact_id: guardianContactId,
              traveler_user_id: user.id,
              is_active: true,
              started_at: now,
            })
            .select()
            .single();

          if (!createError && created) {
            sessions.push(mapDbSession(created));
          }
        }
      }

      return { success: true, data: sessions };
    } catch {
      // Fall back to mock store
    }
  }

  // ---- Mock store fallback ----
  // Verify trip ownership via getTrips
  const tripsRes = await getTrips();
  if (!tripsRes.success || !tripsRes.data) {
    return {
      success: false,
      error: { code: "NOT_FOUND", message: "Journey not found." },
    };
  }

  const trip = tripsRes.data.find((t) => t.id === tripId);
  if (!trip) {
    return {
      success: false,
      error: { code: "NOT_FOUND", message: "Journey not found." },
    };
  }
  if (trip.userId !== user.id) {
    return {
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "You are not authorized to select guardians for this journey.",
      },
    };
  }

  // Verify each guardian is an accepted guardian of the user
  const acceptedInvitations = mockGuardianInvitationsStore.filter(
    (i) =>
      i.inviterUserId === user.id &&
      i.trustedContactId &&
      guardianContactIds.includes(i.trustedContactId) &&
      i.status === "accepted"
  );

  const acceptedGuardianIds = new Set(
    acceptedInvitations.map((i) => i.trustedContactId)
  );

  const invalidGuardians = guardianContactIds.filter((id) => !acceptedGuardianIds.has(id));
  if (invalidGuardians.length > 0) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message:
          "One or more selected contacts are not accepted guardians. Invite and accept them first.",
      },
    };
  }

  const now = nowISO();
  const sessions: LocationSharingSession[] = [];

  // Deactivate sessions not in the new selection
  for (const session of mockLocationSharingSessionsStore) {
    if (
      session.tripId === tripId &&
      session.isActive &&
      session.guardianContactId &&
      !guardianContactIds.includes(session.guardianContactId)
    ) {
      session.isActive = false;
      session.endedAt = now;
      session.updatedAt = now;
    }
  }

  for (const guardianContactId of guardianContactIds) {
    const existingIdx = mockLocationSharingSessionsStore.findIndex(
      (s) => s.tripId === tripId && s.guardianContactId === guardianContactId
    );

    if (existingIdx !== -1) {
      const existing = mockLocationSharingSessionsStore[existingIdx];
      existing.isActive = true;
      existing.startedAt = now;
      existing.endedAt = null;
      existing.terminatedAt = null;
      existing.terminatedBy = null;
      existing.updatedAt = now;
      sessions.push({ ...existing });
    } else {
      const session = {
        id: `session-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`,
        traveler_user_id: user.id,
        guardian_user_id: user.id,
        trip_id: tripId,
        guardian_contact_id: guardianContactId,
        is_active: true,
        started_at: now,
        // Extended camelCase fields used by UI layer
        tripId,
        guardianContactId,
        travelerUserId: user.id,
        isActive: true,
        startedAt: now,
        endedAt: null,
        terminatedAt: null,
        terminatedBy: null,
        createdAt: now,
        updatedAt: now,
        tripTitle: trip.title,
        tripStatus: trip.status,
      } as unknown as LocationSharingSession;
      mockLocationSharingSessionsStore.push(session);
      sessions.push({ ...session });
    }
  }

  return { success: true, data: sessions };
}

/* ------------------------------------------------------------------ */
/*  6. Get guardian status (summary)                                  */
/* ------------------------------------------------------------------ */

export async function getGuardianStatus(): Promise<ActionResult<GuardianStatusSummary>> {
  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to view guardian status.",
      },
    };
  }
  const { user, source } = ctx;

  if (source === "supabase") {
    try {
      const supabase = await createClient();

      // Fetch trusted contacts with their latest invitation status
      const { data: contacts } = await supabase
        .from("trusted_contacts")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true });

      // Fetch invitations with contact details
      const { data: invitations } = await supabase
        .from("guardian_invitations")
        .select("*, trusted_contacts(name, phone, relationship)")
        .eq("inviter_user_id", user.id)
        .order("created_at", { ascending: true });

      // Fetch active location sharing sessions with trip + guardian details
      const { data: sessions } = await supabase
        .from("location_sharing_sessions")
        .select(
          "*, trips(title, status), trusted_contacts(name, phone)"
        )
        .eq("traveler_user_id", user.id)
        .eq("is_active", true)
        .order("started_at", { ascending: false });

      // Fetch acknowledgements for the user's trips
      const { data: acknowledgements } = await supabase
        .from("guardian_acknowledgements")
        .select("*")
        .order("created_at", { ascending: false });

      // Build guardian map: contact -> latest invitation status
      const invitationByContact = new Map<string, GuardianInvitationStatus | null>();
      (invitations || []).forEach((inv) => {
        if (inv.trusted_contact_id) {
          invitationByContact.set(
            inv.trusted_contact_id,
            inv.status as GuardianInvitationStatus
          );
        }
      });

      const guardians: Guardian[] = (contacts || []).map((c) =>
        mapDbGuardian(c, invitationByContact.get(c.id) ?? null)
      );

      const pendingInvitations: GuardianInvitation[] = (invitations || [])
        .filter((inv) => inv.status === "pending")
        .map((inv) => mapDbInvitation(inv, inv.trusted_contacts as any));

      // Received invitations: invitations for this user's contacts that are pending
      const receivedInvitations: GuardianInvitation[] = pendingInvitations;

      const activeSessions: LocationSharingSession[] = (sessions || []).map((s) =>
        mapDbSession(s)
      );

      const acks: GuardianAcknowledgement[] = (acknowledgements || []).map((a) =>
        mapDbAcknowledgement(a)
      );

      return {
        success: true,
        data: {
          totalGuardians: guardians.length,
          activeGuardians: guardians.filter((g) => g.invitationStatus === "accepted").length,
          pendingInvitations: pendingInvitations.length,
          activeSessions: activeSessions.length,
          guardians,
          invitations: pendingInvitations,
          sessions: activeSessions,
          acknowledgements: acks,
        },
      };
    } catch {
      // Fall back to mock store
    }
  }

  // ---- Mock store fallback ----
  const contactsRes = await getTrustedContacts();
  const contacts = contactsRes.success ? contactsRes.data : [];
  const userId = user.id || "";

  const invitations = [...mockGuardianInvitationsStore].filter(
    (i) => i.inviterUserId === userId
  );

  // Build guardian map
  const invitationByContact = new Map<string, GuardianInvitationStatus | null>();
  invitations.forEach((inv) => {
    if (inv.trustedContactId) {
      invitationByContact.set(inv.trustedContactId, inv.status);
    }
  });

  const guardians: Guardian[] = contacts.map((c) => ({
    id: c.id,
    userId: c.userId,
    name: c.name,
    relationship: c.relationship,
    phone: c.phone,
    email: c.email,
    isVerified: c.isVerified,
    notifyBySms: c.notifyBySms,
    notifyByEmail: c.notifyByEmail,
    createdAt: c.createdAt,
    invitationStatus: (invitationByContact.get(c.id) ?? "pending") as "pending" | "accepted" | "rejected",
  }));

  const pendingInvitations: GuardianInvitation[] = invitations.filter(
    (inv) => inv.status === "pending"
  );
  const receivedInvitations: GuardianInvitation[] = pendingInvitations;

  const activeSessions: LocationSharingSession[] = mockLocationSharingSessionsStore.filter(
    (s) => s.travelerUserId === userId && s.isActive
  );

  const acks: GuardianAcknowledgement[] = [...mockGuardianAcknowledgementsStore];

  return {
    success: true,
    data: {
      totalGuardians: guardians.length,
      activeGuardians: guardians.filter((g) => g.invitationStatus === "accepted").length,
      pendingInvitations: pendingInvitations.length,
      activeSessions: activeSessions.length,
      guardians,
      invitations: pendingInvitations,
      sessions: activeSessions,
      acknowledgements: acks,
    },
  };
}

/* ------------------------------------------------------------------ */
/*  7. Acknowledge an alert                                           */
/* ------------------------------------------------------------------ */

export async function acknowledgeAlert(
  input: AcknowledgeAlertInput
): Promise<ActionResult<{ acknowledgementId: string; status: AcknowledgementStatus }>> {
  const parsed = acknowledgeAlertSchema.safeParse(input);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message || "Validation failed";
    return {
      success: false,
      error: { code: "VALIDATION_FAILED", message: firstError },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to acknowledge an alert.",
      },
    };
  }
  const { user, source } = ctx;
  const { acknowledgementId, status } = parsed.data;

  if (source === "supabase") {
    try {
      const supabase = await createClient();

      // Verify the acknowledgement belongs to a trusted contact owned by the user
      const { data: ack, error: fetchError } = await supabase
        .from("guardian_acknowledgements")
        .select("*, trusted_contacts!inner(user_id)")
        .eq("id", acknowledgementId)
        .single();

      if (fetchError || !ack) {
        return {
          success: false,
          error: { code: "NOT_FOUND", message: "Acknowledgement not found." },
        };
      }

      const trustedContact = (ack as any).trusted_contacts as
        | { user_id: string }
        | undefined;

      if (!trustedContact || trustedContact.user_id !== user.id) {
        return {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "You are not authorized to acknowledge this alert.",
          },
        };
      }

      const now = new Date().toISOString();
      const update: any = { status, updated_at: now };

      if (status === "read") {
        update.read_at = now;
      }
      if (status === "acknowledged") {
        update.acknowledged_at = now;
      }

      const { error } = await supabase
        .from("guardian_acknowledgements")
        .update(update)
        .eq("id", acknowledgementId);

      if (error) {
        return {
          success: false,
          error: { code: "INTERNAL_ERROR", message: "Failed to acknowledge alert." },
        };
      }

      return {
        success: true,
        data: { acknowledgementId, status },
      };
    } catch {
      // Fall back to mock store
    }
  }

  // ---- Mock store fallback ----
  const ackIdx = mockGuardianAcknowledgementsStore.findIndex(
    (a) => a.id === acknowledgementId
  );
  if (ackIdx === -1) {
    return {
      success: false,
      error: { code: "NOT_FOUND", message: "Acknowledgement not found." },
    };
  }

  const ack = mockGuardianAcknowledgementsStore[ackIdx];

  // Verify the guardian contact belongs to the user
  const contactsRes = await getTrustedContacts();
  if (!contactsRes.success || !contactsRes.data) {
    return {
      success: false,
      error: { code: "NOT_FOUND", message: "Acknowledgement not found." },
    };
  }

  const contact = contactsRes.data.find((c) => c.id === ack.guardianContactId);
  if (!contact || contact.userId !== user.id) {
    return {
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "You are not authorized to acknowledge this alert.",
      },
    };
  }

  const now = nowISO();
  ack.status = status;
  ack.updatedAt = now;
  if (status === "read") ack.readAt = now;
  if (status === "acknowledged") ack.acknowledgedAt = now;

  return {
    success: true,
    data: { acknowledgementId, status },
  };
}

/* ------------------------------------------------------------------ */
/*  8. Terminate a location sharing session                           */
/* ------------------------------------------------------------------ */

export async function terminateLocationSharingSession(
  input: TerminateLocationSharingSessionInput
): Promise<ActionResult<{ sessionId: string }>> {
  const parsed = terminateLocationSharingSessionSchema.safeParse(input);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message || "Validation failed";
    return {
      success: false,
      error: { code: "VALIDATION_FAILED", message: firstError },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to terminate a location sharing session.",
      },
    };
  }
  const { user, source } = ctx;
  const { sessionId } = parsed.data;

  if (source === "supabase") {
    try {
      const supabase = await createClient();

      // Verify ownership of the session (traveler only)
      const { data: session, error: fetchError } = await supabase
        .from("location_sharing_sessions")
        .select("id, traveler_user_id, is_active")
        .eq("id", sessionId)
        .single();

      if (fetchError || !session) {
        return {
          success: false,
          error: { code: "NOT_FOUND", message: "Location sharing session not found." },
        };
      }

      if (session.traveler_user_id !== user.id) {
        return {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "You are not authorized to terminate this session.",
          },
        };
      }

      if (!session.is_active) {
        return {
          success: false,
          error: { code: "CONFLICT", message: "This session is already terminated." },
        };
      }

      const now = new Date().toISOString();

      const { error } = await supabase
        .from("location_sharing_sessions")
        .update({
          is_active: false,
          ended_at: now,
          terminated_at: now,
          terminated_by: user.id,
          updated_at: now,
        })
        .eq("id", sessionId);

      if (error) {
        return {
          success: false,
          error: { code: "INTERNAL_ERROR", message: "Failed to terminate session." },
        };
      }

      return { success: true, data: { sessionId } };
    } catch {
      // Fall back to mock store
    }
  }

  // ---- Mock store fallback ----
  const session = mockLocationSharingSessionsStore.find((s) => s.id === sessionId);
  if (!session) {
    return {
      success: false,
      error: { code: "NOT_FOUND", message: "Location sharing session not found." },
    };
  }

  if (session.travelerUserId !== user.id) {
    return {
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "You are not authorized to terminate this session.",
      },
    };
  }

  if (!session.isActive) {
    return {
      success: false,
      error: { code: "CONFLICT", message: "This session is already terminated." },
    };
  }

  const now = nowISO();
  session.isActive = false;
  session.endedAt = now;
  session.terminatedAt = now;
  session.terminatedBy = user.id;
  session.updatedAt = now;

  return { success: true, data: { sessionId } };
}

/* ------------------------------------------------------------------ */
/*  Test reset helper                                                 */
/* ------------------------------------------------------------------ */

export async function __resetMockGuardianStore(): Promise<void> {
  if (process.env.NODE_ENV !== "test") {
    throw new Error("Forbidden: test reset action cannot be called outside test environment.");
  }
  resetMockGuardianStore();
}
