"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Button } from "@account-system/ui/components/button";
import { Input } from "@account-system/ui/components/input";
import { Label } from "@account-system/ui/components/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@account-system/ui/components/card";

export function AuthForm({ mode, callbackURL = "/dashboard" }: { mode: "login" | "register"; callbackURL?: string }) {
  const [loading, setLoading] = useState(false);
  const isLogin = mode === "login";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email"));
    const password = String(f.get("password"));
    setLoading(true);
    const { data, error } = isLogin
      ? await authClient.signIn.email({ email, password, callbackURL })
      : await authClient.signUp.email({ email, password, name: String(f.get("name")), callbackURL });
    setLoading(false);
    if (error) return toast.error(error.message ?? "Something went wrong");
    if (isLogin && data && "twoFactorRedirect" in data && data.twoFactorRedirect) return;
    window.location.assign(callbackURL);
  }

  const social = (provider: "github" | "discord") =>
    authClient.signIn.social({ provider, callbackURL });

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-muted/40 p-4">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
      <Card className="relative w-full max-w-sm shadow-lg shadow-foreground/5">
        <CardHeader>
          <CardTitle>{isLogin ? "Sign in" : "Create an account"}</CardTitle>
          <CardDescription>
            {isLogin ? "Use your email or a connected account." : "Register with email, GitHub or Discord."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={onSubmit} className="space-y-3">
            {!isLogin && (
              <div className="space-y-1.5">
                <Label htmlFor="name">Name</Label>
                <Input id="name" name="name" required autoComplete="name" />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required autoComplete="email" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" required minLength={10}
                autoComplete={isLogin ? "current-password" : "new-password"} />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {isLogin ? "Sign in" : "Create account"}
            </Button>
          </form>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={() => social("github")}>GitHub</Button>
            <Button variant="outline" onClick={() => social("discord")}>Discord</Button>
          </div>
        </CardContent>
        <CardFooter className="text-sm text-muted-foreground">
          {isLogin ? (
            <>No account?&nbsp;<Link className="underline" href={`/register?callbackURL=${encodeURIComponent(callbackURL)}`}>Register</Link></>
          ) : (
            <>Already registered?&nbsp;<Link className="underline" href={`/login?callbackURL=${encodeURIComponent(callbackURL)}`}>Sign in</Link></>
          )}
        </CardFooter>
      </Card>
    </main>
  );
}
