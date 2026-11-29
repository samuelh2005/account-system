"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Button } from "@account-system/ui/components/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@account-system/ui/components/card";
import { Input } from "@account-system/ui/components/input";
import { Label } from "@account-system/ui/components/label";

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(name);
  const [newEmail, setNewEmail] = useState(email);
  const [savingName, setSavingName] = useState(false);
  const [savingEmail, setSavingEmail] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const updatedName = displayName.trim();
    if (!updatedName) return toast.error("Enter a name.");
    if (updatedName === name) return;

    setSavingName(true);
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
      setSavingName(false);
    }
  }

  async function changeEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const updatedEmail = newEmail.trim().toLowerCase();
    if (!updatedEmail || updatedEmail === email.toLowerCase()) return;

    setSavingEmail(true);
    try {
      const { data, error } = await authClient.changeEmail({
        newEmail: updatedEmail,
        callbackURL: "/dashboard",
      });
      if (error) {
        toast.error(error.message ?? "Could not start the email change.");
        return;
      }
      if (data?.status) {
        setPendingEmail(updatedEmail);
        toast.success("Follow the verification link to confirm your new email address.");
      } else {
        toast.error("Could not start the email change.");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not start the email change.");
    } finally {
      setSavingEmail(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal details</CardTitle>
        <CardDescription>Update the name and email address associated with your account.</CardDescription>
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
          <Button type="submit" disabled={savingName || displayName.trim() === name}>
            {savingName ? "Saving…" : "Save name"}
          </Button>
        </form>

        <form onSubmit={changeEmail} className="mt-8 max-w-xl space-y-5 border-t pt-6">
          <div className="space-y-2">
            <Label htmlFor="account-email">Email address</Label>
            <Input
              id="account-email"
              type="email"
              autoComplete="email"
              required
              value={newEmail}
              onChange={(event) => setNewEmail(event.target.value)}
            />
            <p className="text-sm text-muted-foreground">
              You’ll need to confirm the change using the verification link sent to your email.
            </p>
            {pendingEmail === newEmail.trim().toLowerCase() && (
              <p role="status" className="text-sm text-muted-foreground">
                Verification is pending for {pendingEmail}.
              </p>
            )}
          </div>
          <Button
            type="submit"
            variant="outline"
            disabled={savingEmail || newEmail.trim().toLowerCase() === email.toLowerCase() || pendingEmail === newEmail.trim().toLowerCase()}
          >
            {savingEmail ? "Sending verification…" : "Change email"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
