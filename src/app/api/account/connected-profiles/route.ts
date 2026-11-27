import { headers } from "next/headers";
import { auth } from "@/lib/auth";

type ConnectedProfile = {
  id: string;
  providerId: string;
  username: string | null;
  avatarUrl: string | null;
  profileError: boolean;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function validImageUrl(value: unknown, hostname: string) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === hostname ? url.toString() : null;
  } catch {
    return null;
  }
}

async function getProviderProfile(
  account: { id: string; providerId: string },
  requestHeaders: Headers
): Promise<Pick<ConnectedProfile, "username" | "avatarUrl">> {
  const endpoint = account.providerId === "github"
    ? "https://api.github.com/user"
    : account.providerId === "discord"
      ? "https://discord.com/api/users/@me"
      : null;
  if (!endpoint) return { username: null, avatarUrl: null };

  const tokenData = await auth.api.getAccessToken({
    headers: requestHeaders,
    body: { accountId: account.id },
  });
  if (!tokenData.accessToken) throw new Error(`Could not get ${account.providerId} profile token.`);

  const response = await fetch(endpoint, {
    headers: {
      Authorization: `Bearer ${tokenData.accessToken}`,
      Accept: "application/json",
      ...(account.providerId === "github" ? { "X-GitHub-Api-Version": "2022-11-28" } : {}),
    },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`${account.providerId} profile request failed (${response.status}).`);

  const profile: unknown = await response.json();
  if (!isRecord(profile)) throw new Error(`${account.providerId} returned an invalid profile.`);

  if (account.providerId === "github") {
    return {
      username: typeof profile.login === "string" ? profile.login : null,
      avatarUrl: validImageUrl(profile.avatar_url, "avatars.githubusercontent.com"),
    };
  }

  const id = typeof profile.id === "string" ? profile.id : null;
  const avatar = typeof profile.avatar === "string" ? profile.avatar : null;
  const username = typeof profile.username === "string"
    ? profile.username
    : typeof profile.global_name === "string" && profile.global_name
      ? profile.global_name
      : null;
  const validId = id && /^\d+$/.test(id) ? id : null;
  const defaultAvatar = validId
    ? `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(validId) >> 22n) % 6n)}.png`
    : null;

  return {
    username,
    avatarUrl: avatar && validId
      ? `https://cdn.discordapp.com/avatars/${encodeURIComponent(validId)}/${encodeURIComponent(avatar)}.png`
      : defaultAvatar,
  };
}

export async function GET() {
  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  let accounts;
  try {
    accounts = await auth.api.listUserAccounts({ headers: requestHeaders });
  } catch (error) {
    console.error("Could not load connected accounts for profile display.", error);
    return Response.json({ error: "Could not load connected accounts." }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }

  const profiles = await Promise.all(accounts.map(async (account) => {
    const profile: ConnectedProfile = {
      id: account.id,
      providerId: account.providerId,
      username: null,
      avatarUrl: null,
      profileError: false,
    };
    if (account.providerId !== "github" && account.providerId !== "discord") return profile;

    try {
      return { ...profile, ...await getProviderProfile(account, requestHeaders) };
    } catch (error) {
      console.error(`Could not load ${account.providerId} profile for connected account.`, error);
      return { ...profile, profileError: true };
    }
  }));

  return Response.json({ accounts: profiles }, { headers: { "Cache-Control": "no-store" } });
}
