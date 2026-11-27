"use client";

import { useCallback, useEffect, useState } from "react";
import { Search, Users, UserRoundCheck, ShieldCheck, BriefcaseBusiness } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type U = { id: string; name: string; email: string; role?: string | null };

export function AdminUsers({ currentUserId }: { currentUserId: string }) {
  const [users, setUsers] = useState<U[]>([]);
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await authClient.admin.listUsers({ query: { limit: 100, sortBy: "createdAt", sortDirection: "desc" } });
    if (error) return toast.error(error.message ?? "Could not load users");
    setUsers(data?.users ?? []);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function setRole(userId: string, role: "user" | "member" | "staff") {
    const { error } = await authClient.admin.setRole({ userId, role });
    if (error) return toast.error(error.message ?? "Could not change role");
    toast.success("Role updated");
    load();
  }

  const filteredUsers = users.filter((user) =>
    `${user.name} ${user.email}`.toLowerCase().includes(search.trim().toLowerCase())
  );
  const roleCounts = {
    admins: users.filter((user) => user.role === "admin").length,
    members: users.filter((user) => user.role === "member").length,
    staff: users.filter((user) => user.role === "staff").length,
  };

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Accounts" value={users.length} icon={Users} />
        <SummaryCard label="Admins" value={roleCounts.admins} icon={ShieldCheck} />
        <SummaryCard label="Members" value={roleCounts.members} icon={UserRoundCheck} />
        <SummaryCard label="Staff" value={roleCounts.staff} icon={BriefcaseBusiness} />
      </section>

      <Card>
        <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <CardTitle>User directory</CardTitle>
            <CardDescription>Assign staff and member access to accounts.</CardDescription>
          </div>
          <Badge variant="secondary">{users.length} accounts</Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search users"
              placeholder="Search by name or email"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-9"
            />
          </div>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Access level</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell className="text-muted-foreground">{user.email}</TableCell>
                    <TableCell>
                      {user.role === "admin" || user.id === currentUserId ? (
                        <Badge variant={user.role === "admin" ? "default" : "secondary"}>{user.role ?? "user"}</Badge>
                      ) : (
                        <Select value={user.role ?? "user"} onValueChange={(value) => {
                          if (value === "user" || value === "member" || value === "staff") {
                            setRole(user.id, value);
                          }
                        }}>
                          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="user">No role</SelectItem>
                            <SelectItem value="member">Member</SelectItem>
                            <SelectItem value="staff">Staff</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {filteredUsers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                      {users.length === 0 ? "No accounts found." : "No users match that search."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          <p className="text-xs text-muted-foreground">Showing up to 100 most recently created accounts.</p>
        </CardContent>
      </Card>
    </div>
  );
}

function SummaryCard({ label, value, icon: Icon }: { label: string; value: number; icon: typeof Users }) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between p-5">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold tracking-tight">{value}</p>
        </div>
        <span className="grid size-10 place-items-center rounded-lg bg-muted text-muted-foreground">
          <Icon className="size-5" />
        </span>
      </CardContent>
    </Card>
  );
}
