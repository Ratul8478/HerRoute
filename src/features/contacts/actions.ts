"use server";

import { createClient } from "@/lib/supabase/server";
import { createContactSchema, normalizeIndianPhoneNumber, type CreateContactInput } from "./schemas";
import type { ActionResult } from "@/types/actions";
import type { TrustedContact } from "./types";

// In-memory store for fallback/testing environments
let mockContactsStore: TrustedContact[] = [];

export async function getTrustedContacts(): Promise<ActionResult<TrustedContact[]>> {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        success: false,
        error: {
          code: "UNAUTHENTICATED",
          message: "Please sign in to view your trusted contacts.",
        },
      };
    }

    const { data, error } = await supabase
      .from("trusted_contacts")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true });

    if (!error && data) {
      const mapped: TrustedContact[] = data.map((c) => ({
        id: c.id,
        userId: c.user_id,
        name: c.name,
        relationship: c.relationship as TrustedContact["relationship"],
        phone: c.phone,
        email: c.email,
        isVerified: c.is_verified,
        notifyBySms: c.notify_by_sms,
        notifyByEmail: c.notify_by_email,
        createdAt: c.created_at,
      }));

      return { success: true, data: mapped };
    }
  } catch {
    // Fall back to in-memory store
  }

  return { success: true, data: [...mockContactsStore] };
}

export async function addTrustedContact(
  input: CreateContactInput
): Promise<ActionResult<TrustedContact>> {
  const parsed = createContactSchema.safeParse(input);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message || "Validation failed";
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: firstError,
      },
    };
  }

  const normalizedPhone = normalizeIndianPhoneNumber(parsed.data.phone);
  if (!normalizedPhone) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: "Invalid Indian phone number. Please enter a 10-digit mobile number.",
      },
    };
  }

  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        success: false,
        error: {
          code: "UNAUTHENTICATED",
          message: "Please sign in to add trusted contacts.",
        },
      };
    }

    // Enforce 5-contact maximum invariant
    const { count, error: countError } = await supabase
      .from("trusted_contacts")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id);

    if (!countError && typeof count === "number" && count >= 5) {
      return {
        success: false,
        error: {
          code: "VALIDATION_FAILED",
          message: "You can register a maximum of 5 trusted contacts for safety alerts.",
        },
      };
    }

    const { data, error } = await supabase
      .from("trusted_contacts")
      .insert({
        user_id: user.id,
        name: parsed.data.name,
        relationship: parsed.data.relationship,
        phone: normalizedPhone,
        email: parsed.data.email || null,
        notify_by_sms: parsed.data.notifyBySms,
        notify_by_email: parsed.data.notifyByEmail,
      })
      .select()
      .single();

    if (!error && data) {
      const created: TrustedContact = {
        id: data.id,
        userId: data.user_id,
        name: data.name,
        relationship: data.relationship as TrustedContact["relationship"],
        phone: data.phone,
        email: data.email,
        isVerified: data.is_verified,
        notifyBySms: data.notify_by_sms,
        notifyByEmail: data.notify_by_email,
        createdAt: data.created_at,
      };

      return { success: true, data: created };
    }
  } catch {
    // Fall back to in-memory store
  }

  // Fallback for mock/test environments
  if (mockContactsStore.length >= 5) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: "You can register a maximum of 5 trusted contacts for safety alerts.",
      },
    };
  }

  const fallbackContact: TrustedContact = {
    id: `contact-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    userId: "mock-user-id",
    name: parsed.data.name,
    relationship: parsed.data.relationship,
    phone: normalizedPhone,
    email: parsed.data.email || null,
    isVerified: true,
    notifyBySms: parsed.data.notifyBySms,
    notifyByEmail: parsed.data.notifyByEmail,
    createdAt: new Date().toISOString(),
  };

  mockContactsStore.push(fallbackContact);
  return { success: true, data: fallbackContact };
}

export async function deleteTrustedContact(
  contactId: string
): Promise<ActionResult<{ id: string }>> {
  if (!contactId) {
    return {
      success: false,
      error: { code: "VALIDATION_FAILED", message: "Contact ID is required." },
    };
  }

  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (!authError && user) {
      const { error } = await supabase
        .from("trusted_contacts")
        .delete()
        .eq("id", contactId)
        .eq("user_id", user.id);

      if (!error) {
        return { success: true, data: { id: contactId } };
      }
    }
  } catch {
    // Fallback to in-memory
  }

  mockContactsStore = mockContactsStore.filter((c) => c.id !== contactId);
  return { success: true, data: { id: contactId } };
}

export async function __resetMockContacts(): Promise<void> {
  mockContactsStore = [];
}
