import { describe, it, expect, beforeEach } from "vitest";
import {
  normalizeIndianPhoneNumber,
  createContactSchema,
} from "@/features/contacts/schemas";
import {
  getTrustedContacts,
  addTrustedContact,
  deleteTrustedContact,
  __resetMockContacts,
} from "@/features/contacts/actions";

describe("Indian Phone Number Normalization", () => {
  it("normalizes standard 10-digit Indian mobile starting with 6, 7, 8, or 9", () => {
    expect(normalizeIndianPhoneNumber("9876543210")).toBe("+919876543210");
    expect(normalizeIndianPhoneNumber("8123456789")).toBe("+918123456789");
    expect(normalizeIndianPhoneNumber("7000112233")).toBe("+917000112233");
    expect(normalizeIndianPhoneNumber("6399887766")).toBe("+916399887766");
  });

  it("normalizes 11-digit numbers with leading 0", () => {
    expect(normalizeIndianPhoneNumber("09876543210")).toBe("+919876543210");
  });

  it("normalizes 12-digit numbers starting with 91", () => {
    expect(normalizeIndianPhoneNumber("919876543210")).toBe("+919876543210");
  });

  it("handles numbers with spaces, hyphens, and brackets", () => {
    expect(normalizeIndianPhoneNumber("+91 (98765) 43210")).toBe("+919876543210");
    expect(normalizeIndianPhoneNumber("+91-98765-43210")).toBe("+919876543210");
  });

  it("rejects invalid numbers", () => {
    expect(normalizeIndianPhoneNumber("123456")).toBeNull();
    expect(normalizeIndianPhoneNumber("5876543210")).toBeNull(); // Indian mobiles don't start with 5
    expect(normalizeIndianPhoneNumber("abcdefghij")).toBeNull();
  });
});

describe("Trusted Contacts Lifecycle & Invariants", () => {
  beforeEach(async () => {
    await __resetMockContacts();
  });

  it("adds a valid contact and normalizes phone number", async () => {
    const res = await addTrustedContact({
      name: "Radhika Sen",
      relationship: "Sister",
      phone: "9876543210",
      notifyBySms: true,
      notifyByEmail: false,
    });

    expect(res.success).toBe(true);
    if (!res.success) return;

    expect(res.data.name).toBe("Radhika Sen");
    expect(res.data.relationship).toBe("Sister");
    expect(res.data.phone).toBe("+919876543210");
    expect(res.data.notifyBySms).toBe(true);
  });

  it("strictly enforces maximum 5 emergency contacts limit", async () => {
    // Add 5 contacts successfully
    for (let i = 1; i <= 5; i++) {
      const res = await addTrustedContact({
        name: `Contact ${i}`,
        relationship: "Friend",
        phone: `987654321${i}`,
        notifyBySms: true,
        notifyByEmail: false,
      });
      expect(res.success).toBe(true);
    }

    // Attempt 6th contact
    const sixthRes = await addTrustedContact({
      name: "Contact 6",
      relationship: "Parent",
      phone: "9876543299",
      notifyBySms: true,
      notifyByEmail: false,
    });

    expect(sixthRes.success).toBe(false);
    if (!sixthRes.success) {
      expect(sixthRes.error.message).toContain("maximum of 5 trusted contacts");
    }
  });

  it("deletes a trusted contact successfully", async () => {
    const addRes = await addTrustedContact({
      name: "Rohan Verma",
      relationship: "Brother",
      phone: "9123456780",
      notifyBySms: true,
      notifyByEmail: false,
    });

    expect(addRes.success).toBe(true);
    if (!addRes.success) return;

    const delRes = await deleteTrustedContact(addRes.data.id);
    expect(delRes.success).toBe(true);

    const listRes = await getTrustedContacts();
    expect(listRes.success).toBe(true);
    if (listRes.success) {
      const found = listRes.data.find((c) => c.id === addRes.data.id);
      expect(found).toBeUndefined();
    }
  });
});
