/**
 * Upstash-compatible Redis HTTP REST client (Cloudflare Workers & Node.js safe).
 * Single source of truth for HerRoute Registration, Login, and Sessions.
 *
 * Env vars:
 *   UPSTASH_REDIS_REST_URL   - e.g. https://<db>.upstash.io or http://localhost:8079
 *   UPSTASH_REDIS_REST_TOKEN - bearer token
 */

import { isRedisConfigured } from "./config";

export class RedisUnavailableError extends Error {
  constructor(message = "Authentication service (Redis) is not configured or unavailable.") {
    super(message);
    this.name = "RedisUnavailableError";
  }
}

interface UpstashResponse<T> {
  result?: T;
  error?: string;
}

function getRedisEndpoint(): { url: string; token: string } {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim().replace(/\/+$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) {
    throw new RedisUnavailableError(
      "UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN must be configured for Redis authentication."
    );
  }
  return { url, token };
}

export async function redisCommand<T = unknown>(
  command: Array<string | number>
): Promise<T> {
  const { url, token } = getRedisEndpoint();
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
      cache: "no-store",
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    throw new RedisUnavailableError(`Redis connection failed: ${detail}`);
  }

  if (!res.ok) {
    throw new RedisUnavailableError(`Redis HTTP error: ${res.status}`);
  }

  const data = (await res.json()) as UpstashResponse<T>;
  if (data.error) {
    throw new RedisUnavailableError(`Redis command error: ${data.error}`);
  }
  return data.result as T;
}

export async function redisGet(key: string): Promise<string | null> {
  const result = await redisCommand<string | null>(["GET", key]);
  return result ?? null;
}

export async function redisSet(
  key: string,
  value: string,
  options?: { exSeconds?: number; nx?: boolean }
): Promise<"OK" | null> {
  const cmd: Array<string | number> = ["SET", key, value];
  if (options?.exSeconds && options.exSeconds > 0) {
    cmd.push("EX", Math.floor(options.exSeconds));
  }
  if (options?.nx) {
    cmd.push("NX");
  }
  return redisCommand<"OK" | null>(cmd);
}

export async function redisDel(...keys: string[]): Promise<number> {
  if (keys.length === 0) return 0;
  return redisCommand<number>(["DEL", ...keys]);
}

export async function pingRedis(): Promise<{ ok: boolean; configured: boolean; error?: string }> {
  if (!isRedisConfigured()) {
    return { ok: false, configured: false, error: "not_configured" };
  }
  try {
    const pong = await redisCommand<string>(["PING"]);
    return { ok: pong === "PONG", configured: true };
  } catch (err) {
    return {
      ok: false,
      configured: true,
      error: err instanceof Error ? err.message : "unreachable",
    };
  }
}

// ---------------------------------------------------------------------------
// Strict Redis-only auth data model
// ---------------------------------------------------------------------------

export interface RedisUserRecord {
  id: string;
  email: string;
  displayName: string;
  phone?: string;
  role: "user" | "moderator" | "admin";
  passwordHash: string;
  createdAt: string;
}

export interface RedisSessionRecord {
  sessionId: string;
  userId: string;
  email: string;
  displayName: string;
  phone?: string;
  role: "user" | "moderator" | "admin";
  createdAt: string;
  userCreatedAt: string;
  expiresAt: string;
}

const KEY_PREFIX = "herroute:auth";
const EMAIL_KEY = (email: string) => `${KEY_PREFIX}:user:${email.toLowerCase().trim()}`;
const USER_ID_KEY = (id: string) => `${KEY_PREFIX}:uid:${id}`;
const SESSION_KEY = (sid: string) => `${KEY_PREFIX}:sess:${sid}`;
const RESET_KEY = (token: string) => `${KEY_PREFIX}:reset:${token}`;

export async function getRedisUserByEmail(email: string): Promise<RedisUserRecord | null> {
  const raw = await redisGet(EMAIL_KEY(email));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as RedisUserRecord;
  } catch {
    return null;
  }
}

export async function getRedisUserById(id: string): Promise<RedisUserRecord | null> {
  const email = await redisGet(USER_ID_KEY(id));
  if (!email) return null;
  return getRedisUserByEmail(email);
}

