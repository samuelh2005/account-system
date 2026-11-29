"use client";

import { useCallback, useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Info } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Button } from "@account-system/ui/components/button";
import { Input } from "@account-system/ui/components/input";
import { Badge } from "@account-system/ui/components/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@account-system/ui/components/card";

const PROVIDERS = ["github", "discord"] as const;
const PROVIDER_LABELS = { github: "GitHub", discord: "Discord" } as const;
type LinkedAccount = {
  id: string;
  providerId: string;
  username: string | null;
  avatarUrl: string | null;
  profileError: boolean;
};

export function SecurityPanel() {
  const { data: session, refetch } = authClient.useSession();
  const enabled = session?.user.twoFactorEnabled;

  const [password, setPassword] = useState("");
  const [setup, setSetup] = useState<{ totpURI: string; backupCodes: string[] } | null>(null);
  const [code, setCode] = useState("");
  const [linked, setLinked] = useState<LinkedAccount[]>([]);
  const [accountsLoaded, setAccountsLoaded] = useState(false);
  const [accountsError, setAccountsError] = useState(false);
  const [profilesError, setProfilesError] = useState(false);
  const hasCredential = linked.some((account) => account.providerId === "credential");

  const loadAccounts = useCallback(async () => {
    setAccountsError(false);
    setProfilesError(false);
    try {
      const { data, error } = await authClient.listAccounts();
      if (error) {
        toast.error(error.message ?? "Could not load connected accounts.");
        setAccountsError(true);
        setAccountsLoaded(true);
        return;
      }
      const accounts = (data ?? []).map((account) => ({
        id: account.id,
        providerId: account.providerId,
        username: null,
        avatarUrl: null,
        profileError: false,
      }));
      setLinked(accounts);
      setAccountsLoaded(true);

      const response = await fetch("/api/account/connected-profiles", { cache: "no-store" });
      if (!response.ok) throw new Error("Could not load connected account profiles.");
      const result = await response.json() as { accounts: LinkedAccount[] };
      const profiles = new Map(result.accounts.map((account) => [account.id, account]));
      setLinked((current) => current.map((account) => ({
        ...account,
        ...profiles.get(account.id),
      })));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load connected accounts.");
      setProfilesError(true);
    }
  }, []);
  useEffect(() => { loadAccounts(); }, [loadAccounts]);

  async function startSetup() {
    if (!hasCredential) return;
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
          <CardDescription>Protect your account with an authenticator app and recovery codes.</CardDescription>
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
          ) : !accountsLoaded ? (
            <p className="text-sm text-muted-foreground">Checking your sign-in methods…</p>
          ) : accountsError ? (
            <div className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm">
              <p className="text-muted-foreground">Couldn’t check your sign-in methods.</p>
              <Button variant="outline" size="sm" onClick={loadAccounts}>Retry</Button>
            </div>
          ) : !hasCredential ? (
            <div className="flex gap-3 rounded-lg border bg-muted/40 p-4 text-sm">
              <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <p className="text-muted-foreground">
                This account uses social sign-in and has no password. This service currently requires a password to set up or manage two-factor authentication, so that feature isn’t available for this account.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                type="password"
                placeholder="Current password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {enabled
                ? <Button variant="destructive" onClick={disable} disabled={!password}>Disable</Button>
                : <Button onClick={startSetup} disabled={!password}>Set up</Button>}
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
          {!accountsLoaded ? (
            <p className="text-sm text-muted-foreground">Loading connected accounts…</p>
          ) : accountsError ? (
            <div className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">Couldn’t load your connected accounts.</p>
              <Button variant="outline" onClick={loadAccounts}>Try again</Button>
            </div>
          ) : (
            <>
              {profilesError && (
                <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
                  <p className="text-sm text-muted-foreground">Couldn’t load connected account avatars.</p>
                  <Button variant="outline" size="sm" onClick={loadAccounts}>Retry</Button>
                </div>
              )}
              {PROVIDERS.map((p) => {
                const account = linked.find((entry) => entry.providerId === p);
                return (
                  <div key={p} className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      {account ? (
                        <>
                          <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-sm font-semibold">
                            {account.avatarUrl ? (
                              <img
                                src={account.avatarUrl}
                                alt=""
                                className="size-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            ) : p.slice(0, 1).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <p className="font-medium">{PROVIDER_LABELS[p]}</p>
                            <p className="truncate text-sm text-muted-foreground">
                              {account.username ?? (account.profileError ? "Profile unavailable" : "Connected account")}
                            </p>
                          </div>
                        </>
                      ) : (
                        <div>
                          <p className="font-medium">{PROVIDER_LABELS[p]}</p>
                          <p className="text-sm text-muted-foreground">Not connected</p>
                        </div>
                      )}
                    </div>
                    {account
                      ? <Button variant="outline" onClick={() => unlink(account.id)}>Disconnect</Button>
                      : <Button onClick={() => authClient.linkSocial({ provider: p, callbackURL: "/dashboard/security" })}>Connect</Button>}
                  </div>
                );
              })}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
