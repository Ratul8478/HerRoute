import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export const SESSION_COOKIE_NAME = "herroute-session";
export const SB_LOCAL_COOKIE_NAME = "sb-local-auth-token";

export interface AuthSessionUser {
  id: string;
  email: string;
  displayName: string;
  phone?: string;
  role: "user" | "admin" | "moderator";
  createdAt: string;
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
 * In-memory fallback user registry for users registered in local/dev sessions
 */
const localUserRegistry: Record<string, { user: AuthSessionUser; passwordHash?: string }> = {
  ...Object.fromEntries(
    Object.entries(DEMO_USERS).map(([email, user]) => [
      email.toLowerCase(),
      { user, passwordHash: "SafePassword123!" },
    ])
  ),
};

export function registerLocalUser(user: AuthSessionUser, password?: string): void {
  localUserRegistry[user.email.toLowerCase()] = {
    user,
    passwordHash: password,
  };
}

export function findLocalUserByEmail(email: string): AuthSessionUser | null {
  const entry = localUserRegistry[email.toLowerCase()];
  return entry ? entry.user : null;
}

function encodeSession(user: AuthSessionUser): string {
  const json = JSON.stringify(user);
  return Buffer.from(json, "utf-8").toString("base64url");
}

function decodeSession(raw: string): AuthSessionUser | null {
  try {
    const json = Buffer.from(raw, "base64url").toString("utf-8");
    const user = JSON.parse(json) as AuthSessionUser;
    if (user && user.id && user.email) {
      return user;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Establishes both the application session cookie and the Supabase-compatible cookie
 */
export async function createLocalSession(user: AuthSessionUser): Promise<void> {
  try {
    const cookieStore = await cookies();
    const token = encodeSession(user);

    // 30 days session expiration
    const maxAge = 60 * 60 * 24 * 30;

    cookieStore.set(SESSION_COOKIE_NAME, token, {
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge,
    });

    // Also set a simulated sb-local-auth-token for any layer inspecting Supabase cookies
    cookieStore.set(SB_LOCAL_COOKIE_NAME, token, {
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge,
    });
  } catch {
    // Non-blocking in testing environments where next/headers is unavailable
  }
}

/**
 * Clears all active session tokens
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

/**
 * Unified session resolver:
 * 1. Checks Supabase auth session
 * 2. Falls back to herroute-session cookie
 */
export async function getAuthenticatedUser(): Promise<AuthSessionUser | null> {
  try {
    // 1. Try Supabase SSR client
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (user && user.email) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", user.id)
        .single();

      return {
        id: user.id,
        email: user.email,
        displayName: profile?.display_name || user.user_metadata?.display_name || user.email.split("@")[0],
        phone: user.phone || undefined,
        role: (user.user_metadata?.role as "user" | "admin" | "moderator") || "user",
        createdAt: user.created_at,
      };
    }
  } catch {
    // Supabase unavailable or unconfigured, proceed to session cookie
  }

  // 2. Try application session cookie
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME);
    if (sessionCookie?.value) {
      const decoded = decodeSession(sessionCookie.value);
      if (decoded) {
        return decoded;
      }
    }
  } catch {
    // Not running in request context
  }

  return null;
}
