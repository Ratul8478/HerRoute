import crypto from "node:crypto";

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
    // Constant time dummy comparison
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

export function hashPhoneNumber(phone: string): string {
  // Normalize by stripping non-numeric characters
  const digitsOnly = phone.replace(/\D/g, "");
  // Prepend standard salt for pseudonymization
  const salt = process.env.PHONE_HASH_SALT || "herroute_default_salt_2026";
  return crypto.createHash("sha256").update(`${digitsOnly}:${salt}`).digest("hex");
}
