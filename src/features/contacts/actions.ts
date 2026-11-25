"use server";

import crypto from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedAuthContext } from "@/lib/auth/session";
import {
  createContactSchema,
  normalizeIndianPhoneNumber,
  type CreateContactInput,
} from "./schemas";
import type { ActionResult } from "@/types/actions";
import type { TrustedContact } from "./types";

let mockContactsStore: TrustedContact[] = [];

export async function getTrustedContacts(): Promise<ActionResult<TrustedContact[]>> {
  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to view your trusted contacts.",
      },
    };
  }
  const { user, source } = ctx;

  if (source === "supabase") {
    try {
      const supabase = await createClient();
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
      // Fall back to user-scoped store
    }
  }

  return {
    success: true,
    data: mockContactsStore.filter((c) => c.userId === user.id),
  };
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

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to add trusted contacts.",
      },
    };
  }
  const { user, source } = ctx;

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

  if (source === "supabase") {
    try {
      const supabase = await createClient();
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
      // Fall back to user-scoped store
    }
  }

  const userContacts = mockContactsStore.filter((c) => c.userId === user.id);
  if (userContacts.length >= 5) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: "You can register a maximum of 5 trusted contacts for safety alerts.",
      },
    };
  }

  const fallbackContact: TrustedContact = {
    id: `contact-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`,
    userId: user.id,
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

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to delete trusted contacts.",
      },
    };
  }
  const { user, source } = ctx;

  if (source === "supabase") {
    try {
      const supabase = await createClient();
      const { data: contact } = await supabase
        .from("trusted_contacts")
        .select("id, user_id")
        .eq("id", contactId)
        .single();

      if (!contact) {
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
            message: "You are not authorized to delete this contact.",
          },
        };
      }

      const { error } = await supabase
        .from("trusted_contacts")
        .delete()
        .eq("id", contactId)
        .eq("user_id", user.id);

      if (!error) {
        return { success: true, data: { id: contactId } };
      }
    } catch {
      // Fall back to memory store
    }
  }

  const contact = mockContactsStore.find((c) => c.id === contactId);
  if (!contact) {
    return {
      success: false,
      error: { code: "NOT_FOUND", message: "Trusted contact not found." },
    };
  }
  if (contact.userId !== user.id) {
    return {
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "You are not authorized to delete this contact.",
      },
    };
  }

  mockContactsStore = mockContactsStore.filter((c) => c.id !== contactId);
  return { success: true, data: { id: contactId } };
}

export async function __resetMockContacts(): Promise<void> {
  if (process.env.NODE_ENV !== "test") {
    throw new Error("Forbidden: test reset action cannot be called outside test environment.");
  }
  mockContactsStore = [];
}
