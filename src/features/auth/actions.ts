"use server";

import { revalidatePath } from "next/cache";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { normalizeIndianPhoneNumber } from "@/features/contacts/schemas";
import {
  createRedisAuthSession,
  clearRedisAuthSession,
  registerRedisUser,
  verifyRedisUserPassword,
  findRedisUserByEmail,
  getAuthenticatedAuthContext,
  RedisUnavailableError,
  type AuthSessionUser,
} from "@/lib/auth/session";
import { createPasswordResetToken } from "@/lib/db/redis";
import {
  SignUpSchema,
  SignInSchema,
  ResetPasswordSchema,
  type SignUpInput,
  type SignInInput,
  type ResetPasswordInput,
} from "./schemas";
import type { ActionResult } from "@/types/actions";

function safeRevalidateLayout(): void {
  try {
    revalidatePath("/", "layout");
  } catch {
    // Non-blocking outside Next.js HTTP request context (e.g. Vitest)
  }
}

function makeUserId(): string {
  const bytes = new Uint8Array(8);
  globalThis.crypto.getRandomValues(bytes);
  const suffix = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `usr-${Date.now()}-${suffix}`;
}

/**
 * Registration — strictly handled by Redis (fail-closed if Redis is unavailable).
 */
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

  const sessionUser: AuthSessionUser = {
    id: makeUserId(),
    email: normalizedEmail,
    displayName,
    phone: normalizedPhone,
    role: "user",
    createdAt: new Date().toISOString(),
  };

  try {
    const created = await registerRedisUser(sessionUser, password);
    if (!created) {
      return {
        success: false,
        error: {
          code: "CONFLICT",
          message: "An account with this email already exists. Please sign in instead.",
        },
      };
    }

    await createRedisAuthSession(sessionUser);
    safeRevalidateLayout();

    return {
      success: true,
      data: { userId: sessionUser.id },
    };
  } catch (err) {
    if (err instanceof RedisUnavailableError) {
      return {
        success: false,
        error: {
          code: "SERVICE_UNAVAILABLE",
          message: "Authentication service (Redis) is not configured or unavailable.",
        },
      };
    }
    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Registration failed. Please try again.",
      },
    };
  }
}

/**
 * Login — strictly handled by Redis (fail-closed if Redis is unavailable).
 */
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

  try {
    const user = await verifyRedisUserPassword(normalizedEmail, password);
    if (!user) {
      return {
        success: false,
        error: {
          code: "UNAUTHENTICATED",
          message: "Invalid email or password.",
        },
      };
    }

    await createRedisAuthSession(user);
    safeRevalidateLayout();

    return {
      success: true,
      data: { userId: user.id },
    };
  } catch (err) {
    if (err instanceof RedisUnavailableError) {
      return {
        success: false,
        error: {
          code: "SERVICE_UNAVAILABLE",
          message: "Authentication service (Redis) is not configured or unavailable.",
        },
      };
    }
    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Sign-in failed. Please try again.",
      },
    };
  }
}

/**
 * Demo login is permanently disabled because authentication is strictly Redis-only.
 */
export async function demoTravelerSignInAction(): Promise<ActionResult<{ userId: string }>> {
  return {
    success: false,
    error: {
      code: "UNAUTHORIZED",
      message: "Demo access is disabled. Please register or sign in with Redis-backed authentication.",
    },
  };
}

export async function signOutAction(): Promise<ActionResult<void>> {
  await clearRedisAuthSession();
  safeRevalidateLayout();

  return {
    success: true,
    data: undefined,
  };
}

export async function getCurrentUserAction(): Promise<
  ActionResult<{ id: string; displayName: string; email?: string; phone?: string }>
> {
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

/**
 * Password reset request — stores a short-lived reset token in Redis only.
 * Non-enumerating: always returns success when Redis is healthy.
 */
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
    const existing = await findRedisUserByEmail(normalizedEmail);
    if (existing) {
      await createPasswordResetToken(normalizedEmail, 900);
    }
    return {
      success: true,
      data: undefined,
    };
  } catch (err) {
    if (err instanceof RedisUnavailableError) {
      return {
        success: false,
        error: {
          code: "SERVICE_UNAVAILABLE",
          message: "Authentication service (Redis) is not configured or unavailable.",
        },
      };
    }
    return {
      success: true,
      data: undefined,
    };
  }
}
