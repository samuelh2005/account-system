import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { syncDiscordRoles } from "@/lib/discord";

// Set this as the "Linked Roles Verification URL" in the Discord Developer Portal.
export async function GET(req: NextRequest) {
  const base = process.env.BETTER_AUTH_URL!;
  const go = (path: string) => NextResponse.redirect(new URL(path, base));

  // 1. Not signed in -> log in, then come straight back here
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) return go(`/login?callbackURL=${encodeURIComponent("/discord/verify")}`);

  // 2. Try to sync. Works if Discord is linked and the token has role_connections.write
  const result = await syncDiscordRoles(session.user.id);
  if (result === "synced") return go("/discord/done");

  // 3. Not linked (or token lacks the scope): send through Discord OAuth, then return here.
  //    ?retried=1 stops an endless loop if it still fails after linking.
  if (req.nextUrl.searchParams.get("retried") === "1") return go("/discord/done?error=1");

  const link = await auth.api.linkSocialAccount({
    body: { provider: "discord", callbackURL: "/discord/verify?retried=1" },
    headers: req.headers,
  });
  return NextResponse.redirect(link.url);
}
