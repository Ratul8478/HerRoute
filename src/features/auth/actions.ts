"use server";

import { createClient } from "@/lib/supabase/server";
import { hashPhoneNumber } from "@/lib/security/crypto";
import {
  createLocalSession,
  clearLocalSession,
  registerLocalUser,
  findLocalUserByEmail,
  verifyLocalUserPassword,
  DEMO_USERS,
  type AuthSessionUser,
} from "@/lib/auth/session";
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
  let userId = `usr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  try {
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

    if (!authError && authData.user) {
      userId = authData.user.id;

      try {
        const phoneHash = phone ? hashPhoneNumber(phone) : "unregistered_phone_hash";
        await supabase.from("profiles").upsert({
          id: userId,
          display_name: displayName,
          phone_hash: phoneHash,
        });

        await supabase.from("user_consents").insert({
          user_id: userId,
          purpose_code: "account_creation",
          notice_version: "v1.0",
        });

        await supabase.from("user_roles").upsert({
          user_id: userId,
          role: "user",
        });
      } catch {
        // Non-blocking if remote Supabase schema tables are not yet migrated
      }
    }
  } catch (err) {
    console.warn("Supabase auth signUp fallback:", err);
  }

  // Always establish an authenticated session so the user is immediately logged in
  const sessionUser: AuthSessionUser = {
    id: userId,
    email,
    displayName,
    phone: phone || undefined,
    role: "user",
    createdAt: new Date().toISOString(),
  };

  registerLocalUser(sessionUser, password);
  await createLocalSession(sessionUser);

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
  const normalizedEmail = email.toLowerCase().trim();

  // 1. Try Supabase remote authentication first
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

    if (!error && data.user) {
      const sessionUser: AuthSessionUser = {
        id: data.user.id,
        email: data.user.email || normalizedEmail,
        displayName: data.user.user_metadata?.display_name || normalizedEmail.split("@")[0],
        phone: data.user.phone || undefined,
        role: (data.user.user_metadata?.role as "user" | "admin" | "moderator") || "user",
        createdAt: data.user.created_at,
      };

      await createLocalSession(sessionUser);
      return {
        success: true,
        data: { userId: data.user.id },
      };
    }
  } catch (err) {
    console.warn("Supabase signIn error fallback:", err);
  }

  // 2. Check local user registry (from recent signups)
  const localUser = findLocalUserByEmail(normalizedEmail);
  if (localUser) {
    const isPasswordValid = verifyLocalUserPassword(normalizedEmail, password);
    if (isPasswordValid) {
      await createLocalSession(localUser);
      return {
        success: true,
        data: { userId: localUser.id },
      };
    }
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Invalid email or password. Please check your credentials.",
      },
    };
  }

  // 3. Check built-in demo accounts (1-tap demo access)
  const demoAccount = DEMO_USERS[normalizedEmail];
  if (demoAccount) {
    const isDemoPasswordValid = verifyLocalUserPassword(normalizedEmail, password);
    if (isDemoPasswordValid) {
      await createLocalSession(demoAccount);
      return {
        success: true,
        data: { userId: demoAccount.id },
      };
    }
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Invalid email or password for demo account.",
      },
    };
  }

  // 4. Return clear invalid credentials message
  return {
    success: false,
    error: {
      code: "UNAUTHENTICATED",
      message: "Invalid email or password. You can also use the 1-Tap Quick Demo buttons below.",
    },
  };
}

export async function signOutAction(): Promise<ActionResult<void>> {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch {
    // Non-blocking
  }

  await clearLocalSession();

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
  const normalizedEmail = email.toLowerCase().trim();

  try {
    const supabase = await createClient();
    await supabase.auth.resetPasswordForEmail(normalizedEmail);
  } catch {
    // Graceful fallback for demo/offline
  }

  return {
    success: true,
    data: undefined,
  };
}
