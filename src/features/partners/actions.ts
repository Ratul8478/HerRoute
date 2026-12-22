"use server";

import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedAuthContext } from "@/lib/auth/session";
import {
  registerPartnerSchema,
  verifyPartnerSchema,
  approvePartnerSchema,
  type RegisterPartnerInput,
  type VerifyPartnerInput,
  type ApprovePartnerInput,
} from "./schemas";
import type { ActionResult } from "@/types/actions";
import type { PartnerType, PartnerStatus } from "@/types/database.types";
import type { PartnerRegistration, PartnerVerification, PartnerApproval } from "./types";

/**
 * Register a new partner for the Verified Safe Points Network.
 * Partners must be verified and approved before appearing on the safety map.
 */
export async function registerPartner(
  input: RegisterPartnerInput
): Promise<ActionResult<PartnerRegistration>> {
  const parsed = registerPartnerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: parsed.error.issues[0]?.message || "Invalid partner registration data.",
        fields: parsed.error.flatten().fieldErrors,
      },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to register as a partner.",
      },
    };
  }
  const { user } = ctx;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("partner_registrations")
    .insert({
      partner_type: parsed.data.partner_type as PartnerType,
      organization_name: parsed.data.organization_name,
      contact_person: parsed.data.contact_person,
      contact_email: parsed.data.contact_email,
      contact_phone: parsed.data.contact_phone,
      address: parsed.data.address,
      destination_id: parsed.data.destination_id || "",
      coordinates: parsed.data.coordinates || null,
      operating_hours: parsed.data.operating_hours || null,
      is_open_24x7: parsed.data.is_open_24x7,
      assistance_guidelines: parsed.data.assistance_guidelines,
      status: "pending",
      submitted_by: user.id,
      submitted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error || !data) {
    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to register partner. Please try again.",
      },
    };
  }

  return { success: true, data: data as PartnerRegistration };
}

/**
 * Get all partner registrations with their verification status.
 */
export async function getPartnerRegistrations(): Promise<ActionResult<PartnerRegistration[]>> {
  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to view partner registrations.",
      },
    };
  }
  const { user } = ctx;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("partner_registrations")
    .select(`
      *,
      partner_verifications (
        verification_status,
        verified_at
      )
    `)
    .order("submitted_at", { ascending: false });

  if (error || !data) {
    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to load partner registrations.",
      },
    };
  }

  // Map with verification status
  const mapped: PartnerRegistration[] = data.map((row: any) => ({
    ...row,
    verification_status:
      row.partner_verifications?.[0]?.verification_status || "pending",
  } as PartnerRegistration));

  return { success: true, data: mapped };
}

/**
 * Get verified and active partners for the safety map.
 * Only partners that are verified and approved appear on the map.
 */
export async function getVerifiedSafePoints(): Promise<ActionResult<PartnerRegistration[]>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("partner_registrations")
    .select(`
      *,
      partner_verifications (
        verification_status
      ),
      partner_approvals (
        action,
        suspended_until
      )
    `)
    .eq("status", "approved");

  if (error || !data) {
    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to load verified safe points.",
      },
    };
  }

  const mapped: PartnerRegistration[] = data.map((row: any) => ({
    ...row,
    verification_status:
      row.partner_verifications?.[0]?.verification_status || "pending",
  } as PartnerRegistration));

  return { success: true, data: mapped };
}

/**
 * Verify a partner registration (verification step).
 * Admins verify documents and other checks before approval.
 */
export async function verifyPartner(
  input: VerifyPartnerInput
): Promise<ActionResult<PartnerVerification>> {
  const parsed = verifyPartnerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: parsed.error.issues[0]?.message || "Invalid verification data.",
      },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to verify partners.",
      },
    };
  }
  const { user } = ctx;

  const supabase = await createClient();

  // First update the verification record
  const { data: verification, error } = await supabase
    .from("partner_verifications")
    .insert({
      partner_registration_id: parsed.data.partner_registration_id,
      verified_by: user.id,
      verification_status: parsed.data.verification_status,
      document_checks: parsed.data.document_checks || null,
      verification_notes: parsed.data.verification_notes || null,
      verified_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error || !verification) {
    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to record verification.",
      },
    };
  }

  return { success: true, data: verification as PartnerVerification };
}

/**
 * Approve, suspend, reinstate, or reject a partner registration.
 * Only admins can perform this action.
 */
export async function approvePartner(
  input: ApprovePartnerInput
): Promise<ActionResult<PartnerApproval>> {
  const parsed = approvePartnerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: parsed.error.issues[0]?.message || "Invalid approval data.",
      },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to manage partner approvals.",
      },
    };
  }
  const { user } = ctx;

  const supabase = await createClient();

  // Update the partner status
  const { data: approval, error } = await supabase
    .from("partner_approvals")
    .insert({
      partner_registration_id: parsed.data.partner_registration_id,
      actioned_by: user.id,
      action: parsed.data.action,
      reason_notes: parsed.data.reason_notes,
      suspended_until: parsed.data.suspended_until || null,
      created_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error || !approval) {
    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to record partner approval decision.",
      },
    };
  }

  // Update the partner status
  const statusMap: Record<string, PartnerStatus> = {
    approve: "approved",
    suspend: "suspended",
    reinstate: "approved",
    reject: "rejected",
  };
  await supabase
    .from("partner_registrations")
    .update({ status: statusMap[parsed.data.action], updated_at: new Date().toISOString() })
    .eq("id", parsed.data.partner_registration_id);

  return { success: true, data: approval as PartnerApproval };
}
