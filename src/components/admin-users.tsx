"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type U = { id: string; name: string; email: string; role?: string | null };

export function AdminUsers({ currentUserId }: { currentUserId: string }) {
  const [users, setUsers] = useState<U[]>([]);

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

  return (
    <Table>
      <TableHeader>
        <TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Role</TableHead></TableRow>
      </TableHeader>
      <TableBody>
        {users.map((u) => (
          <TableRow key={u.id}>
            <TableCell>{u.name}</TableCell>
            <TableCell>{u.email}</TableCell>
            <TableCell>
              {u.role === "admin" || u.id === currentUserId ? (
                <Badge>{u.role}</Badge>
              ) : (
                <Select value={u.role ?? "user"} onValueChange={(v) => setRole(u.id, v as "user" | "member" | "staff")}>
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
      </TableBody>
    </Table>
  );
}
