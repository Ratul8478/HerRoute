import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { sanitizeRedirectUrl } from "@/lib/security/redirect";
import {
  createTrip,
  getTrips,
  getTripById,
  updateTripStatus,
  addTripStop,
  deleteTripStop,
  __resetMockTrips,
} from "@/features/trips/actions";
import {
  createCheckIn,
  confirmCheckIn,
  cancelCheckIn,
  getCheckIns,
  __resetMockCheckIns,
} from "@/features/checkins/actions";
import {
  getTrustedContacts,
  addTrustedContact,
  deleteTrustedContact,
  __resetMockContacts,
} from "@/features/contacts/actions";
import {
  getAllReportsForModerationAction,
  updateReportStatusByModerator,
  submitSafetyReportAction,
  flagSafetyReportAction,
  upvoteSafetyReportAction,
  __resetMockReports,
} from "@/features/reports/actions";
import {
  recordAuditLogAction,
  checkUserRoleAction,
  __resetMockModeration,
} from "@/features/admin/actions";
import { signUpAction, signInAction } from "@/features/auth/actions";
import { generateSosMessageAction } from "@/features/emergency/actions";
import { getMedicalProfileByToken } from "@/features/medical/data";
import { hashPassword, verifyPassword } from "@/lib/security/crypto";
import { verifySessionTokenEdge } from "@/lib/security/session-token";
import { __resetRateLimits } from "@/lib/security/rate-limit";
import {
  decodeSession,
  __setTestSessionUser,
  __clearTestSessionUser,
  type AuthSessionUser,
} from "@/lib/auth/session";
import nextConfig from "../../next.config";

const VICTIM_USER: AuthSessionUser = {
  id: "usr-victim-safety-1",
  email: "victim@herroute.in",
  displayName: "Pooja Roy",
  role: "user",
  createdAt: "2026-01-01T00:00:00.000Z",
};

const ATTACKER_USER: AuthSessionUser = {
  id: "usr-attacker-malicious-2",
  email: "attacker@exploit.net",
  displayName: "Malicious Actor",
  role: "user",
  createdAt: "2026-02-01T00:00:00.000Z",
};

const ADMIN_USER: AuthSessionUser = {
  id: "usr-admin-officer-3",
  email: "admin@herroute.in",
  displayName: "ACP Meera Roy",
  role: "admin",
  createdAt: "2026-01-01T00:00:00.000Z",
};

