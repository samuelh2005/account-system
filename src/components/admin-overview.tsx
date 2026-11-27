"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BriefcaseBusiness, ShieldCheck, UserRoundCheck, Users } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type UserSummary = { id: string; name: string; email: string; createdAt: Date | string };
type OverviewData = {
  total: number;
  admins: number;
  members: number;
  staff: number;
  recentUsers: UserSummary[];
};

export function AdminOverview() {
  const [overview, setOverview] = useState<OverviewData | null>(null);

  useEffect(() => {
    let active = true;
    async function loadOverview() {
      try {
        const [all, admins, members, staff] = await Promise.all([
          authClient.admin.listUsers({ query: { limit: 5, sortBy: "createdAt", sortDirection: "desc" } }),
          authClient.admin.listUsers({ query: { limit: 1, filterField: "role", filterValue: "admin" } }),
          authClient.admin.listUsers({ query: { limit: 1, filterField: "role", filterValue: "member" } }),
          authClient.admin.listUsers({ query: { limit: 1, filterField: "role", filterValue: "staff" } }),
        ]);
        if (!active) return;
        const error = all.error ?? admins.error ?? members.error ?? staff.error;
        if (error) {
          toast.error(error.message ?? "Could not load admin overview.");
          return;
        }
        setOverview({
          total: all.data?.total ?? 0,
          admins: admins.data?.total ?? 0,
          members: members.data?.total ?? 0,
          staff: staff.data?.total ?? 0,
          recentUsers: all.data?.users ?? [],
        });
      } catch (error) {
        if (active) {
          toast.error(error instanceof Error ? error.message : "Could not load admin overview.");
        }
      }
    }
    loadOverview();
    return () => { active = false; };
  }, []);

  const stats = [
    { label: "Total accounts", value: overview?.total, icon: Users },
    { label: "Administrators", value: overview?.admins, icon: ShieldCheck },
    { label: "Members", value: overview?.members, icon: UserRoundCheck },
    { label: "Staff", value: overview?.staff, icon: BriefcaseBusiness },
  ];

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Administration</p>
          <h1 className="text-3xl font-semibold tracking-tight">Overview</h1>
          <p className="text-muted-foreground">Account activity and access at a glance.</p>
        </div>
        <Button asChild>
          <Link href="/admin/users">Manage users</Link>
        </Button>
      </section>

      <section aria-label="Account counts" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardContent className="flex items-center justify-between p-5">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="text-2xl font-semibold tracking-tight">{value ?? "—"}</p>
              </div>
              <span className="grid size-10 place-items-center rounded-lg bg-muted text-muted-foreground">
                <Icon className="size-5" />
              </span>
            </CardContent>
          </Card>
        ))}
      </section>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div className="space-y-1">
            <CardTitle>Recently created accounts</CardTitle>
            <CardDescription>The latest accounts registered in your service.</CardDescription>
          </div>
          <Badge variant="secondary">{overview?.total ?? "—"} total</Badge>
        </CardHeader>
        <CardContent>
          {overview?.recentUsers.length ? (
            <ul className="divide-y">
              {overview.recentUsers.map((user) => (
                <li key={user.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{user.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                  </div>
                  <time className="shrink-0 text-sm text-muted-foreground">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </time>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              {overview ? "No accounts have been created yet." : "Loading account activity…"}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
