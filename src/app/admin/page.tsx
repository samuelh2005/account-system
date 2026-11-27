import { redirect } from "next/navigation";
import { requireSession } from "@/lib/session";
import { AdminOverview } from "@/components/admin-overview";
import { WorkspaceShell } from "@/components/workspace-shell";

export default async function AdminPage() {
  const { user } = await requireSession();
  if (user.role !== "admin") redirect("/dashboard");
  return (
    <WorkspaceShell name={user.name} email={user.email} activeSection="overview">
      <AdminOverview />
    </WorkspaceShell>
  );
}
