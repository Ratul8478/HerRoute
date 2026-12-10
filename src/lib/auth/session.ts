import fs from "node:fs";
import path from "node:path";
import { cookies, headers } from "next/headers";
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
  // Fail-closed: demo auth is disabled by default in production.
  // Only enable if ENABLE_DEMO_AUTH is explicitly set to "true".
  if (process.env.NODE_ENV === "production") {
    return process.env.ENABLE_DEMO_AUTH === "true";
  }
  return true;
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

export const DEMO_USER_PASSWORD = process.env.DEMO_USER_PASSWORD || "SafePassword123!";
export const DEMO_ADMIN_PASSWORD = process.env.DEMO_ADMIN_PASSWORD || "AdminSafe123!";

type LocalUserRecord = { user: AuthSessionUser; passwordHash?: string };

const LOCAL_USERS_STORE_PATH = path.join(
  process.cwd(),
  ".herroute-data",
  "local-users.json"
);

const globalUserStore = globalThis as unknown as {
  __herrouteLocalUserRegistry?: Record<string, LocalUserRecord>;
  __herrouteLocalUsersHydrated?: boolean;
};

function buildInitialDemoRegistry(): Record<string, LocalUserRecord> {
  if (!isDemoAuthEnabled()) return {};
  return Object.fromEntries(
    Object.entries(DEMO_USERS).map(([email, user]) => [
      email.toLowerCase(),
      {
        user,
        passwordHash: hashPassword(
          user.role === "admin" ? DEMO_ADMIN_PASSWORD : DEMO_USER_PASSWORD
        ),
      },
    ])
  );
}

function getLocalUserRegistry(): Record<string, LocalUserRecord> {
  if (!globalUserStore.__herrouteLocalUserRegistry) {
    globalUserStore.__herrouteLocalUserRegistry = buildInitialDemoRegistry();
  }

  if (
    !globalUserStore.__herrouteLocalUsersHydrated &&
    process.env.NODE_ENV !== "test"
  ) {
    globalUserStore.__herrouteLocalUsersHydrated = true;
    try {
      if (fs.existsSync(LOCAL_USERS_STORE_PATH)) {
        const raw = fs.readFileSync(LOCAL_USERS_STORE_PATH, "utf-8");
        const parsed = JSON.parse(raw) as Record<string, LocalUserRecord>;
        if (parsed && typeof parsed === "object") {
          for (const [email, record] of Object.entries(parsed)) {
            const normalized = email.toLowerCase().trim();
            if (
              record?.user?.id &&
              record?.user?.email &&
              !(normalized in DEMO_USERS)
            ) {
              globalUserStore.__herrouteLocalUserRegistry[normalized] = {
                user: { ...record.user, role: "user" },
                passwordHash: record.passwordHash,
              };
            }
          }
        }
      }
    } catch {
      // Non-blocking if local store file cannot be read
    }
  }

  return globalUserStore.__herrouteLocalUserRegistry;
}

function persistLocalUserRegistry(registry: Record<string, LocalUserRecord>): void {
  if (process.env.NODE_ENV === "test") return;
  try {
    const dir = path.dirname(LOCAL_USERS_STORE_PATH);
    fs.mkdirSync(dir, { recursive: true });
    const persistable = Object.fromEntries(
      Object.entries(registry).filter(([email]) => !(email in DEMO_USERS))
    );
    fs.writeFileSync(
      LOCAL_USERS_STORE_PATH,
      JSON.stringify(persistable, null, 2),
      { encoding: "utf-8", mode: 0o600 }
    );
  } catch {
    // Non-blocking in read-only serverless environments
  }
}

export function registerLocalUser(user: AuthSessionUser, password?: string): void {
  const registry = getLocalUserRegistry();
  const normalized = user.email.toLowerCase().trim();
  registry[normalized] = {
    user: { ...user, email: normalized, role: "user" }, // Local self-registration never grants elevated privileges
    passwordHash: password ? hashPassword(password) : undefined,
  };
  persistLocalUserRegistry(registry);
}

export function findLocalUserByEmail(email: string): AuthSessionUser | null {
  const normalized = email.toLowerCase().trim();
  if (normalized in DEMO_USERS && !isDemoAuthEnabled()) {
    return null;
  }
  const entry = getLocalUserRegistry()[normalized];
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
  const entry = getLocalUserRegistry()[normalized];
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
 * Establishes an HTTP-only HMAC-SHA256 signed application session cookie.
 */
export async function createLocalSession(user: AuthSessionUser): Promise<void> {
  try {
    const cookieStore = await cookies();
    const token = encodeSession(user);
    const secure = await shouldUseSecureCookie();

    cookieStore.set(SESSION_COOKIE_NAME, token, {
      path: "/",
      httpOnly: true,
      secure,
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
    cookieStore.set(SESSION_COOKIE_NAME, "", {
      path: "/",
      httpOnly: true,
      maxAge: 0,
    });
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
