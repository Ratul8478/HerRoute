import { z } from "zod";

export const createCheckInSchema = z.object({
  tripId: z.string().min(1, "Please select an associated travel journey or route."),
  scheduledFor: z
    .string()
    .refine((val) => !isNaN(Date.parse(val)), {
      message: "Scheduled time must be a valid ISO date-time string.",
    })
    .refine((val) => new Date(val).getTime() > Date.now() - 60000, {
      message: "Scheduled check-in time must be in the future.",
    }),
  gracePeriodMinutes: z
    .number()
    .int()
    .min(10, "Grace period must be at least 10 minutes.")
    .max(180, "Grace period cannot exceed 180 minutes.")
    .optional()
    .default(30),
  note: z.string().max(300, "Note cannot exceed 300 characters.").optional(),
});

export type CreateCheckInInput = z.input<typeof createCheckInSchema>;

export const confirmCheckInSchema = z.object({
  checkInId: z.string().min(1, "Check-In ID is required."),
  note: z.string().max(300, "Note cannot exceed 300 characters.").optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});

export type ConfirmCheckInInput = z.infer<typeof confirmCheckInSchema>;

export const cancelCheckInSchema = z.object({
  checkInId: z.string().min(1, "Check-In ID is required."),
});

export type CancelCheckInInput = z.infer<typeof cancelCheckInSchema>;
