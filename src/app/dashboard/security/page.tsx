import { requireSession } from "@/lib/session";
import { SecurityPanel } from "@/components/security-panel";
import { WorkspaceShell } from "@/components/workspace-shell";

export default async function SecurityPage() {
  const { user } = await requireSession();
  const role = user.role ?? "user";
  return (
    <WorkspaceShell name={user.name} email={user.email} role={role} activeSection="security">
      <section className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">Account</p>
        <h1 className="text-3xl font-semibold tracking-tight">Security</h1>
        <p className="text-muted-foreground">Manage two-factor authentication and connected sign-in providers.</p>
      </section>
      <SecurityPanel />
    </WorkspaceShell>
  );
}
