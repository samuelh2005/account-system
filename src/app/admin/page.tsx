import { redirect } from "next/navigation";
import { requireSession } from "@/lib/session";
import { AdminUsers } from "@/components/admin-users";
import { WorkspaceShell } from "@/components/workspace-shell";

export default async function AdminPage() {
  const { user } = await requireSession();
  if (user.role !== "admin") redirect("/dashboard");
  return (
    <WorkspaceShell name={user.name} email={user.email} role="admin" activeSection="admin">
      <section className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">Workspace administration</p>
        <h1 className="text-3xl font-semibold tracking-tight">User management</h1>
        <p className="text-muted-foreground">Review accounts and manage member and staff access.</p>
      </section>
      <AdminUsers currentUserId={user.id} />
    </WorkspaceShell>
  );
}
