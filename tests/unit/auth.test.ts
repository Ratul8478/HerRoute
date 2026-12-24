import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { SignUpSchema, SignInSchema, ResetPasswordSchema } from "@/features/auth/schemas";
import { hashPhoneNumber } from "@/lib/security/crypto";
import {
  signUpAction,
  signInAction,
  signOutAction,
  demoTravelerSignInAction,
} from "@/features/auth/actions";

describe("HerRoute Authentication Schemas & Strict Redis Auth", () => {
  const store = new Map<string, string>();
  const originalEnv = { ...process.env };

  beforeEach(() => {
    store.clear();
    process.env.UPSTASH_REDIS_REST_URL = "http://localhost:8079";
    process.env.UPSTASH_REDIS_REST_TOKEN = "test-redis-token";

    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init?: RequestInit) => {
        const cmd = JSON.parse(String(init?.body || "[]")) as Array<string | number>;
        const op = String(cmd[0] || "").toUpperCase();

        if (op === "PING") {
          return new Response(JSON.stringify({ result: "PONG" }), { status: 200 });
        }
        if (op === "GET") {
          const val = store.get(String(cmd[1])) ?? null;
          return new Response(JSON.stringify({ result: val }), { status: 200 });
        }
        if (op === "SET") {
          const key = String(cmd[1]);
          const val = String(cmd[2]);
          const isNx = cmd.slice(3).some((arg) => String(arg).toUpperCase() === "NX");
          if (isNx && store.has(key)) {
            return new Response(JSON.stringify({ result: null }), { status: 200 });
          }
          store.set(key, val);
          return new Response(JSON.stringify({ result: "OK" }), { status: 200 });
        }
        if (op === "DEL") {
          let deleted = 0;
          for (const k of cmd.slice(1)) {
            if (store.delete(String(k))) deleted++;
          }
          return new Response(JSON.stringify({ result: deleted }), { status: 200 });
        }
        return new Response(JSON.stringify({ error: `unsupported:${op}` }), { status: 400 });
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    process.env = { ...originalEnv };
  });

  describe("1. Schema Validations", () => {
    it("validates successful registration payload with valid DPDP consent", () => {
      const result = SignUpSchema.safeParse({
        displayName: "Pooja Hegde",
        email: "pooja.hegde@example.com",
        password: "SafePassword123",
        phone: "+91 9876543210",
        consentAccepted: true,
      });
      expect(result.success).toBe(true);
    });

    it("fails registration if password lacks an uppercase letter or number", () => {
      const result = SignUpSchema.safeParse({
        displayName: "Pooja Hegde",
        email: "pooja.hegde@example.com",
        password: "lowercaseonlypassword",
        consentAccepted: true,
      });
      expect(result.success).toBe(false);
    });

    it("strictly blocks registration if DPDP consent is false", () => {
      const result = SignUpSchema.safeParse({
        displayName: "Pooja Hegde",
        email: "pooja.hegde@example.com",
        password: "SafePassword123",
        consentAccepted: false,
      });
      expect(result.success).toBe(false);
    });

    it("hashes phone numbers deterministically with salt", () => {
      const hash1 = hashPhoneNumber("+91 9876543210");
      const hash2 = hashPhoneNumber("+91 9876543210");
      expect(hash1).toBe(hash2);
      expect(hash1).toHaveLength(64);
      expect(hash1).not.toContain("9876543210");
    });

    it("validates sign-in and reset schemas", () => {
      expect(SignInSchema.safeParse({ email: "test@domain.com", password: "pwd" }).success).toBe(true);
      expect(SignInSchema.safeParse({ email: "invalid-email", password: "pwd" }).success).toBe(false);
      expect(ResetPasswordSchema.safeParse({ email: "reset@domain.com" }).success).toBe(true);
      expect(ResetPasswordSchema.safeParse({ email: "not-an-email" }).success).toBe(false);
    });
  });

  describe("2. Strict Redis-Only Auth Actions", () => {
    it("registers a new user strictly in Redis and creates a Redis session", async () => {
      const email = `sunita_${Date.now()}@test.herroute.in`;
      const res = await signUpAction({
        displayName: "Sunita Rao",
        email,
        password: "SafePassword123!",
        phone: "+91 98765 11223",
        consentAccepted: true,
      });

      expect(res.success).toBe(true);
      if (!res.success) return;

      const rawUser = store.get(`herroute:auth:user:${email}`);
      expect(rawUser).toBeDefined();
      const parsed = JSON.parse(rawUser!);
      expect(parsed.displayName).toBe("Sunita Rao");
      expect(parsed.passwordHash).toMatch(/^pbkdf2\$100000\$/);
      expect(parsed.passwordHash).not.toContain("SafePassword123!");

      const sessionKeys = Array.from(store.keys()).filter((k) => k.startsWith("herroute:auth:sess:"));
      expect(sessionKeys.length).toBe(1);
    });

    it("rejects duplicate email registration via Redis SET NX", async () => {
      const email = `dup_${Date.now()}@test.herroute.in`;
      const first = await signUpAction({
        displayName: "First User",
        email,
        password: "SafePassword123!",
        consentAccepted: true,
      });
      expect(first.success).toBe(true);

      const second = await signUpAction({
        displayName: "Second User",
        email,
        password: "SafePassword123!",
        consentAccepted: true,
      });
      expect(second.success).toBe(false);
      if (second.success) return;
      expect(second.error.code).toBe("CONFLICT");
    });

    it("authenticates registered user with correct password and rejects wrong password", async () => {
      const email = `kavita_${Date.now()}@test.herroute.in`;
      await signUpAction({
        displayName: "Kavita Verma",
        email,
        password: "SafePassword123!",
        consentAccepted: true,
      });

      const badRes = await signInAction({ email, password: "WrongPassword999!" });
      expect(badRes.success).toBe(false);
      if (!badRes.success) {
        expect(badRes.error.code).toBe("UNAUTHENTICATED");
      }

      const okRes = await signInAction({ email, password: "SafePassword123!" });
      expect(okRes.success).toBe(true);
    });

    it("fails closed with SERVICE_UNAVAILABLE when Redis is not configured", async () => {
      delete process.env.UPSTASH_REDIS_REST_URL;
      delete process.env.UPSTASH_REDIS_REST_TOKEN;

      const signUpRes = await signUpAction({
        displayName: "Offline Test",
        email: `offline_${Date.now()}@test.herroute.in`,
        password: "SafePassword123!",
        consentAccepted: true,
      });
      expect(signUpRes.success).toBe(false);
      if (!signUpRes.success) {
        expect(signUpRes.error.code).toBe("SERVICE_UNAVAILABLE");
      }

      const signInRes = await signInAction({
        email: "nobody@test.herroute.in",
        password: "SafePassword123!",
      });
      expect(signInRes.success).toBe(false);
      if (!signInRes.success) {
        expect(signInRes.error.code).toBe("SERVICE_UNAVAILABLE");
      }
    });

    it("permanently disables demo login", async () => {
      const res = await demoTravelerSignInAction();
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error.code).toBe("UNAUTHORIZED");
      }
    });

    it("executes signOutAction cleanly", async () => {
      const res = await signOutAction();
      expect(res.success).toBe(true);
    });
  });
});
