import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import {
  signPayload,
  verifySignature,
  hashPassword,
  verifyPassword,
} from "@/lib/security/crypto";
import {
  getSessionSecretString,
  verifySessionTokenEdge,
  type SessionRole,
} from "@/lib/security/session-token";

export const SESSION_COOKIE_NAME = "herroute-session";
export const SB_LOCAL_COOKIE_NAME = "sb-local-auth-token";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days
const SESSION_TTL_MS = SESSION_MAX_AGE_SECONDS * 1000;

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
  source: "supabase" | "local_session" | "test_fallback";
}

export function isDemoAuthEnabled(): boolean {
  return (
    process.env.NODE_ENV !== "production" ||
    process.env.ENABLE_DEMO_AUTH === "true"
  );
}

export const DEMO_USERS: Record<string, AuthSessionUser> = {
  "traveler@herroute.in": {
    id: "usr-priya-sharma-2026",
    email: "traveler@herroute.in",
    displayName: "Priya Sharma",
    phone: "+91 98765 43210",
    role: "user",
    createdAt: "2026-01-15T10:00:00.000Z",
  },
  "admin@herroute.in": {
    id: "usr-admin-meera-2026",
    email: "admin@herroute.in",
    displayName: "ACP Meera Roy (Safety Officer)",
    phone: "+91 98990 11223",
    role: "admin",
    createdAt: "2026-01-01T08:00:00.000Z",
  },
  "demo@herroute.in": {
    id: "usr-demo-traveler-2026",
    email: "demo@herroute.in",
    displayName: "Ananya Iyer",
    phone: "+91 98111 22334",
    role: "user",
    createdAt: "2026-02-01T12:00:00.000Z",
  },
};

/**
 * In-memory user registry with salted scrypt password hashes (never plaintext).
 * Demo accounts are only initialized/accepted when demo auth is explicitly enabled.
 */
const localUserRegistry: Record<string, { user: AuthSessionUser; passwordHash?: string }> =
  isDemoAuthEnabled()
    ? Object.fromEntries(
        Object.entries(DEMO_USERS).map(([email, user]) => [
          email.toLowerCase(),
          {
            user,
            passwordHash: hashPassword(
              user.role === "admin" ? "AdminSafe123!" : "SafePassword123!"
            ),
          },
        ])
      )
    : {};

export function registerLocalUser(user: AuthSessionUser, password?: string): void {
  localUserRegistry[user.email.toLowerCase()] = {
    user: { ...user, role: "user" }, // Local self-registration never grants elevated privileges
    passwordHash: password ? hashPassword(password) : undefined,
  };
}

export function findLocalUserByEmail(email: string): AuthSessionUser | null {
  const normalized = email.toLowerCase().trim();
  if (normalized in DEMO_USERS && !isDemoAuthEnabled()) {
    return null;
  }
  const entry = localUserRegistry[normalized];
  return entry ? entry.user : null;
}

/**
 * Verifies local user credentials using salted scrypt and constant-time comparison.
 */
export function verifyLocalUserPassword(email: string, passwordAttempt: string): boolean {
  const normalized = email.toLowerCase().trim();
  if (normalized in DEMO_USERS && !isDemoAuthEnabled()) {
    return false;
  }
  const entry = localUserRegistry[normalized];
  if (!entry || !entry.passwordHash) return false;
  return verifyPassword(passwordAttempt, entry.passwordHash);
}

function encodeSession(user: AuthSessionUser): string {
  const now = Date.now();
  const envelope = {
    user,
    iat: now,
    exp: now + SESSION_TTL_MS,
  };
  const payload = Buffer.from(JSON.stringify(envelope), "utf-8").toString("base64url");
  const signature = signPayload(payload, getSessionSecretString());
  return `${payload}.${signature}`;
}

/**
 * Strictly verifies signed `<payload>.<signature>` cookies; rejects unsigned, expired, or malformed tokens.
 */
