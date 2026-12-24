import { cookies, headers } from "next/headers";
import {
  createRedisSession,
  deleteRedisSession,
  getRedisSession,
  getRedisUserByEmail,
  createRedisUser,
  hashPasswordWebCrypto,
  verifyPasswordWebCrypto,
  RedisUnavailableError,
  type RedisUserRecord,
} from "@/lib/db/redis";
import type { SessionRole } from "@/lib/security/session-token";

export const SESSION_COOKIE_NAME = "herroute-session";
export const SB_LOCAL_COOKIE_NAME = "sb-local-auth-token";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

export interface AuthSessionUser {
  id: string;
  email: string;
  displayName: string;
  phone?: string;
  role: SessionRole;
  createdAt: string;
}

export interface AuthContext {
  user: AuthSessionUser;
  /** Runtime returns only "redis" (or "test_fallback" in Vitest); "supabase" kept for caller type compatibility. */
  source: "redis" | "supabase" | "test_fallback";
}

/**
 * Demo/local auth fallback is permanently disabled — registration and login
 * are handled strictly by Redis.
 */
export function isDemoAuthEnabled(): boolean {
  return false;
}

export const DEMO_USERS: Record<string, AuthSessionUser> = {};

export { RedisUnavailableError };

export async function registerRedisUser(
  user: AuthSessionUser,
  password: string
): Promise<boolean> {
  const passwordHash = await hashPasswordWebCrypto(password);
  const record: RedisUserRecord = {
    id: user.id,
    email: user.email.toLowerCase().trim(),
    displayName: user.displayName,
    phone: user.phone,
    role: "user", // Self-registration never grants elevated privileges
    passwordHash,
    createdAt: user.createdAt,
  };
  return createRedisUser(record);
}

export async function findRedisUserByEmail(
  email: string
): Promise<RedisUserRecord | null> {
  return getRedisUserByEmail(email);
}

export async function verifyRedisUserPassword(
  email: string,
  passwordAttempt: string
): Promise<AuthSessionUser | null> {
  const record = await getRedisUserByEmail(email);
  if (!record || !record.passwordHash) return null;
  const ok = await verifyPasswordWebCrypto(passwordAttempt, record.passwordHash);
  if (!ok) return null;
  return {
    id: record.id,
    email: record.email,
    displayName: record.displayName,
    phone: record.phone,
    role: record.role,
    createdAt: record.createdAt,
  };
}

async function shouldUseSecureCookie(): Promise<boolean> {
  if (process.env.NODE_ENV !== "production") return false;
  try {
    const hdrs = await headers();
    const proto = hdrs.get("x-forwarded-proto")?.split(",")[0]?.trim();
    if (proto === "https") return true;
    if (proto === "http") return false;
    const origin = hdrs.get("origin") || hdrs.get("referer") || "";
    if (origin.startsWith("https://")) return true;
    if (origin.startsWith("http://")) return false;
    const host = hdrs.get("host") || "";
    if (
      host.startsWith("localhost") ||
      host.startsWith("127.0.0.1") ||
      host.startsWith("[::1]")
    ) {
      return false;
    }
  } catch {
    // Fallback outside request context
  }
  return true;
}

/**
 * Creates a server-side session record in Redis and stores only the opaque
 * session ID in an HTTP-only cookie. Fails closed if Redis is unavailable.
 */
export async function createRedisAuthSession(user: AuthSessionUser): Promise<string> {
  const session = await createRedisSession(user, SESSION_MAX_AGE_SECONDS);
  try {
    const cookieStore = await cookies();
    const secure = await shouldUseSecureCookie();
    cookieStore.set(SESSION_COOKIE_NAME, session.sessionId, {
      path: "/",
      httpOnly: true,
      secure,
      sameSite: "lax",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });
  } catch {
    // Non-blocking in unit tests outside Next.js HTTP request context
  }
  return session.sessionId;
}

/**
 * Deletes the Redis session record and clears the session cookie.
 */
export async function clearRedisAuthSession(): Promise<void> {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (sessionId) {
      try {
        await deleteRedisSession(sessionId);
      } catch {
        // Always proceed to clear the client cookie even if Redis is unreachable
      }
    }
    cookieStore.set(SESSION_COOKIE_NAME, "", {
      path: "/",
      httpOnly: true,
      maxAge: 0,
    });
    cookieStore.delete(SESSION_COOKIE_NAME);
    cookieStore.delete(SB_LOCAL_COOKIE_NAME);
  } catch {
    // Ignore outside HTTP request context
  }
}

let testSessionOverride: AuthSessionUser | null | undefined = undefined;

export function __setTestSessionUser(user: AuthSessionUser | null): void {
  testSessionOverride = user;
}

export function __clearTestSessionUser(): void {
  testSessionOverride = undefined;
}

/**
 * Strict Redis-backed session resolver.
 * 1. Test override (Vitest only)
 * 2. Reads `herroute-session` cookie and validates session directly in Redis
 * Fails closed (returns null) if cookie is missing, invalid, expired, or Redis is unavailable.
 */
export async function getAuthenticatedAuthContext(): Promise<AuthContext | null> {
  if (process.env.NODE_ENV === "test" && testSessionOverride !== undefined) {
    return testSessionOverride
      ? { user: testSessionOverride, source: "test_fallback" }
      : null;
  }

  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!sessionId) return null;

    const session = await getRedisSession(sessionId);
    if (!session) return null;

    return {
      source: "redis",
      user: {
        id: session.userId,
        email: session.email,
        displayName: session.displayName,
        phone: session.phone,
        role: session.role,
        createdAt: session.userCreatedAt,
      },
    };
  } catch {
    return null;
  }
}

export async function getAuthenticatedUser(): Promise<AuthSessionUser | null> {
  const ctx = await getAuthenticatedAuthContext();
  return ctx ? ctx.user : null;
}

/**
 * Deprecated compatibility exports so legacy callers/tests compile without
 * re-enabling local file/cookie auth. Authentication is strictly Redis-only.
 */
export function findLocalUserByEmail(_email: string): AuthSessionUser | null {
  return null;
}

export function decodeSession(_raw: string): AuthSessionUser | null {
  return null;
}

export function verifyLocalUserPassword(_email: string, _passwordAttempt: string): boolean {
  return false;
}
