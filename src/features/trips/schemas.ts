import { z } from "zod";

export const createTripSchema = z
  .object({
    title: z
      .string()
      .min(3, "Trip title must be at least 3 characters")
      .max(100, "Trip title cannot exceed 100 characters"),
    destinationId: z.string().optional(),
    startDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Start date must be in YYYY-MM-DD format"),
    endDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "End date must be in YYYY-MM-DD format"),
    notes: z.string().max(500, "Notes cannot exceed 500 characters").optional(),
  })
  .refine(
    (data) => new Date(data.endDate).getTime() >= new Date(data.startDate).getTime(),
    {
      message: "End date must be on or after start date",
      path: ["endDate"],
    }
  );

export type CreateTripInput = z.infer<typeof createTripSchema>;

export const addStopSchema = z.object({
  name: z
    .string()
    .min(2, "Stop name must be at least 2 characters")
    .max(100, "Stop name cannot exceed 100 characters"),
  arrivalTime: z.string().optional().or(z.literal("")),
  departureTime: z.string().optional().or(z.literal("")),
});

export type AddStopInput = z.infer<typeof addStopSchema>;

export const updateTripStatusSchema = z.object({
  status: z.enum(["planned", "active", "completed", "cancelled"]),
});

export type UpdateTripStatusInput = z.infer<typeof updateTripStatusSchema>;
