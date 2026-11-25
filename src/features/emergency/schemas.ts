import { z } from "zod";

export const emergencyNearbyQuerySchema = z.object({
  latitude: z.number().finite().min(-90).max(90),
  longitude: z.number().finite().min(-180).max(180),
  radiusMeters: z.number().finite().min(500).max(50000).default(10000),
  resourceType: z
    .enum([
      "all",
      "police_station",
      "women_help_desk",
      "hospital_24x7",
      "pharmacy_24x7",
      "transit_hub",
      "safe_shelter",
    ])
    .default("all"),
});

export const sosMessageInputSchema = z.object({
  latitude: z.number().finite().min(-90).max(90),
  longitude: z.number().finite().min(-180).max(180),
  accuracyMeters: z.number().finite().min(0).max(100000).optional().nullable(),
  recipientPhones: z
    .array(
      z
        .string()
        .trim()
        .max(20)
        .regex(/^[+\d]{7,16}$/, "Invalid recipient phone number format")
    )
    .max(10)
    .optional()
    .default([]),
  customNote: z.string().trim().max(160).optional(),
});

export type EmergencyNearbyQueryInput = z.input<typeof emergencyNearbyQuerySchema>;
export type SosMessageInput = z.input<typeof sosMessageInputSchema>;
