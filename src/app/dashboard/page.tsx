import { requireSession } from "@/lib/session";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AccountShell } from "@/components/account-shell";
import { ProfileForm } from "@/components/profile-form";

export default async function Dashboard() {
  const { user } = await requireSession();
  const role = user.role ?? "user";

  return (
    <AccountShell name={user.name} email={user.email} isAdmin={role === "admin"} activeSection="profile">
      <section className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Profile</h1>
        <p className="text-muted-foreground">Manage the personal details attached to your account.</p>
      </section>
      <ProfileForm name={user.name} email={user.email} />
      {role !== "user" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Assigned access</CardTitle>
            <CardDescription>An administrator manages your access level.</CardDescription>
          </CardHeader>
          <CardContent>
            <Badge>{role}</Badge>
          </CardContent>
        </Card>
      )}
    </AccountShell>
  );
}
