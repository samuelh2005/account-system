"use client";

import { useCallback, useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const PROVIDERS = ["github", "discord"] as const;

export function SecurityPanel() {
  const { data: session, refetch } = authClient.useSession();
  const enabled = session?.user.twoFactorEnabled;

  const [password, setPassword] = useState("");
  const [setup, setSetup] = useState<{ totpURI: string; backupCodes: string[] } | null>(null);
  const [code, setCode] = useState("");
  const [linked, setLinked] = useState<{ id: string; providerId: string }[]>([]);

  const loadAccounts = useCallback(async () => {
    const { data } = await authClient.listAccounts();
    setLinked((data ?? []).map((a) => ({ id: a.id, providerId: a.providerId })));
  }, []);
  useEffect(() => { loadAccounts(); }, [loadAccounts]);

  async function startSetup() {
    const { data, error } = await authClient.twoFactor.enable({ password, method: "totp" });
    if (error || !data) return toast.error(error?.message ?? "Could not start setup");
    if (data.method === "otp") {
      toast.success("Two-factor authentication enabled");
      setPassword("");
      refetch();
      return;
    }
    setSetup(data);
    setPassword("");
  }

  async function confirmSetup() {
    const { error } = await authClient.twoFactor.verifyTotp({ code });
    if (error) return toast.error(error.message ?? "Invalid code");
    toast.success("Two-factor authentication enabled");
    setSetup(null); setCode(""); refetch();
  }

  async function disable() {
    const { error } = await authClient.twoFactor.disable({ password });
    if (error) return toast.error(error.message ?? "Could not disable");
    setPassword(""); refetch();
  }

  async function unlink(accountId: string) {
    const { error } = await authClient.unlinkAccount({ accountId });
    if (error) return toast.error(error.message ?? "Could not disconnect");
    loadAccounts();
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Two-factor authentication
            <Badge variant={enabled ? "default" : "secondary"}>{enabled ? "On" : "Off"}</Badge>
          </CardTitle>
          <CardDescription>Protects email and password sign-in with an authenticator app.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {setup ? (
            <>
              <QRCodeSVG value={setup.totpURI} size={160} />
              <p className="text-sm">Scan the QR code, then enter the 6-digit code to confirm.</p>
              <div className="flex gap-2">
                <Input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" placeholder="123456" />
                <Button onClick={confirmSetup}>Confirm</Button>
              </div>
              <div>
                <p className="mb-1 text-sm font-medium">Backup codes (save them now)</p>
                <pre className="rounded bg-muted p-3 text-xs">{setup.backupCodes.join("\n")}</pre>
              </div>
            </>
          ) : (
            <div className="flex gap-2">
              <Input type="password" placeholder="Current password" value={password} onChange={(e) => setPassword(e.target.value)} />
              {enabled
                ? <Button variant="destructive" onClick={disable}>Disable</Button>
                : <Button onClick={startSetup}>Set up</Button>}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Connected accounts</CardTitle>
          <CardDescription>Connecting Discord lets your role appear as a Linked Role in our server.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {PROVIDERS.map((p) => (
            <div key={p} className="flex items-center justify-between">
              <span className="capitalize">{p}</span>
              {linked.some((account) => account.providerId === p)
                ? <Button variant="outline" onClick={() => {
                    const account = linked.find((entry) => entry.providerId === p);
                    if (account) unlink(account.id);
                  }}>Disconnect</Button>
                : <Button onClick={() => authClient.linkSocial({ provider: p, callbackURL: "/dashboard/security" })}>Connect</Button>}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
