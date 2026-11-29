"use client";

import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Button } from "@account-system/ui/components/button";
import { Input } from "@account-system/ui/components/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@account-system/ui/components/card";

export default function TwoFactorPage() {
  const [code, setCode] = useState("");
  const [backup, setBackup] = useState(false);

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    const { error } = backup
      ? await authClient.twoFactor.verifyBackupCode({ code })
      : await authClient.twoFactor.verifyTotp({ code, trustDevice: true });
    if (error) return toast.error(error.message ?? "Invalid code");
    window.location.href = "/dashboard";
  }

  return (
    <main className="grid min-h-screen place-items-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Two-factor authentication</CardTitle>
          <CardDescription>
            {backup ? "Enter one of your backup codes." : "Enter the 6-digit code from your authenticator app."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={verify} className="space-y-3">
            <Input value={code} onChange={(e) => setCode(e.target.value)} autoFocus required
              inputMode={backup ? "text" : "numeric"} autoComplete="one-time-code" />
            <Button type="submit" className="w-full">Verify</Button>
            <Button type="button" variant="link" className="px-0" onClick={() => { setBackup(!backup); setCode(""); }}>
              {backup ? "Use authenticator app" : "Use a backup code"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
