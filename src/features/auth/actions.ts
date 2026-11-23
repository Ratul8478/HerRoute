"use server";

import { createClient } from "@/lib/supabase/server";
import { hashPhoneNumber } from "@/lib/security/crypto";
import {
  SignUpSchema,
  SignInSchema,
  ResetPasswordSchema,
  type SignUpInput,
  type SignInInput,
  type ResetPasswordInput,
} from "./schemas";
import type { ActionResult } from "@/types/actions";

export async function signUpAction(
  input: SignUpInput
): Promise<ActionResult<{ userId: string }>> {
  const validation = SignUpSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: "Please correct the errors in the form.",
        fields: validation.error.flatten().fieldErrors,
      },
    };
  }

  const { email, password, displayName, phone } = validation.data;
  const supabase = await createClient();

  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        display_name: displayName,
      },
    },
  });

  if (authError || !authData.user) {
    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: authError?.message || "Failed to create account. Please try again.",
      },
    };
  }

  const userId = authData.user.id;
  const phoneHash = phone ? hashPhoneNumber(phone) : "unregistered_phone_hash";

  // Initialize traveler profile
  const { error: profileError } = await supabase.from("profiles").upsert({
    id: userId,
    display_name: displayName,
    phone_hash: phoneHash,
  });

  if (profileError) {
    console.error("Profile creation error:", profileError);
  }

  // Record DPDP account creation consent
  await supabase.from("user_consents").insert({
    user_id: userId,
    purpose_code: "account_creation",
    notice_version: "v1.0",
  });

  // Assign base traveler role
  await supabase.from("user_roles").upsert({
    user_id: userId,
    role: "user",
  });

  return {
    success: true,
    data: { userId },
  };
}

export async function signInAction(
  input: SignInInput
): Promise<ActionResult<{ userId: string }>> {
  const validation = SignInSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: "Please enter a valid email and password.",
        fields: validation.error.flatten().fieldErrors,
      },
    };
  }

  const { email, password } = validation.data;
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: error?.message || "Invalid email or password.",
      },
    };
  }

  return {
    success: true,
    data: { userId: data.user.id },
  };
}

export async function signOutAction(): Promise<ActionResult<void>> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: error.message,
      },
    };
  }

  return {
    success: true,
    data: undefined,
  };
}

export async function resetPasswordAction(
  input: ResetPasswordInput
): Promise<ActionResult<void>> {
  const validation = ResetPasswordSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: "Please provide a valid email address.",
        fields: validation.error.flatten().fieldErrors,
      },
    };
  }

  const { email } = validation.data;
  const supabase = await createClient();

  const { error } = await supabase.auth.resetPasswordForEmail(email);

  if (error) {
    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: error.message,
      },
    };
  }

  return {
    success: true,
    data: undefined,
  };
}
