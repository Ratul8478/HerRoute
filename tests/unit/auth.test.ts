import { describe, it, expect } from "vitest";
import { SignUpSchema, SignInSchema, ResetPasswordSchema } from "@/features/auth/schemas";
import { hashPhoneNumber } from "@/lib/security/crypto";

describe("HerRoute Authentication Schemas & Security Invariants", () => {
  it("validates successful registration payload with valid DPDP consent", () => {
    const validPayload = {
      displayName: "Pooja Hegde",
      email: "pooja.hegde@example.com",
      password: "SafePassword123",
      phone: "+91 9876543210",
      consentAccepted: true,
    };

    const result = SignUpSchema.safeParse(validPayload);
    expect(result.success).toBe(true);
  });

  it("fails registration if password lacks an uppercase letter or number", () => {
    const invalidPassword = {
      displayName: "Pooja Hegde",
      email: "pooja.hegde@example.com",
      password: "lowercaseonlypassword",
      consentAccepted: true,
    };

    const result = SignUpSchema.safeParse(invalidPassword);
    expect(result.success).toBe(false);
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      expect(fieldErrors.password).toBeDefined();
    }
  });

  it("strictly blocks registration if DPDP consent is false or omitted", () => {
    const withoutConsent = {
      displayName: "Pooja Hegde",
      email: "pooja.hegde@example.com",
      password: "SafePassword123",
      consentAccepted: false,
    };

    const result = SignUpSchema.safeParse(withoutConsent);
    expect(result.success).toBe(false);
  });

  it("hashes phone numbers deterministically with salt", () => {
    const phone = "+91 9876543210";
    const hash1 = hashPhoneNumber(phone);
    const hash2 = hashPhoneNumber(phone);

    expect(hash1).toBe(hash2);
    expect(hash1).toHaveLength(64); // SHA-256 hex output length
    expect(hash1).not.toContain("9876543210"); // Raw number must not be exposed
  });

  it("validates sign-in schema with valid and invalid email", () => {
    expect(SignInSchema.safeParse({ email: "test@domain.com", password: "pwd" }).success).toBe(true);
    expect(SignInSchema.safeParse({ email: "invalid-email", password: "pwd" }).success).toBe(false);
  });

  it("validates reset password schema", () => {
    expect(ResetPasswordSchema.safeParse({ email: "reset@domain.com" }).success).toBe(true);
    expect(ResetPasswordSchema.safeParse({ email: "not-an-email" }).success).toBe(false);
  });
});
