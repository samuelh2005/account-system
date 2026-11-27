import { requireSession } from "@/lib/session";
import { SecurityPanel } from "@/components/security-panel";
import { AccountShell } from "@/components/account-shell";

export default async function SecurityPage() {
  const { user } = await requireSession();
  const role = user.role ?? "user";
  return (
    <AccountShell name={user.name} email={user.email} isAdmin={role === "admin"} activeSection="security">
      <section className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Security</h1>
        <p className="text-muted-foreground">Manage two-factor authentication and connected sign-in methods.</p>
      </section>
      <SecurityPanel />
    </AccountShell>
  );
}