describe("Strix Penetration Testing & Exploit Verification Suite", () => {
  beforeEach(async () => {
    __resetRateLimits();
    await __resetMockTrips();
    await __resetMockCheckIns();
    await __resetMockContacts();
    await __resetMockReports();
    await __resetMockModeration();
    __clearTestSessionUser();
  });

  afterEach(() => {
    __clearTestSessionUser();
  });

  describe("1. Open Redirect Vulnerability Mitigation (CWE-601)", () => {
    it("neutralizes external protocol-relative URLs (//attacker.com)", () => {
      const sanitized = sanitizeRedirectUrl("//attacker.com");
      expect(sanitized).toBe("/dashboard");
    });

    it("neutralizes absolute external URLs (https://phishing.com)", () => {
      const sanitized = sanitizeRedirectUrl("https://phishing.com/login");
      expect(sanitized).toBe("/dashboard");
    });

    it("neutralizes backslash directory traversal evasions (/\\evil.com)", () => {
      const sanitized = sanitizeRedirectUrl("/\\evil.com");
      expect(sanitized).toBe("/dashboard");
    });

    it("neutralizes JavaScript URI execution (javascript:steal())", () => {
      const sanitized = sanitizeRedirectUrl("javascript:alert(1)");
      expect(sanitized).toBe("/dashboard");
    });

    it("neutralizes header injection control characters (CRLF)", () => {
      const sanitized = sanitizeRedirectUrl("/dashboard\r\nSet-Cookie: evil=1");
      expect(sanitized).toBe("/dashboard");
    });

    it("preserves legitimate relative application routes with parameters", () => {
      expect(sanitizeRedirectUrl("/trips/new")).toBe("/trips/new");
      expect(sanitizeRedirectUrl("/destinations?search=delhi")).toBe("/destinations?search=delhi");
      expect(sanitizeRedirectUrl("/admin")).toBe("/admin");
    });
  });

  describe("2. IDOR Prevention on Safety Check-In Confirmation & Lifecycle (CWE-284 / CWE-639)", () => {
    it("blocks an attacker from confirming another traveler's check-in and suppressing alerts", async () => {
      // 1. Victim creates a trip and schedules a safety check-in
      __setTestSessionUser(VICTIM_USER);
      const tripRes = await createTrip({
        title: "Jaipur Late Night Journey",
        startDate: "2026-04-10",
        endDate: "2026-04-12",
      });
      expect(tripRes.success).toBe(true);
      if (!tripRes.success) return;

      const checkInRes = await createCheckIn({
        tripId: tripRes.data.id,
        scheduledFor: new Date(Date.now() + 3600 * 1000).toISOString(),
        gracePeriodMinutes: 15,
        note: "Checking in upon reaching hotel",
      });
      expect(checkInRes.success).toBe(true);
      if (!checkInRes.success) return;

      // 2. Attacker attempts to confirm Victim's check-in to dismiss safety escalation
      __setTestSessionUser(ATTACKER_USER);
      const exploitAttempt = await confirmCheckIn({
        checkInId: checkInRes.data.id,
        note: "Attacker maliciously marks safe",
      });

      // Must be rejected with UNAUTHORIZED
      expect(exploitAttempt.success).toBe(false);
      if (!exploitAttempt.success) {
        expect(exploitAttempt.error.code).toBe("UNAUTHORIZED");
      }

      // 3. Victim confirms their own check-in -> Allowed
      __setTestSessionUser(VICTIM_USER);
      const legitimateConfirm = await confirmCheckIn({
        checkInId: checkInRes.data.id,
        note: "I have reached safely",
      });
      expect(legitimateConfirm.success).toBe(true);
      if (legitimateConfirm.success) {
        expect(legitimateConfirm.data.status).toBe("completed");
      }
    });

    it("blocks an attacker from cancelling another traveler's check-in timer", async () => {
      // 1. Victim schedules a check-in
      __setTestSessionUser(VICTIM_USER);
      const tripRes = await createTrip({
        title: "Delhi Metro Journey",
        startDate: "2026-04-20",
        endDate: "2026-04-21",
      });
      expect(tripRes.success).toBe(true);
      if (!tripRes.success) return;

      const checkInRes = await createCheckIn({
        tripId: tripRes.data.id,
        scheduledFor: new Date(Date.now() + 1800 * 1000).toISOString(),
        gracePeriodMinutes: 10,
      });
      expect(checkInRes.success).toBe(true);
      if (!checkInRes.success) return;

      // 2. Attacker attempts to cancel the timer
      __setTestSessionUser(ATTACKER_USER);
      const cancelAttempt = await cancelCheckIn({ checkInId: checkInRes.data.id });
      expect(cancelAttempt.success).toBe(false);
      if (!cancelAttempt.success) {
        expect(cancelAttempt.error.code).toBe("UNAUTHORIZED");
      }
    });

    it("blocks an attacker from scheduling a check-in on a trip they do not own", async () => {
      // 1. Victim owns a trip
      __setTestSessionUser(VICTIM_USER);
      const tripRes = await createTrip({
        title: "Kolkata City Route",
        startDate: "2026-05-01",
        endDate: "2026-05-02",
      });
      expect(tripRes.success).toBe(true);
      if (!tripRes.success) return;

      // 2. Attacker attempts to attach a check-in to Victim's trip
      __setTestSessionUser(ATTACKER_USER);
      const attachAttempt = await createCheckIn({
        tripId: tripRes.data.id,
        scheduledFor: new Date(Date.now() + 7200 * 1000).toISOString(),
      });
      expect(attachAttempt.success).toBe(false);
      if (!attachAttempt.success) {
        expect(attachAttempt.error.code).toBe("UNAUTHORIZED");
      }
    });
  });

  describe("3. IDOR Prevention on Trips & Itinerary Stops (CWE-284 / CWE-639)", () => {
    it("blocks an attacker from adding or deleting itinerary stops on a victim's trip", async () => {
      // 1. Victim creates a trip
      __setTestSessionUser(VICTIM_USER);
      const tripRes = await createTrip({
        title: "Goa Solo Retreat",
        startDate: "2026-06-01",
        endDate: "2026-06-05",
      });
      expect(tripRes.success).toBe(true);
      if (!tripRes.success) return;

      // Victim adds a legitimate stop
      const stopRes = await addTripStop(tripRes.data.id, {
        name: "Panaji Bus Stand",
        arrivalTime: "10:00",
      });
      expect(stopRes.success).toBe(true);
      if (!stopRes.success) return;

      // 2. Attacker attempts to inject an unauthorized stop
      __setTestSessionUser(ATTACKER_USER);
      const addStopAttempt = await addTripStop(tripRes.data.id, {
        name: "Malicious Fake Waypoint",
        arrivalTime: "11:00",
      });
      expect(addStopAttempt.success).toBe(false);
      if (!addStopAttempt.success) {
        expect(addStopAttempt.error.code).toBe("UNAUTHORIZED");
      }

      // 3. Attacker attempts to delete the victim's stop
      const deleteStopAttempt = await deleteTripStop(stopRes.data.id);
      expect(deleteStopAttempt.success).toBe(false);
      if (!deleteStopAttempt.success) {
        expect(deleteStopAttempt.error.code).toBe("UNAUTHORIZED");
      }

      // 4. Victim deletes their own stop -> Success
      __setTestSessionUser(VICTIM_USER);
      const victimDelete = await deleteTripStop(stopRes.data.id);
      expect(victimDelete.success).toBe(true);
    });

    it("blocks an attacker from modifying the status of another traveler's trip", async () => {
      // 1. Victim creates a trip
      __setTestSessionUser(VICTIM_USER);
      const tripRes = await createTrip({
        title: "Himachal Mountain Expedition",
        startDate: "2026-07-01",
        endDate: "2026-07-10",
      });
      expect(tripRes.success).toBe(true);
      if (!tripRes.success) return;

      // 2. Attacker attempts to change status to cancelled
      __setTestSessionUser(ATTACKER_USER);
      const statusAttempt = await updateTripStatus(tripRes.data.id, { status: "cancelled" });
      expect(statusAttempt.success).toBe(false);
      if (!statusAttempt.success) {
        expect(statusAttempt.error.code).toBe("UNAUTHORIZED");
      }
    });

    it("blocks cross-tenant trip inspection via getTripById", async () => {
      // 1. Victim creates trip
      __setTestSessionUser(VICTIM_USER);
      const tripRes = await createTrip({
        title: "Confidential Solo Itinerary",
        startDate: "2026-08-01",
        endDate: "2026-08-03",
      });
      expect(tripRes.success).toBe(true);
      if (!tripRes.success) return;

      // 2. Attacker tries to view details
      __setTestSessionUser(ATTACKER_USER);
      const viewAttempt = await getTripById(tripRes.data.id);
      expect(viewAttempt.success).toBe(false);
      if (!viewAttempt.success) {
        expect(viewAttempt.error.code).toBe("UNAUTHORIZED");
      }
    });
  });

  describe("4. IDOR and Data Isolation in Trusted Contacts (CWE-284 / CWE-639 / CWE-200)", () => {
    it("strictly isolates emergency contacts between users", async () => {
      // 1. Victim registers emergency contact
      __setTestSessionUser(VICTIM_USER);
      const addRes = await addTrustedContact({
        name: "Victim's Father",
        relationship: "Parent",
        phone: "9876543210",
        notifyBySms: true,
        notifyByEmail: false,
      });
      expect(addRes.success).toBe(true);
      if (!addRes.success) return;

      // 2. Attacker calls getTrustedContacts -> Should see 0 contacts (isolated), NOT victim's contact
      __setTestSessionUser(ATTACKER_USER);
      const attackerContacts = await getTrustedContacts();
      expect(attackerContacts.success).toBe(true);
      if (attackerContacts.success) {
        expect(attackerContacts.data.length).toBe(0);
      }

      // 3. Attacker attempts to delete victim's contact -> Blocked with UNAUTHORIZED
      const deleteAttempt = await deleteTrustedContact(addRes.data.id);
      expect(deleteAttempt.success).toBe(false);
      if (!deleteAttempt.success) {
        expect(deleteAttempt.error.code).toBe("UNAUTHORIZED");
      }
    });

    it("rejects unauthenticated requests to view trusted contacts", async () => {
      __setTestSessionUser(null);
      const res = await getTrustedContacts();
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error.code).toBe("UNAUTHENTICATED");
      }
    });
  });

  describe("5. Role-Based Access Control on Reports Moderation (CWE-862 / CWE-269)", () => {
    it("rejects unprivileged user attempts to access full moderation queue", async () => {
      __setTestSessionUser(ATTACKER_USER);
      const res = await getAllReportsForModerationAction();
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error.code).toBe("UNAUTHORIZED");
      }
    });

    it("rejects unprivileged user attempts to modify report moderation status", async () => {
      __setTestSessionUser(ATTACKER_USER);
      const updated = await updateReportStatusByModerator(
        "10000000-0000-0000-0000-000000000001",
        "rejected",
        false
      );
      expect(updated).toBe(false);
    });

    it("allows administrators to access the moderation queue and update statuses", async () => {
      __setTestSessionUser(ADMIN_USER);
      const res = await getAllReportsForModerationAction();
      expect(res.success).toBe(true);
      if (res.success) {
        expect(res.data.length).toBeGreaterThan(0);
      }

      const updated = await updateReportStatusByModerator(
        "10000000-0000-0000-0000-000000000001",
        "approved",
        true
      );
      expect(updated).toBe(true);
    });
  });

  describe("6. Unsigned Session Forgery & Credential Security (CWE-347 / CWE-256 / CWE-307)", () => {
    it("rejects forged dotless unsigned base64url admin session cookies in both Node and Edge verifiers", async () => {
      const forgedAdminPayload = Buffer.from(
        JSON.stringify({
          user: {
            id: "usr-forged-admin",
            email: "forged@evil.com",
            displayName: "Forged Admin",
            role: "admin",
            createdAt: "2026-01-01T00:00:00.000Z",
          },
          iat: Date.now(),
          exp: Date.now() + 86400000,
        }),
        "utf-8"
      ).toString("base64url");

      expect(decodeSession(forgedAdminPayload)).toBeNull();
      expect(await verifySessionTokenEdge(forgedAdminPayload)).toBeNull();
      expect(decodeSession(`${forgedAdminPayload}.invalidsignature`)).toBeNull();
      expect(await verifySessionTokenEdge(`${forgedAdminPayload}.invalidsignature`)).toBeNull();
    });

    it("hashes local passwords with salted scrypt KDF rather than plaintext", () => {
      const hashA = hashPassword("SecretPass123!");
      const hashB = hashPassword("SecretPass123!");
      expect(hashA).not.toContain("SecretPass123!");
      expect(hashA.startsWith("scrypt$")).toBe(true);
      expect(hashA).not.toBe(hashB); // unique per-password random salt
      expect(verifyPassword("SecretPass123!", hashA)).toBe(true);
      expect(verifyPassword("WrongPass!", hashA)).toBe(false);
    });

    it("prevents account overwrite via duplicate signUpAction calls", async () => {
      const email = `unique_takeover_${Date.now()}@herroute.in`;
      const first = await signUpAction({
        displayName: "Original User",
        email,
        password: "Password123!",
        consentAccepted: true,
      });
      expect(first.success).toBe(true);

      const overwrite = await signUpAction({
        displayName: "Attacker",
        email,
        password: "NewPassword999!",
        consentAccepted: true,
      });
      expect(overwrite.success).toBe(false);
      if (!overwrite.success) {
        expect(overwrite.error.code).toBe("CONFLICT");
      }
    });

    it("enforces sign-in rate limiting against brute-force password guessing", async () => {
      const email = `bruteforce_${Date.now()}@herroute.in`;
      for (let i = 0; i < 10; i++) {
        await signInAction({ email, password: `WrongAttempt${i}!` });
      }
      const blocked = await signInAction({ email, password: "WrongAttempt11!" });
      expect(blocked.success).toBe(false);
      if (!blocked.success) {
        expect(blocked.error.code).toBe("RATE_LIMITED");
      }
    });
  });

  describe("7. Audit Forgery, Role Enumeration & Report Censorship DoS Prevention", () => {
    it("blocks unprivileged or unauthenticated callers from forging audit logs", async () => {
      __setTestSessionUser(ATTACKER_USER);
      const res = await recordAuditLogAction("fake_event", "system", "00000000-0000-0000-0000-000000000000");
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error.code).toBe("UNAUTHORIZED");
      }
    });

    it("blocks non-admin callers from enumerating another user's platform role", async () => {
      __setTestSessionUser(ATTACKER_USER);
      const res = await checkUserRoleAction(VICTIM_USER.id);
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error.code).toBe("UNAUTHORIZED");
      }
    });

    it("blocks unauthenticated safety report submissions, flags, and upvotes", async () => {
      __setTestSessionUser(null);

      const submitRes = await submitSafetyReportAction({
        category: "harassment",
        severity: 4,
        title: "Unauthenticated spoof report",
        description: "Attempting to submit fake alerts without an authenticated account.",
        latitude: 26.9124,
        longitude: 75.7873,
        consentToPublish: true,
      });
      expect(submitRes.success).toBe(false);
      if (!submitRes.success) expect(submitRes.error.code).toBe("UNAUTHENTICATED");

      const flagRes = await flagSafetyReportAction({
        reportId: "10000000-0000-0000-0000-000000000001",
        reason: "spam",
      });
      expect(flagRes.success).toBe(false);
      if (!flagRes.success) expect(flagRes.error.code).toBe("UNAUTHENTICATED");

      const upvoteRes = await upvoteSafetyReportAction("10000000-0000-0000-0000-000000000001");
      expect(upvoteRes.success).toBe(false);
      if (!upvoteRes.success) expect(upvoteRes.error.code).toBe("UNAUTHENTICATED");
    });

    it("prevents single-user multi-flag report censorship DoS and duplicate upvote manipulation", async () => {
      __setTestSessionUser(ATTACKER_USER);
      const targetId = "10000000-0000-0000-0000-000000000001";

      const firstFlag = await flagSafetyReportAction({ reportId: targetId, reason: "spam" });
      expect(firstFlag.success).toBe(true);

      const dupFlag = await flagSafetyReportAction({ reportId: targetId, reason: "misinformation" });
      expect(dupFlag.success).toBe(false);
      if (!dupFlag.success) expect(dupFlag.error.code).toBe("CONFLICT");

      const firstUp = await upvoteSafetyReportAction(targetId);
      expect(firstUp.success).toBe(true);

      const dupUp = await upvoteSafetyReportAction(targetId);
      expect(dupUp.success).toBe(false);
      if (!dupUp.success) expect(dupUp.error.code).toBe("CONFLICT");
    });
  });

  describe("8. Medical PII Token Scoping, SOS URI Sanitization & Strict CSP", () => {
    it("fails closed on invalid or unknown medical emergency share tokens", () => {
      expect(getMedicalProfileByToken("nonexistent-unknown-token-999")).toBeNull();
      expect(getMedicalProfileByToken("<script>alert(1)</script>")).toBeNull();
    });

    it("rejects SMS recipient URI parameter injection payloads", async () => {
      const res = await generateSosMessageAction({
        latitude: 26.9124,
        longitude: 75.7873,
        recipientPhones: ["9876543210?&body=phishing"],
      });
      expect(res.success).toBe(false);
      if (!res.success) expect(res.error.code).toBe("VALIDATION_FAILED");
    });

    it("declares Content-Security-Policy and Cross-Origin-Resource-Policy headers", async () => {
      const headers = (await nextConfig.headers?.()) || [];
      const globalRule = headers.find((h) => h.source === "/(.*)");
      expect(globalRule).toBeDefined();
      const map = Object.fromEntries((globalRule?.headers || []).map((h) => [h.key, h.value]));
      expect(map["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
      expect(map["Content-Security-Policy"]).toContain("object-src 'none'");
      expect(map["Cross-Origin-Resource-Policy"]).toBe("same-origin");
    });
  });
});
