import { requireSession } from "@/lib/session";
import { Badge } from "@account-system/ui/components/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@account-system/ui/components/card";
import { AccountShell } from "@/components/account-shell";
import { ProfileForm } from "@/components/profile-form";

export default async function Dashboard() {
  const { user } = await requireSession();
  const role = user.role ?? "user";
  const isAdmin = role === "admin";
  const isMember = user.isMember ?? false;

  return (
    <AccountShell name={user.name} email={user.email} isAdmin={isAdmin} activeSection="profile">
      <section className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Profile</h1>
        <p className="text-muted-foreground">Manage the personal details attached to your account.</p>
      </section>
      <ProfileForm name={user.name} email={user.email} />
      {(isAdmin || isMember) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Account status</CardTitle>
            <CardDescription>An administrator manages your membership and admin access.</CardDescription>
          </CardHeader>
          <CardContent className="flex gap-2">
            {isAdmin && <Badge>Admin</Badge>}
            {isMember && <Badge variant="secondary">Member</Badge>}
          </CardContent>
        </Card>
      )}
    </AccountShell>
  );
}
