import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/session";
import { AdminUsers } from "@/components/admin-users";
import { WorkspaceShell } from "@/components/workspace-shell";

export default async function AdminUsersPage() {
  const session = await getAdminSession();
  if (!session) redirect("/api/auth/login");
  const { user } = session;
  return (
    <WorkspaceShell name={user.name} email={user.email} activeSection="users">
      <section className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">Administration</p>
        <h1 className="text-3xl font-semibold tracking-tight">Users</h1>
        <p className="text-muted-foreground">Search accounts, update profiles, and manage admin access and membership.</p>
      </section>
      <AdminUsers currentUserId={user.id} />
    </WorkspaceShell>
  );
}
