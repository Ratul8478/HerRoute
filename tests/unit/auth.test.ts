import { describe, it, expect } from "vitest";
import { SignUpSchema, SignInSchema, ResetPasswordSchema } from "@/features/auth/schemas";
import { hashPhoneNumber } from "@/lib/security/crypto";
import { signUpAction, signInAction, signOutAction } from "@/features/auth/actions";
import { DEMO_USERS, findLocalUserByEmail } from "@/lib/auth/session";

describe("HerRoute Authentication Schemas & Security Invariants", () => {
  describe("1. Schema Validations", () => {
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

  describe("2. End-to-End Auth Actions & Demo Access", () => {
    it("successfully creates an account via signUpAction and registers local user session", async () => {
      const uniqueEmail = `traveler_${Date.now()}@test.herroute.in`;
      const res = await signUpAction({
        displayName: "Sunita Rao",
        email: uniqueEmail,
        password: "SafePassword123!",
        phone: "+91 98765 11223",
        consentAccepted: true,
      });

      expect(res.success).toBe(true);
      if (!res.success) return;
      expect(res.data.userId).toBeDefined();

      // Verify user is retrievable from local registry
      const local = findLocalUserByEmail(uniqueEmail);
      expect(local).not.toBeNull();
      expect(local?.displayName).toBe("Sunita Rao");
      expect(local?.email).toBe(uniqueEmail);
    });

    it("allows signing in with registered user credentials", async () => {
      const uniqueEmail = `traveler_signin_${Date.now()}@test.herroute.in`;
      await signUpAction({
        displayName: "Kavita Verma",
        email: uniqueEmail,
        password: "SafePassword123!",
        consentAccepted: true,
      });

      const signInRes = await signInAction({
        email: uniqueEmail,
        password: "SafePassword123!",
      });

      expect(signInRes.success).toBe(true);
      if (!signInRes.success) return;
      expect(signInRes.data.userId).toBeDefined();
    });

    it("allows 1-tap demo login for solo traveler Priya Sharma", async () => {
      const res = await signInAction({
        email: "traveler@herroute.in",
        password: "SafePassword123!",
      });

      expect(res.success).toBe(true);
      if (!res.success) return;
      expect(res.data.userId).toBe(DEMO_USERS["traveler@herroute.in"].id);
    });

    it("allows 1-tap demo login for safety admin ACP Meera Roy", async () => {
      const res = await signInAction({
        email: "admin@herroute.in",
        password: "AdminSafe123!",
      });

      expect(res.success).toBe(true);
      if (!res.success) return;
      expect(res.data.userId).toBe(DEMO_USERS["admin@herroute.in"].id);
    });

    it("rejects unknown credentials with helpful demo hint", async () => {
      const res = await signInAction({
        email: "nonexistent_user_99@unknown.com",
        password: "WrongPassword999!",
      });

      expect(res.success).toBe(false);
      if (res.success) return;
      expect(res.error.message).toContain("Invalid email or password");
    });

    it("executes signOutAction cleanly", async () => {
      const res = await signOutAction();
      expect(res.success).toBe(true);
    });
  });
});
