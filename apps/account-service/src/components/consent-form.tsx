"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@account-system/ui/components/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@account-system/ui/components/card";

export function ConsentForm({ clientName, scopes }: { clientName: string; scopes: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function respond(accept: boolean) {
    setLoading(true);
    setError(null);
    try {
      const result = await authClient.oauth2.consent({ accept });
      if (result.error) setError(result.error.message ?? "Could not process this request.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not process this request.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-xl items-center px-4 py-10">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Authorize {clientName}</CardTitle>
          <CardDescription>This app is requesting access to your account.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <p className="text-sm text-muted-foreground">Requested permissions: {scopes || "none"}</p>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" disabled={loading} onClick={() => respond(false)}>Deny</Button>
            <Button disabled={loading} onClick={() => respond(true)}>Allow</Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
