import "server-only";

import { accountServiceUrl, getOAuthConfiguration } from "@/lib/oauth";
import {
  clearSession,
  getAdminSession,
  saveSession,
  type AdminSession,
} from "@/lib/session";
import { refreshTokenGrant } from "openid-client";

async function refreshSession(session: AdminSession): Promise<AdminSession | null> {
  if (!session.refreshToken) return null;
  try {
    const configuration = await getOAuthConfiguration();
    const tokens = await refreshTokenGrant(configuration, session.refreshToken);
    if (!tokens.access_token) return null;
    const refreshed: AdminSession = {
      ...session,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token ?? session.refreshToken,
      expiresAt: Date.now() + (tokens.expires_in ?? 3600) * 1000,
    };
    await saveSession(refreshed);
    return refreshed;
  } catch {
    return null;
  }
}

export async function forwardAccountApi(request: Request, path: string) {
  const origin = request.headers.get("origin");
  const expectedOrigin = new URL(process.env.ADMIN_CENTRE_URL ?? "http://localhost:3001").origin;
  if (request.method !== "GET" && origin && origin !== expectedOrigin) {
    return Response.json({ error: "Origin is not allowed." }, { status: 403 });
  }

  let session = await getAdminSession();
  if (!session) return Response.json({ error: "Authentication required." }, { status: 401 });
  if (session.expiresAt <= Date.now() + 30_000) {
    const refreshed = await refreshSession(session);
    if (!refreshed) {
      await clearSession();
      return Response.json({ error: "Your session has expired. Sign in again." }, { status: 401 });
    }
    session = refreshed;
  }

  const incomingUrl = new URL(request.url);
  const upstreamUrl = new URL(path, accountServiceUrl());
  upstreamUrl.search = incomingUrl.search;
  const upstream = await fetch(upstreamUrl, {
    method: request.method,
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
      ...(request.headers.get("content-type")
        ? { "Content-Type": request.headers.get("content-type")! }
        : {}),
    },
    ...(request.method === "GET" || request.method === "HEAD"
      ? {}
      : { body: await request.text() }),
    cache: "no-store",
    redirect: "manual",
  });
  return new Response(await upstream.text(), {
    status: upstream.status,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": upstream.headers.get("content-type") ?? "application/json",
    },
  });
}
