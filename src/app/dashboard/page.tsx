import Link from "next/link";
import { requireSession } from "@/lib/session";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { WorkspaceShell } from "@/components/workspace-shell";
import { ArrowUpRight, LockKeyhole, ShieldCheck } from "lucide-react";

export default async function Dashboard() {
  const { user } = await requireSession();
  const role = user.role ?? "user";
  const hasRole = role === "staff" || role === "member" || role === "admin";

  return (
    <WorkspaceShell name={user.name} email={user.email} role={role} activeSection="dashboard">
      <section className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">Your workspace</p>
        <h1 className="text-3xl font-semibold tracking-tight">Welcome back, {user.name}</h1>
        <p className="text-muted-foreground">Manage your account, access, and security settings.</p>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card className="overflow-hidden">
          <CardHeader className="gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
              <CardDescription>Account access</CardDescription>
              <CardTitle className="flex items-center gap-2 text-xl">
                {hasRole ? "Your access is active" : "Your account is ready"}
                {hasRole ? <Badge>{role}</Badge> : <Badge variant="secondary">No role</Badge>}
              </CardTitle>
              <CardDescription>
                {hasRole
                  ? "Your access was assigned by an administrator."
                  : "An administrator hasn't assigned you a role yet. You'll get access once they do."}
              </CardDescription>
            </div>
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck className="size-5" />
            </span>
          </CardHeader>
          {(role === "staff" || role === "member") && (
            <CardContent className="border-t pt-5 text-sm text-muted-foreground">
              {role === "staff" ? "Staff-only content goes here." : "Member-only content goes here."}
            </CardContent>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Protect your account</CardTitle>
            <CardDescription>Review sign-in protection and connected accounts.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full justify-between">
              <Link href="/dashboard/security">
                Security settings
                <span className="flex items-center gap-2 text-muted-foreground">
                  <LockKeyhole className="size-4" />
                  <ArrowUpRight className="size-4" />
                </span>
              </Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </WorkspaceShell>
  );
}
