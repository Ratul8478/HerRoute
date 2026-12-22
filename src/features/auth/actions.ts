"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { hashPhoneNumber } from "@/lib/security/crypto";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { normalizeIndianPhoneNumber } from "@/features/contacts/schemas";

function safeRevalidateLayout(): void {
  try {
    revalidatePath("/", "layout");
  } catch {
    // Non-blocking outside Next.js HTTP request context (e.g. Vitest)
  }
}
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
  const normalizedPhone = phone ? normalizeIndianPhoneNumber(phone) ?? undefined : undefined;

  const rateLimit = checkRateLimit(`auth:signup:${normalizedEmail}`, 10, 15 * 60 * 1000);
  const burstLimit = checkRateLimit("auth:signup:burst", 30, 15 * 60 * 1000);
  if (!rateLimit.allowed || !burstLimit.allowed) {
    const waitSeconds = Math.max(rateLimit.retryAfterSeconds, burstLimit.retryAfterSeconds);
    return {
      success: false,
      error: {
        code: "RATE_LIMITED",
        message: `Too many registration attempts. Please try again in ${waitSeconds} seconds.`,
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
  let supabaseHasActiveSession = false;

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
      if (msg.includes("password") || msg.includes("weak")) {
        return {
          success: false,
          error: {
            code: "VALIDATION_FAILED",
            message: authError.message,
            fields: { password: [authError.message] },
          },
        };
      }
    }

    if (!authError && authData.user) {
      supabaseHasActiveSession = Boolean(authData.session);
      userId = authData.user.id;

      try {
        const phoneHash = normalizedPhone
          ? hashPhoneNumber(normalizedPhone)
          : "unregistered_phone_hash";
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
    // Expected in offline/demo mode (no request scope, Supabase unconfigured):
    // fall back silently instead of dumping a full stack trace into logs.
    const msg = err instanceof Error ? err.message : "";
    if (!msg.includes("outside a request scope") && !msg.includes("Missing NEXT_PUBLIC_SUPABASE")) {
      console.warn("Supabase auth signUp fallback:", msg || err);
    }
  }

  const sessionUser: AuthSessionUser = {
    id: userId,
    email: normalizedEmail,
    displayName,
    phone: normalizedPhone,
    role: "user",
    createdAt: new Date().toISOString(),
  };

  // Persist salted scrypt credentials locally whenever Supabase did not establish a live session
  // (e.g. offline/fallback mode or email-confirmation-pending projects), so sign-in never locks out.
  if (!supabaseHasActiveSession) {
    registerLocalUser(sessionUser, password);
  }
  await createLocalSession(sessionUser);
  safeRevalidateLayout();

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
      safeRevalidateLayout();
      return {
        success: true,
        data: { userId: data.user.id },
      };
    }
  } catch (err) {
    // Expected in offline/demo mode (no request scope, Supabase unconfigured):
    // fall back silently instead of dumping a full stack trace into logs.
    const msg = err instanceof Error ? err.message : "";
    if (!msg.includes("outside a request scope") && !msg.includes("Missing NEXT_PUBLIC_SUPABASE")) {
      console.warn("Supabase signIn error fallback:", msg || err);
    }
  }

  // 2. Check local user registry (salted scrypt verification in constant time)
  const localUser = findLocalUserByEmail(normalizedEmail);
  if (localUser) {
    const isPasswordValid = verifyLocalUserPassword(normalizedEmail, password);
    if (isPasswordValid) {
      await createLocalSession(localUser);
      safeRevalidateLayout();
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
  safeRevalidateLayout();

  return {
    success: true,
    data: undefined,
  };
}

export async function getCurrentUserAction(): Promise<ActionResult<{ id: string; displayName: string; email?: string; phone?: string }>> {
  const { createClient } = await import("@/lib/supabase/server");
  const { getAuthenticatedAuthContext } = await import("@/lib/auth/session");
  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in.",
      },
    };
  }
  return {
    success: true,
    data: {
      id: ctx.user.id,
      displayName: ctx.user.displayName,
      email: ctx.user.email,
      phone: ctx.user.phone,
    },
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