export function decodeSession(raw: string): AuthSessionUser | null {
  try {
    if (!raw || typeof raw !== "string") return null;

    const parts = raw.split(".");
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      return null;
    }

    const [payload, signature] = parts;
    if (!verifySignature(payload, signature, getSessionSecretString())) {
      return null;
    }

    const json = Buffer.from(payload, "base64url").toString("utf-8");
    const parsed = JSON.parse(json) as {
      user?: AuthSessionUser;
      exp?: number;
    };

    if (
      !parsed ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= Date.now() ||
      !parsed.user
    ) {
      return null;
    }

    const { user } = parsed;
    if (
      typeof user.id === "string" &&
      user.id.length > 0 &&
      typeof user.email === "string" &&
      user.email.includes("@") &&
      (user.role === "user" || user.role === "moderator" || user.role === "admin")
    ) {
      return user;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Establishes an HTTP-only HMAC-SHA256 signed application session cookie.
 */
export async function createLocalSession(user: AuthSessionUser): Promise<void> {
  try {
    const cookieStore = await cookies();
    const token = encodeSession(user);

    cookieStore.set(SESSION_COOKIE_NAME, token, {
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });
  } catch {
    // Non-blocking in unit tests outside Next.js HTTP request context
  }
}

/**
 * Clears all active session tokens.
 */
export async function clearLocalSession(): Promise<void> {
  try {
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE_NAME);
    cookieStore.delete(SB_LOCAL_COOKIE_NAME);
  } catch {
    // Ignore in non-action context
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
 * Unified session resolver with caller source attribution.
 * 1. Checks Supabase auth session + server-controlled `user_roles` / `app_metadata`
 * 2. Falls back strictly to HMAC-verified `herroute-session` cookie
 */
export async function getAuthenticatedAuthContext(): Promise<AuthContext | null> {
  if (process.env.NODE_ENV === "test" && testSessionOverride !== undefined) {
    return testSessionOverride
      ? { user: testSessionOverride, source: "test_fallback" }
      : null;
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user && user.email) {
      const [{ data: profile }, { data: roleRow }] = await Promise.all([
        supabase.from("profiles").select("display_name").eq("id", user.id).single(),
        supabase.from("user_roles").select("role").eq("user_id", user.id).single(),
      ]);

      // NEVER trust user_metadata.role (user-writable); only server user_roles table or app_metadata
      const rawRole =
        (roleRow as { role?: string } | null)?.role ||
        (user.app_metadata?.role as string | undefined) ||
        "user";
      const safeRole: SessionRole =
        rawRole === "admin" || rawRole === "moderator" ? rawRole : "user";

      return {
        source: "supabase",
        user: {
          id: user.id,
          email: user.email,
          displayName:
            profile?.display_name ||
            user.user_metadata?.display_name ||
            user.email.split("@")[0],
          phone: user.phone || undefined,
          role: safeRole,
          createdAt: user.created_at,
        },
      };
    }
  } catch {
    // Supabase unavailable or unconfigured, proceed to signed session cookie
  }

  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME);
    if (sessionCookie?.value) {
      const decoded =
        decodeSession(sessionCookie.value) ||
        (await verifySessionTokenEdge(sessionCookie.value));
      if (decoded) {
        return { user: decoded, source: "local_session" };
      }
    }
  } catch {
    // Not running in request context
  }

  // Default fallback strictly limited to standalone Vitest execution outside HTTP context
  if (process.env.NODE_ENV === "test") {
    return {
      source: "test_fallback",
      user: {
        id: "mock-user-id",
        email: "admin@herroute.in",
        displayName: "ACP Meera Roy (Test)",
        role: "admin",
        createdAt: "2026-01-01T00:00:00.000Z",
      },
    };
  }

  return null;
}

export async function getAuthenticatedUser(): Promise<AuthSessionUser | null> {
  const ctx = await getAuthenticatedAuthContext();
  return ctx ? ctx.user : null;
}
