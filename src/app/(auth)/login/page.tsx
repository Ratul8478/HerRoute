import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/components/LoginForm";

export const metadata: Metadata = {
  title: "Sign In — HerRoute",
  description: "Access your HerRoute safe travel dashboard and active trips.",
};

export default function LoginPage() {
  return <LoginForm />;
}
