import { getAuthenticatedUser } from "@/lib/auth/session";
import { AppShell } from "@/components/layout/AppShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAuthenticatedUser();

  return <AppShell userEmail={user?.email}>{children}</AppShell>;
}
