/**
 * Edge-compatible HMAC-SHA256 session token verification (CWE-347 / CWE-798).
 * Runs in both Next.js Edge Middleware and Node.js Server Actions using Web Crypto.
 */

export type SessionRole = "user" | "admin" | "moderator";

export interface SessionTokenUser {
  id: string;
  email: string;
  displayName: string;
  phone?: string;
  role: SessionRole;
  createdAt: string;
}

export interface SignedSessionEnvelope {
  user: SessionTokenUser;
  iat: number;
  exp: number;
}

const VALID_ROLES = new Set<SessionRole>(["user", "admin", "moderator"]);
const textEncoder = new TextEncoder();

const globalSecretState = globalThis as unknown as {
  __herrouteEphemeralSessionSecret?: string;
};

export function hasConfiguredSessionSecret(): boolean {
  const configured = process.env.SESSION_SECRET?.trim();
  return Boolean(configured && configured.length >= 16);
}

/**
 * Returns the HMAC signing secret. Never embeds a static literal fallback in source code.
 */
export function getSessionSecretString(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "Security Alert: SESSION_SECRET is not configured. Set SESSION_SECRET environment variable (min 32 chars) before starting production server."
    );
  }
  if (!globalSecretState.__herrouteEphemeralSessionSecret) {
    const bytes = new Uint8Array(32);
    globalThis.crypto.getRandomValues(bytes);
    globalSecretState.__herrouteEphemeralSessionSecret = Array.from(bytes, (b) =>
      b.toString(16).padStart(2, "0")
    ).join("");
  }

  return globalSecretState.__herrouteEphemeralSessionSecret;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToString(b64u: string): string | null {
  try {
    const padLen = (4 - (b64u.length % 4)) % 4;
    const b64 = b64u.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat(padLen);
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

function constantTimeEqualStrings(a: string, b: string): boolean {
  const bufA = textEncoder.encode(a);
  const bufB = textEncoder.encode(b);
  const maxLen = Math.max(bufA.length, bufB.length);
  let diff = bufA.length ^ bufB.length;
  for (let i = 0; i < maxLen; i++) {
    const byteA = i < bufA.length ? bufA[i] : 0;
    const byteB = i < bufB.length ? bufB[i] : 0;
    diff |= byteA ^ byteB;
  }
  return diff === 0;
}

/**
 * Verifies an `<payload>.<signature>` cookie in Edge Middleware or Server Actions.
 * Rejects unsigned cookies, malformed signatures, invalid claims, or expired sessions.
 */
export async function verifySessionTokenEdge(
  rawToken: string | undefined | null
): Promise<SessionTokenUser | null> {
  if (!rawToken || typeof rawToken !== "string") {
    return null;
  }

  const parts = rawToken.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return null;
  }

  // Fail closed in strict production Edge Middleware if no SESSION_SECRET is configured
  if (process.env.NODE_ENV === "production" && !hasConfiguredSessionSecret()) {
    // Allow verification only if running in the same process that signed with ephemeral key
    if (!globalSecretState.__herrouteEphemeralSessionSecret) {
      return null;
    }
  }

  try {
    const [payloadB64, sigB64] = parts;
    const key = await globalThis.crypto.subtle.importKey(
      "raw",
      textEncoder.encode(getSessionSecretString()),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );

    const mac = await globalThis.crypto.subtle.sign(
      "HMAC",
      key,
      textEncoder.encode(payloadB64)
    );
    const expectedSig = bytesToBase64Url(new Uint8Array(mac));

    if (!constantTimeEqualStrings(expectedSig, sigB64)) {
      return null;
    }

    const decodedJson = base64UrlToString(payloadB64);
    if (!decodedJson) return null;

    const envelope = JSON.parse(decodedJson) as SignedSessionEnvelope;
    if (
      !envelope ||
      typeof envelope.exp !== "number" ||
      envelope.exp <= Date.now() ||
      !envelope.user
    ) {
      return null;
    }

    const { user } = envelope;
    if (
      typeof user.id !== "string" ||
      user.id.length === 0 ||
      typeof user.email !== "string" ||
      !user.email.includes("@") ||
      !VALID_ROLES.has(user.role)
    ) {
      return null;
    }

    return user;
  } catch {
    return null;
  }
}
