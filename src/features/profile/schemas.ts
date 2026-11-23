import { z } from "zod";

export const UpdateProfileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, { message: "Display name must be at least 2 characters long" })
    .max(50, { message: "Display name cannot exceed 50 characters" }),
  emergencyBio: z
    .string()
    .trim()
    .max(300, { message: "Emergency bio cannot exceed 300 characters" })
    .optional()
    .or(z.literal("")),
  city: z
    .string()
    .trim()
    .max(50, { message: "City name cannot exceed 50 characters" })
    .optional()
    .or(z.literal("")),
});

export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;

export const ToggleConsentSchema = z.object({
  purposeCode: z.enum([
    "account_creation",
    "scheduled_checkin",
    "trusted_contact_share",
    "community_reporting",
    "push_notifications",
  ]),
  granted: z.boolean(),
});

export type ToggleConsentInput = z.infer<typeof ToggleConsentSchema>;
