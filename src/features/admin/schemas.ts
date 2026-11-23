import { z } from "zod";

export const performModerationSchema = z.object({
  reportId: z.string().min(3, "Invalid report ID"),
  action: z.enum(["approve", "reject", "quarantine", "delete"]),
  reasonNotes: z
    .string()
    .trim()
    .min(5, "Moderation notes must be at least 5 characters explaining the decision")
    .max(500, "Notes cannot exceed 500 characters"),
});

export const getAuditLogsQuerySchema = z.object({
  entityType: z.string().optional(),
  action: z.string().optional(),
  limit: z.number().int().min(1).max(100).default(50),
});

export const getModerationQueueQuerySchema = z.object({
  statusFilter: z.enum(["all", "pending", "flagged", "quarantined"]).default("all"),
  limit: z.number().int().min(1).max(100).default(50),
});

export type PerformModerationInput = z.input<typeof performModerationSchema>;
export type GetAuditLogsQueryInput = z.input<typeof getAuditLogsQuerySchema>;
export type GetModerationQueueQueryInput = z.input<typeof getModerationQueueQuerySchema>;
