"use client";

import { Button } from "@account-system/ui/components/button";

export function SignOutButton() {
  return (
    <form action="/api/auth/logout" method="post">
      <Button type="submit" variant="ghost" size="sm">Sign out</Button>
    </form>
  );
}
