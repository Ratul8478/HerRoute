import { z } from "zod";

/**
 * Normalizes Indian mobile numbers into standard E.164 format (+91XXXXXXXXXX).
 * Returns null if the number cannot be parsed into a valid Indian mobile number.
 */
export function normalizeIndianPhoneNumber(input: string): string | null {
  const digits = input.replace(/\D/g, "");

  // Case 1: 10 digits starting with 6, 7, 8, or 9
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `+91${digits}`;
  }

  // Case 2: 11 digits starting with 0 followed by 6, 7, 8, or 9
  if (digits.length === 11 && digits.startsWith("0") && /^[6-9]/.test(digits.slice(1))) {
    return `+91${digits.slice(1)}`;
  }

  // Case 3: 12 digits starting with 91 followed by 6, 7, 8, or 9
  if (digits.length === 12 && digits.startsWith("91") && /^[6-9]/.test(digits.slice(2))) {
    return `+${digits}`;
  }

  return null;
}

export const createContactSchema = z.object({
  name: z
    .string()
    .min(2, "Contact name must be at least 2 characters")
    .max(60, "Contact name cannot exceed 60 characters"),
  relationship: z.enum([
    "Parent",
    "Sister",
    "Brother",
    "Partner",
    "Friend",
    "Guardian",
    "Other",
  ]),
  phone: z.string().refine((val) => normalizeIndianPhoneNumber(val) !== null, {
    message: "Please enter a valid 10-digit Indian mobile number (e.g. 9876543210 or +91 98765 43210)",
  }),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  notifyBySms: z.boolean().default(true),
  notifyByEmail: z.boolean().default(false),
});

export type CreateContactInput = z.infer<typeof createContactSchema>;
