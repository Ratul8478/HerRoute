import type { Metadata } from "next";
import { RegisterForm } from "@/features/auth/components/RegisterForm";

export const metadata: Metadata = {
  title: "Create Account — HerRoute",
  description: "Join HerRoute for verified travel intelligence and proactive check-ins.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
