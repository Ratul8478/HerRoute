import crypto from "node:crypto";

export function hashPhoneNumber(phone: string): string {
  // Normalize by stripping non-numeric characters
  const digitsOnly = phone.replace(/\D/g, "");
  // Prepend standard salt for pseudonymization
  const salt = process.env.PHONE_HASH_SALT || "herroute_default_salt_2026";
  return crypto.createHash("sha256").update(`${digitsOnly}:${salt}`).digest("hex");
}
