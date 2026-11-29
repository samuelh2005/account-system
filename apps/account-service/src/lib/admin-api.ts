import { oauthProviderResourceClient } from "@better-auth/oauth-provider/resource-client";
import { createAuthClient } from "better-auth/client";
import { isAPIError } from "better-auth/api";
import { auth } from "@/lib/auth";
import { pool } from "@/lib/db";

const resource = process.env.BETTER_AUTH_RESOURCE ?? process.env.BETTER_AUTH_URL!;
const issuer = new URL("/api/auth", process.env.BETTER_AUTH_URL).toString().replace(/\/$/, "");
const resourceClient = createAuthClient({
  plugins: [oauthProviderResourceClient(auth)],
});

export async function requireAdminAccess(request: Request, write = false) {
  let claims: { sub?: string };
  try {
    claims = await resourceClient.verifyAccessTokenRequest(request, {
      verifyOptions: {
        issuer,
        audience: resource,
        typ: "at+jwt",
        requiredClaims: ["azp"],
      },
      requiredScopes: [write ? "admin:write" : "admin:read"],
    });
  } catch (error) {
    if (!isAPIError(error)) throw error;
    return Response.json(error.body, {
      status: error.statusCode,
      headers: error.headers,
    });
  }

  if (!claims.sub) {
    return Response.json({ error: "Access token has no subject." }, { status: 401 });
  }
  const { rows } = await pool.query<{ role: string | null }>(
    `SELECT role FROM "user" WHERE id = $1`,
    [claims.sub],
  );
  if (rows[0]?.role !== "admin") {
    return Response.json({ error: "Administrator access required." }, { status: 403 });
  }
  return { userId: claims.sub };
}

export function isResponse(value: unknown): value is Response {
  return value instanceof Response;
}

export async function readJson(request: Request): Promise<unknown | Response> {
  try {
    return await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
}