/**
 * Atomically reserves an email key using SET NX so concurrent signups cannot overwrite.
 */
export async function createRedisUser(record: RedisUserRecord): Promise<boolean> {
  const normalizedEmail = record.email.toLowerCase().trim();
  const payload = JSON.stringify({ ...record, email: normalizedEmail });
  const created = await redisSet(EMAIL_KEY(normalizedEmail), payload, { nx: true });
  if (created !== "OK") {
    return false;
  }
  await redisSet(USER_ID_KEY(record.id), normalizedEmail);
  return true;
}

export async function createRedisSession(
  user: Omit<RedisUserRecord, "passwordHash">,
  ttlSeconds: number
): Promise<RedisSessionRecord> {
  const bytes = new Uint8Array(32);
  globalThis.crypto.getRandomValues(bytes);
  const sessionId = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  const now = Date.now();
  const session: RedisSessionRecord = {
    sessionId,
    userId: user.id,
    email: user.email,
    displayName: user.displayName,
    phone: user.phone,
    role: user.role,
    createdAt: new Date(now).toISOString(),
    userCreatedAt: user.createdAt,
    expiresAt: new Date(now + ttlSeconds * 1000).toISOString(),
  };
  await redisSet(SESSION_KEY(sessionId), JSON.stringify(session), {
    exSeconds: ttlSeconds,
  });
  return session;
}

export async function getRedisSession(sessionId: string): Promise<RedisSessionRecord | null> {
  if (!sessionId) return null;
  const raw = await redisGet(SESSION_KEY(sessionId));
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as RedisSessionRecord;
    if (!parsed?.expiresAt || Date.parse(parsed.expiresAt) <= Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function deleteRedisSession(sessionId: string): Promise<void> {
  if (!sessionId) return;
  await redisDel(SESSION_KEY(sessionId));
}

export async function createPasswordResetToken(
  email: string,
  ttlSeconds = 900
): Promise<string> {
  const bytes = new Uint8Array(24);
  globalThis.crypto.getRandomValues(bytes);
  const token = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  await redisSet(RESET_KEY(token), email.toLowerCase().trim(), {
    exSeconds: ttlSeconds,
  });
  return token;
}

// ---------------------------------------------------------------------------
// Web Crypto PBKDF2-SHA256 password hashing (Workers + Node.js compatible)
// ---------------------------------------------------------------------------

const textEncoder = new TextEncoder();
const PBKDF2_ITERATIONS = 100_000;

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function fromHex(hex: string): Uint8Array | null {
  if (!hex || hex.length % 2 !== 0) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    const byte = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    if (Number.isNaN(byte)) return null;
    out[i] = byte;
  }
  return out;
}

function constantTimeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export async function hashPasswordWebCrypto(password: string): Promise<string> {
  const salt = new Uint8Array(16);
  globalThis.crypto.getRandomValues(salt);
  const keyMaterial = await globalThis.crypto.subtle.importKey(
    "raw",
    textEncoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const derived = await globalThis.crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: salt.buffer as ArrayBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    256
  );
  return `pbkdf2$${PBKDF2_ITERATIONS}$${toHex(salt)}$${toHex(new Uint8Array(derived))}`;
}

export async function verifyPasswordWebCrypto(
  passwordAttempt: string,
  storedHash: string
): Promise<boolean> {
  if (!passwordAttempt || !storedHash) return false;
  const parts = storedHash.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2") return false;
  const iterations = Number.parseInt(parts[1], 10);
  const salt = fromHex(parts[2]);
  const expected = fromHex(parts[3]);
  if (!Number.isFinite(iterations) || iterations <= 0 || !salt || !expected) {
    return false;
  }
  const keyMaterial = await globalThis.crypto.subtle.importKey(
    "raw",
    textEncoder.encode(passwordAttempt),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const derived = new Uint8Array(
    await globalThis.crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: salt.buffer as ArrayBuffer,
        iterations,
        hash: "SHA-256",
      },
      keyMaterial,
      expected.length * 8
    )
  );
  return constantTimeEqualBytes(derived, expected);
}
