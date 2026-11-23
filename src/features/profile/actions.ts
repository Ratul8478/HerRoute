"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  UpdateProfileSchema,
  ToggleConsentSchema,
  type UpdateProfileInput,
  type ToggleConsentInput,
} from "./schemas";
import type { ActionResult } from "@/types/actions";

export async function updateProfileAction(
  input: UpdateProfileInput
): Promise<ActionResult<{ success: true }>> {
  const validation = UpdateProfileSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: "Invalid profile data provided.",
        fields: validation.error.flatten().fieldErrors,
      },
    };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "You must be signed in to update your profile.",
      },
    };
  }

  const { displayName, emergencyBio, city } = validation.data;

  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: displayName,
      emergency_bio: emergencyBio || null,
      city: city || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) {
    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: error.message,
      },
    };
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");

  return {
    success: true,
    data: { success: true },
  };
}

export async function toggleConsentAction(
  input: ToggleConsentInput
): Promise<ActionResult<void>> {
  const validation = ToggleConsentSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: "Invalid consent toggle request.",
      },
    };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "You must be signed in to manage consents.",
      },
    };
  }

  const { purposeCode, granted } = validation.data;

  if (granted) {
    await supabase.from("user_consents").insert({
      user_id: user.id,
      purpose_code: purposeCode,
      notice_version: "v1.0",
      granted_at: new Date().toISOString(),
      withdrawn_at: null,
    });
  } else {
    await supabase
      .from("user_consents")
      .update({
        withdrawn_at: new Date().toISOString(),
      })
      .eq("user_id", user.id)
      .eq("purpose_code", purposeCode);
  }

  revalidatePath("/profile");
  return {
    success: true,
    data: undefined,
  };
}

export async function requestAccountDeletionAction(): Promise<ActionResult<{ scheduledPurgeAt: string }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "You must be signed in to request account deletion.",
      },
    };
  }

  const scheduledPurgeAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const { error } = await supabase.from("deletion_requests").insert({
    user_id: user.id,
    status: "pending",
    scheduled_purge_at: scheduledPurgeAt,
  });

  if (error) {
    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: error.message,
      },
    };
  }

  revalidatePath("/profile");

  return {
    success: true,
    data: { scheduledPurgeAt },
  };
}

export async function cancelAccountDeletionAction(): Promise<ActionResult<void>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "You must be signed in to cancel deletion.",
      },
    };
  }

  const { error } = await supabase
    .from("deletion_requests")
    .update({ status: "cancelled" })
    .eq("user_id", user.id)
    .eq("status", "pending");

  if (error) {
    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: error.message,
      },
    };
  }

  revalidatePath("/profile");
  return {
    success: true,
    data: undefined,
  };
}
