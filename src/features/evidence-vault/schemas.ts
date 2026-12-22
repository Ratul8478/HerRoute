import { z } from "zod";

export const registerEvidenceSchema = z.object({
  type: z.enum(["audio", "video", "photo"]),
  title: z.string().min(2, "Title is required"),
  description: z.string().optional().nullable(),
  file_name: z.string().optional().nullable(),
  file_path: z.string().min(1, "File path is required"),
  file_size_bytes: z.number().positive(),
  mime_type: z.string().min(1, "MIME type is required"),
  sha256_hash: z.string().optional().nullable(),
  recorded_at: z.string().datetime(),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  accuracy_meters: z.number().optional().nullable(),
  encrypted: z.boolean().default(true),
  encryption_key_id: z.string().optional().nullable(),
  retention_period: z.string().default("90_days"),
  auto_delete_at: z.string().optional().nullable(),
  consent_given: z.boolean().refine((val) => val === true, {
    message: "Explicit recording consent is required",
  }),
  consent_timestamp: z.string().datetime(),
  consent_note: z.string().optional().nullable(),
});

export type RegisterEvidenceInput = z.infer<typeof registerEvidenceSchema>;
