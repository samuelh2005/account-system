"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(name);
  const [saving, setSaving] = useState(false);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const updatedName = displayName.trim();
    if (!updatedName) return toast.error("Enter a name.");
    if (updatedName === name) return;

    setSaving(true);
    try {
      const { error } = await authClient.updateUser({ name: updatedName });
      if (error) {
        toast.error(error.message ?? "Could not update your profile.");
        return;
      }
      toast.success("Profile updated.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal details</CardTitle>
        <CardDescription>Update the name shown on your account.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={saveProfile} className="max-w-xl space-y-5">
          <div className="space-y-2">
            <Label htmlFor="display-name">Name</Label>
            <Input
              id="display-name"
              autoComplete="name"
              maxLength={100}
              required
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="account-email">Email address</Label>
            <Input id="account-email" value={email} readOnly />
            <p className="text-sm text-muted-foreground">Contact an administrator if this address needs to change.</p>
          </div>
          <Button type="submit" disabled={saving || displayName.trim() === name}>
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
