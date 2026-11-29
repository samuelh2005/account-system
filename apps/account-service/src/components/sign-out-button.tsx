"use client";
import { authClient } from "@/lib/auth-client";
import { Button } from "@account-system/ui/components/button";

export function SignOutButton() {
  return (
    <Button variant="ghost" onClick={() => authClient.signOut({ fetchOptions: { onSuccess: () => { window.location.href = "/login"; } } })}>
      Sign out
    </Button>
  );
}
