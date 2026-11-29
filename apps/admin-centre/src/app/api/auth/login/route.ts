import { NextResponse } from "next/server";
import {
  calculatePKCECodeChallenge,
  randomPKCECodeVerifier,
} from "openid-client";
import { accountResource, callbackUrl, getOAuthConfiguration } from "@/lib/oauth";
import { saveTransaction } from "@/lib/session";
import { randomBytes } from "node:crypto";

export async function GET() {
  const configuration = await getOAuthConfiguration();
  const verifier = randomPKCECodeVerifier();
  const challenge = await calculatePKCECodeChallenge(verifier);
  const state = randomBytes(32).toString("base64url");
  const nonce = randomBytes(32).toString("base64url");
  await saveTransaction({ verifier, state, nonce });

  const authorizationUrl = new URL(configuration.serverMetadata().authorization_endpoint!);
  authorizationUrl.searchParams.set("client_id", process.env.ADMIN_OAUTH_CLIENT_ID!);
  authorizationUrl.searchParams.set("redirect_uri", callbackUrl());
  authorizationUrl.searchParams.set("response_type", "code");
  authorizationUrl.searchParams.set("scope", "openid profile email offline_access admin:read admin:write");
  authorizationUrl.searchParams.set("resource", accountResource());
  authorizationUrl.searchParams.set("code_challenge", challenge);
  authorizationUrl.searchParams.set("code_challenge_method", "S256");
  authorizationUrl.searchParams.set("state", state);
  authorizationUrl.searchParams.set("nonce", nonce);
  return NextResponse.redirect(authorizationUrl);
}
