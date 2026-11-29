import { NextRequest, NextResponse } from "next/server";
import { authorizationCodeGrant, fetchUserInfo } from "openid-client";
import { callbackUrl, getOAuthConfiguration } from "@/lib/oauth";
import {
  clearTransaction,
  readTransaction,
  saveSession,
} from "@/lib/session";

type OAuthTransaction = { verifier: string; state: string; nonce: string };

export async function GET(request: NextRequest) {
  const transaction = await readTransaction<OAuthTransaction>();
  await clearTransaction();
  if (!transaction) {
    return NextResponse.redirect(new URL("/?error=invalid_oauth_state", request.url));
  }

  const configuration = await getOAuthConfiguration();
  const callback = new URL(callbackUrl());
  callback.search = new URL(request.url).search;
  const tokens = await authorizationCodeGrant(configuration, callback, {
    expectedState: transaction.state,
    expectedNonce: transaction.nonce,
    pkceCodeVerifier: transaction.verifier,
    idTokenExpected: true,
  });
  if (!tokens.access_token) {
    return NextResponse.redirect(new URL("/?error=missing_access_token", request.url));
  }
  const claims = tokens.claims();
  if (!claims?.sub) {
    return NextResponse.redirect(new URL("/?error=missing_subject", request.url));
  }
  const userInfo = await fetchUserInfo(configuration, tokens.access_token, claims.sub);
  if (typeof userInfo.email !== "string" || typeof userInfo.name !== "string") {
    return NextResponse.redirect(new URL("/?error=missing_profile", request.url));
  }
  await saveSession({
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    expiresAt: Date.now() + (tokens.expires_in ?? 3600) * 1000,
    user: { id: claims.sub, name: userInfo.name, email: userInfo.email },
  });
  return NextResponse.redirect(new URL("/admin", request.url));
}
