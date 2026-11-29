import "server-only";

import {
  ClientSecretBasic,
  allowInsecureRequests,
  discovery,
} from "openid-client";

export function adminCentreUrl() {
  return new URL(process.env.ADMIN_CENTRE_URL ?? "http://localhost:3001");
}

export function accountServiceUrl() {
  return new URL(process.env.ACCOUNT_SERVICE_URL ?? "http://localhost:3000");
}

export function oauthIssuer() {
  return process.env.BETTER_AUTH_ISSUER
    ?? new URL("/api/auth", accountServiceUrl()).toString().replace(/\/$/, "");
}

export function accountResource() {
  return process.env.BETTER_AUTH_RESOURCE ?? accountServiceUrl().origin;
}

export function callbackUrl() {
  return new URL("/api/auth/callback", adminCentreUrl()).toString();
}

let configuration: ReturnType<typeof discovery> | undefined;

export async function getOAuthConfiguration() {
  if (!configuration) {
    const clientId = process.env.ADMIN_OAUTH_CLIENT_ID;
    const clientSecret = process.env.ADMIN_OAUTH_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
      throw new Error("ADMIN_OAUTH_CLIENT_ID and ADMIN_OAUTH_CLIENT_SECRET must be configured.");
    }
    const options = process.env.NODE_ENV === "development"
      ? { execute: [allowInsecureRequests] }
      : { execute: [] };
    configuration = discovery(
      new URL(oauthIssuer()),
      clientId,
      clientSecret,
      ClientSecretBasic(),
      options,
    );
  }
  return configuration;
}
