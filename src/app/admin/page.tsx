import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { checkUserRoleAction } from "@/features/admin/actions";
import { AdminConsoleClient } from "@/features/admin/components/AdminConsoleClient";

export const dynamic = "force-dynamic";

export default async function AdminConsolePage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login?next=/admin");
  }

  const roleRes = await checkUserRoleAction();
  if (!roleRes.success || !roleRes.data.isModerator) {
    redirect("/dashboard");
  }

  return <AdminConsoleClient userRole={roleRes.data.role} userEmail={user.email} />;
}
