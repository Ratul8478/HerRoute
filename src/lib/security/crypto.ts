import crypto from "node:crypto";

const globalCryptoState = globalThis as unknown as {
  __herrouteEphemeralPhoneSalt?: string;
};

function getPhoneHashSalt(): string {
  const configured = process.env.PHONE_HASH_SALT?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "Security Alert: PHONE_HASH_SALT is not configured. Set PHONE_HASH_SALT environment variable before starting production server."
    );
  }
  if (!globalCryptoState.__herrouteEphemeralPhoneSalt) {
    globalCryptoState.__herrouteEphemeralPhoneSalt = crypto.randomBytes(32).toString("hex");
  }
  return globalCryptoState.__herrouteEphemeralPhoneSalt;
}

/**
 * Constant-time string comparison to prevent timing attacks against tokens and secrets.
 */
export function timingSafeEqualString(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string") {
    return false;
  }
  const bufA = Buffer.from(a, "utf-8");
  const bufB = Buffer.from(b, "utf-8");
  if (bufA.length !== bufB.length) {
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Signs a payload with HMAC-SHA256.
 */
export function signPayload(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("base64url");
}

/**
 * Verifies HMAC-SHA256 signature in constant time.
 */
export function verifySignature(payload: string, signature: string, secret: string): boolean {
  const expected = signPayload(payload, secret);
  return timingSafeEqualString(expected, signature);
}

/**
 * Hashes passwords with a unique 16-byte CSPRNG salt and scrypt (KDF).
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

/**
 * Verifies a plaintext password attempt against a stored scrypt hash in constant time.
 */
export function verifyPassword(passwordAttempt: string, storedHash: string): boolean {
  if (!passwordAttempt || !storedHash || typeof storedHash !== "string") {
    return false;
  }
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, salt, hexHash] = parts;
  if (!salt || !hexHash) {
    return false;
  }
  try {
    const derived = crypto.scryptSync(passwordAttempt, salt, 64);
    const expected = Buffer.from(hexHash, "hex");
    if (derived.length !== expected.length) {
      return false;
    }
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

/**
 * Pseudonymizes Indian phone numbers using HMAC-SHA256 with secret server salt.
 */
export function hashPhoneNumber(phone: string): string {
  const digitsOnly = phone.replace(/\D/g, "");
  return crypto
    .createHmac("sha256", getPhoneHashSalt())
    .update(digitsOnly)
    .digest("hex");
}
