import { z } from "zod";
import { normalizeIndianPhoneNumber } from "@/features/contacts/schemas";

export const SignUpSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email({ message: "Please provide a valid email address" }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters long" })
    .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter" })
    .regex(/[0-9]/, { message: "Password must contain at least one number" }),
  displayName: z
    .string()
    .trim()
    .min(2, { message: "Name must be at least 2 characters long" })
    .max(50, { message: "Name cannot exceed 50 characters" }),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => {
        if (!val || val === "") return true;
        return normalizeIndianPhoneNumber(val) !== null;
      },
      {
        message: "Please enter a valid 10-digit Indian phone number",
      }
    )
    .optional()
    .or(z.literal("")),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: "You must accept the DPDP Privacy Notice to create an account" }),
  }),
});

export type SignUpInput = z.infer<typeof SignUpSchema>;

export const SignInSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email({ message: "Please provide a valid email address" }),
  password: z.string().min(1, { message: "Password is required" }),
});

export type SignInInput = z.infer<typeof SignInSchema>;

export const ResetPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email({ message: "Please provide a valid email address" }),
});

export type ResetPasswordInput = z.infer<typeof ResetPasswordSchema>;
