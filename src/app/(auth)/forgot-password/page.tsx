import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/features/auth/components/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password — HerRoute",
  description: "Recover your HerRoute account password safely.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
