"use client";

import { useEffect, useState } from "react";
import { Check, Pencil, Search, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@account-system/ui/components/badge";
import { Button } from "@account-system/ui/components/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@account-system/ui/components/card";
import { Input } from "@account-system/ui/components/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@account-system/ui/components/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@account-system/ui/components/table";

type User = { id: string; name: string; email: string; role?: string | null; isMember?: boolean };
type UserRole = "user" | "admin";
const PAGE_SIZE = 20;

export function AdminUsers({ currentUserId }: { currentUserId: string }) {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [searchField, setSearchField] = useState<"name" | "email">("name");
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState({ name: "", email: "" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadUsers() {
      setLoading(true);
      const value = search.trim();
      try {
        const params = new URLSearchParams({
          limit: String(PAGE_SIZE),
          offset: String(page * PAGE_SIZE),
          ...(value ? { searchValue: value, searchField } : {}),
        });
        const response = await fetch(`/api/admin/users?${params}`, { cache: "no-store" });
        if (!active) return;
        if (!response.ok) {
          const result = await response.json() as { error?: string };
          toast.error(result.error ?? "Could not load users.");
          return;
        }
        const data = await response.json() as { users: User[]; total: number };
        setUsers(data.users);
        setTotal(data.total);
      } catch (error) {
        if (active) toast.error(error instanceof Error ? error.message : "Could not load users.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadUsers();
    return () => { active = false; };
  }, [page, reloadKey, search, searchField]);

  async function setRole(userId: string, role: UserRole) {
    setSavingId(userId);
    try {
      const response = await fetch(`/api/admin/users/${encodeURIComponent(userId)}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) {
        toast.error(result.error ?? "Could not change role.");
        return;
      }
      toast.success("Access level updated.");
      setReloadKey((key) => key + 1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not change role.");
    } finally {
      setSavingId(null);
    }
  }

  async function setMembership(userId: string, isMember: boolean) {
    setSavingId(userId);
    try {
      const response = await fetch(`/api/admin/users/${encodeURIComponent(userId)}/membership`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, isMember }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) {
        toast.error(result.error ?? "Could not change membership.");
        return;
      }
      toast.success("Membership updated.");
      setReloadKey((key) => key + 1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not change membership.");
    } finally {
      setSavingId(null);
    }
  }

  async function saveUser(user: User) {
    const name = draft.name.trim();
    const email = draft.email.trim().toLowerCase();
    if (!name || !email) {
      toast.error("Name and email are required.");
      return;
    }

    setSavingId(user.id);
    try {
      const emailChanged = email !== user.email.toLowerCase();
      const response = await fetch(`/api/admin/users/${encodeURIComponent(user.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) {
        toast.error(result.error ?? "Could not update account details.");
        return;
      }
      toast.success(emailChanged
        ? "Account updated. The new email address is marked unverified."
        : "Account details updated.");
      setEditingId(null);
      setReloadKey((key) => key + 1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update account details.");
    } finally {
      setSavingId(null);
    }
  }

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <Card>
      <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <CardTitle>User directory</CardTitle>
          <CardDescription>Search accounts, update profiles, and manage admin access and membership.</CardDescription>
        </div>
        <Badge variant="secondary">{total} accounts</Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex max-w-xl flex-col gap-2 sm:flex-row">
          <Select
            value={searchField}
            onValueChange={(value) => {
              if (value === "name" || value === "email") {
                setSearchField(value);
                setPage(0);
              }
            }}
          >
            <SelectTrigger aria-label="Search field" className="w-full sm:w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Name</SelectItem>
              <SelectItem value="email">Email</SelectItem>
            </SelectContent>
          </Select>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label={`Search users by ${searchField}`}
              placeholder={`Search by ${searchField}`}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(0);
              }}
              className="pl-9"
            />
          </div>
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Admin access</TableHead>
                <TableHead>Membership</TableHead>
                <TableHead><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => {
                const editing = editingId === user.id;
                const saving = savingId === user.id;
                return (
                  <TableRow key={user.id}>
                    <TableCell>
                      {editing ? (
                        <Input
                          aria-label={`Name for ${user.email}`}
                          value={draft.name}
                          onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
                          maxLength={100}
                        />
                      ) : <span className="font-medium">{user.name}</span>}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {editing ? (
                        <Input
                          aria-label={`Email for ${user.name}`}
                          type="email"
                          value={draft.email}
                          onChange={(event) => setDraft((current) => ({ ...current, email: event.target.value }))}
                        />
                      ) : user.email}
                    </TableCell>
                    <TableCell>
                      {user.id === currentUserId ? (
                        <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                          {user.role === "admin" ? "Admin" : "Standard"}
                        </Badge>
                      ) : (
                        <Select
                          value={user.role ?? "user"}
                          disabled={saving}
                          onValueChange={(value) => {
                            if (value === "user" || value === "admin") {
                              setRole(user.id, value);
                            }
                          }}
                        >
                          <SelectTrigger aria-label={`Access level for ${user.name}`} className="w-36">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="user">Standard</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </TableCell>
                    <TableCell>
                      <Select
                        value={user.isMember ? "member" : "not-member"}
                        disabled={saving}
                        onValueChange={(value) => {
                          if (value === "member" || value === "not-member") {
                            setMembership(user.id, value === "member");
                          }
                        }}
                      >
                        <SelectTrigger aria-label={`Membership for ${user.name}`} className="w-36">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="not-member">Not a member</SelectItem>
                          <SelectItem value="member">Member</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-right">
                      {editing ? (
                        <div className="flex justify-end gap-1">
                          <Button
                            size="icon-sm"
                            aria-label="Save account details"
                            disabled={saving}
                            onClick={() => saveUser(user)}
                          >
                            <Check />
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label="Cancel editing"
                            disabled={saving}
                            onClick={() => setEditingId(null)}
                          >
                            <X />
                          </Button>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={savingId !== null}
                          onClick={() => {
                            setEditingId(user.id);
                            setDraft({ name: user.name, email: user.email });
                          }}
                        >
                          <Pencil />
                          Edit
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
              {users.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                    {loading ? "Loading accounts…" : search ? "No accounts match your search." : "No accounts found."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex flex-col gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            {total === 0 ? "No accounts" : `Showing ${page * PAGE_SIZE + 1}–${Math.min((page + 1) * PAGE_SIZE, total)} of ${total}`}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={loading || page === 0}
              onClick={() => setPage((current) => Math.max(0, current - 1))}
            >
              Previous
            </Button>
            <span>Page {page + 1} of {pageCount}</span>
            <Button
              variant="outline"
              size="sm"
              disabled={loading || page + 1 >= pageCount}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
