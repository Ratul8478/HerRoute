import { z } from "zod";

export const registerPartnerSchema = z.object({
  partner_type: z.string().min(1, "Partner type is required"),
  organization_name: z.string().min(2, "Organization name is required"),
  contact_person: z.string().min(2, "Contact person name is required"),
  contact_email: z.string().email("Valid email is required"),
  contact_phone: z.string().min(7, "Valid phone number is required"),
  address: z.string().min(5, "Address is required"),
  destination_id: z.string().optional().or(z.literal("")),
  coordinates: z
    .object({ latitude: z.number(), longitude: z.number() })
    .optional()
    .nullable(),
  operating_hours: z.record(z.string(), z.any()).optional().nullable(),
  is_open_24x7: z.boolean().default(true),
  assistance_guidelines: z.string().min(10, "Assistance guidelines are required"),
});

export type RegisterPartnerInput = z.infer<typeof registerPartnerSchema>;

export const verifyPartnerSchema = z.object({
  partner_registration_id: z.string().min(1, "Partner ID is required"),
  verification_status: z.enum(["pending", "verified", "failed"]),
  document_checks: z.record(z.string(), z.any()).optional().nullable(),
  verification_notes: z.string().optional(),
});

export type VerifyPartnerInput = z.infer<typeof verifyPartnerSchema>;

export const approvePartnerSchema = z.object({
  partner_registration_id: z.string().min(1, "Partner ID is required"),
  action: z.enum(["approve", "suspend", "reinstate", "reject"]),
  reason_notes: z.string().min(1, "Reason is required"),
  suspended_until: z.string().optional().or(z.literal("")),
});

export type ApprovePartnerInput = z.infer<typeof approvePartnerSchema>;
