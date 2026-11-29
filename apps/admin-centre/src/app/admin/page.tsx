import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/session";
import { AdminOverview } from "@/components/admin-overview";
import { WorkspaceShell } from "@/components/workspace-shell";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) redirect("/api/auth/login");
  const { user } = session;
  return (
    <WorkspaceShell name={user.name} email={user.email} activeSection="overview">
      <AdminOverview />
    </WorkspaceShell>
  );
}
