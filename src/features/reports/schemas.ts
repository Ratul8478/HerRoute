import { z } from "zod";

export const safetyCategorySchema = z.enum([
  "poor_lighting",
  "harassment",
  "safe_haven",
  "police_assistance",
  "transport_tip",
  "general_hazard",
]);

export const submitSafetyReportSchema = z.object({
  category: safetyCategorySchema,
  severity: z.number().int().min(1).max(5),
  title: z
    .string()
    .trim()
    .min(5, "Title must be at least 5 characters")
    .max(100, "Title cannot exceed 100 characters"),
  description: z
    .string()
    .trim()
    .min(15, "Please provide at least 15 characters describing the safety hazard or safe haven")
    .max(1000, "Description cannot exceed 1000 characters"),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  destinationId: z.string().uuid().optional().nullable(),
  consentToPublish: z.boolean().refine((val) => val === true, {
    message: "You must confirm this report contains factual information and no private personal data.",
  }),
});

export const flagReportSchema = z.object({
  reportId: z.string().min(3, "Invalid report ID format"),
  reason: z.enum([
    "misinformation",
    "abusive_language",
    "spam",
    "privacy_violation",
    "outdated",
  ]),
  notes: z.string().trim().max(300, "Notes cannot exceed 300 characters").optional(),
});

export const getReportsQuerySchema = z.object({
  category: safetyCategorySchema.or(z.literal("all")).default("all"),
  destinationId: z.string().uuid().optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  radiusMeters: z.number().min(500).max(50000).default(10000),
  limit: z.number().int().min(1).max(50).default(20),
});

export type SubmitSafetyReportInput = z.input<typeof submitSafetyReportSchema>;
export type FlagReportInput = z.input<typeof flagReportSchema>;
export type GetReportsQueryInput = z.input<typeof getReportsQuerySchema>;
