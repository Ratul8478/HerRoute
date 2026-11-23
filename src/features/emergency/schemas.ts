import { z } from "zod";

export const emergencyNearbyQuerySchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  radiusMeters: z.number().min(500).max(50000).default(10000),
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
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracyMeters: z.number().optional().nullable(),
  recipientPhones: z.array(z.string()).optional().default([]),
  customNote: z.string().max(160).optional(),
});

export type EmergencyNearbyQueryInput = z.input<typeof emergencyNearbyQuerySchema>;
export type SosMessageInput = z.input<typeof sosMessageInputSchema>;
