import Link from "next/link";
import { requireSession } from "@/lib/session";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SignOutButton } from "@/components/sign-out-button";

export default async function Dashboard() {
  const { user } = await requireSession();
  const role = user.role ?? "user";
  const hasRole = role === "staff" || role === "member" || role === "admin";

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Hello, {user.name}</h1>
        <div className="flex gap-2">
          {role === "admin" && <Button asChild variant="outline"><Link href="/admin">Admin</Link></Button>}
          <Button asChild variant="outline"><Link href="/dashboard/security">Security</Link></Button>
          <SignOutButton />
        </div>
      </header>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">Your role {hasRole ? <Badge>{role}</Badge> : <Badge variant="secondary">none</Badge>}</CardTitle>
          <CardDescription>
            {hasRole ? "Your access was assigned by an administrator." : "An administrator hasn't assigned you a role yet. You'll get access once they do."}
          </CardDescription>
        </CardHeader>
        {role === "staff" && <CardContent>Staff-only content goes here.</CardContent>}
        {role === "member" && <CardContent>Member-only content goes here.</CardContent>}
      </Card>
    </main>
  );
}
