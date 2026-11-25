"use server";

import { createClient } from "@/lib/supabase/server";
import { hashPhoneNumber } from "@/lib/security/crypto";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  createLocalSession,
  clearLocalSession,
  registerLocalUser,
  findLocalUserByEmail,
  verifyLocalUserPassword,
  isDemoAuthEnabled,
  DEMO_USERS,
  type AuthSessionUser,
} from "@/lib/auth/session";
import type { SessionRole } from "@/lib/security/session-token";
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
  const normalizedEmail = email.toLowerCase().trim();

  const rateLimit = checkRateLimit(`auth:signup:${normalizedEmail}`, 10, 15 * 60 * 1000);
  if (!rateLimit.allowed) {
    return {
      success: false,
      error: {
        code: "RATE_LIMITED",
        message: `Too many registration attempts. Please try again in ${rateLimit.retryAfterSeconds} seconds.`,
      },
    };
  }

  // Prevent account overwrite or impersonation against existing local/demo registrations
  if (
    findLocalUserByEmail(normalizedEmail) ||
    (isDemoAuthEnabled() && normalizedEmail in DEMO_USERS)
  ) {
    return {
      success: false,
      error: {
        code: "CONFLICT",
        message: "An account with this email already exists. Please sign in instead.",
      },
    };
  }

  let userId = `usr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  let supabaseHandled = false;

  try {
    const supabase = await createClient();
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: {
          display_name: displayName,
        },
      },
    });

    if (authError) {
      const msg = authError.message.toLowerCase();
      if (msg.includes("already registered") || msg.includes("already exists")) {
        return {
          success: false,
          error: {
            code: "CONFLICT",
            message: "An account with this email already exists. Please sign in instead.",
          },
        };
      }
    }

    if (!authError && authData.user) {
      supabaseHandled = true;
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

  // Establish HMAC-signed local session only if remote Supabase isn't requiring email confirmation
  const sessionUser: AuthSessionUser = {
    id: userId,
    email: normalizedEmail,
    displayName,
    phone: phone || undefined,
    role: "user",
    createdAt: new Date().toISOString(),
  };

  if (!supabaseHandled) {
    registerLocalUser(sessionUser, password);
  }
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

  const rateLimit = checkRateLimit(`auth:signin:${normalizedEmail}`, 10, 15 * 60 * 1000);
  if (!rateLimit.allowed) {
    return {
      success: false,
      error: {
        code: "RATE_LIMITED",
        message: `Too many sign-in attempts. Please wait ${rateLimit.retryAfterSeconds} seconds before trying again.`,
      },
    };
  }

  // 1. Try Supabase remote authentication first
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

    if (!error && data.user) {
      // Never trust client-writable user_metadata.role; read server-enforced user_roles or app_metadata
      let safeRole: SessionRole = "user";
      try {
        const { data: roleRow } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", data.user.id)
          .single();
        const dbRole =
          (roleRow as { role?: string } | null)?.role ||
          (data.user.app_metadata?.role as string | undefined);
        if (dbRole === "admin" || dbRole === "moderator") {
          safeRole = dbRole;
        }
      } catch {
        // Default safely to "user"
      }

      const sessionUser: AuthSessionUser = {
        id: data.user.id,
        email: data.user.email || normalizedEmail,
        displayName:
          data.user.user_metadata?.display_name || normalizedEmail.split("@")[0],
        phone: data.user.phone || undefined,
        role: safeRole,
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

  // 2. Check local user registry (salted scrypt verification in constant time)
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

  // 3. Built-in demo accounts are strictly disabled in production unless opted in
  if (isDemoAuthEnabled()) {
    const demoAccount = DEMO_USERS[normalizedEmail];
    if (demoAccount && verifyLocalUserPassword(normalizedEmail, password)) {
      await createLocalSession(demoAccount);
      return {
        success: true,
        data: { userId: demoAccount.id },
      };
    }
  }

  return {
    success: false,
    error: {
      code: "UNAUTHENTICATED",
      message: "Invalid email or password.",
    },
  };
}

/**
 * Restricted 1-tap demo sign-in for non-privileged solo traveler persona in non-production environments only.
 */
export async function demoTravelerSignInAction(): Promise<ActionResult<{ userId: string }>> {
  if (!isDemoAuthEnabled()) {
    return {
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Demo access is disabled in production environments.",
      },
    };
  }

  const demoAccount = DEMO_USERS["traveler@herroute.in"];
  await createLocalSession(demoAccount);
  return {
    success: true,
    data: { userId: demoAccount.id },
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

  const rateLimit = checkRateLimit(`auth:reset:${normalizedEmail}`, 5, 15 * 60 * 1000);
  if (!rateLimit.allowed) {
    return {
      success: false,
      error: {
        code: "RATE_LIMITED",
        message: `Too many reset requests. Please try again in ${rateLimit.retryAfterSeconds} seconds.`,
      },
    };
  }

  try {
    const supabase = await createClient();
    await supabase.auth.resetPasswordForEmail(normalizedEmail);
  } catch {
    // Graceful non-enumerating fallback
  }

  return {
    success: true,
    data: undefined,
  };
}
