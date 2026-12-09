import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export const metadata: Metadata = {
  title: "Traveler Overview — HerRoute",
  description: "Monitor scheduled check-ins, active transit guardian, and state safety dossiers.",
};

export default async function DashboardPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login?next=/dashboard");
  }

  return <DashboardClient displayName={user.displayName || "Traveler"} />;
}
