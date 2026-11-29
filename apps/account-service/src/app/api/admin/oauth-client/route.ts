import { headers } from "next/headers";
import { auth } from "@/lib/auth";

type OAuthClientRequest = {
  client_name: string;
  redirect_uris: string[];
  scope: string;
  resources?: string[];
  application_type?: "web" | "native";
  token_endpoint_auth_method?: "client_secret_basic" | "client_secret_post" | "none";
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyStringArray(value: unknown): value is string[] {
  return Array.isArray(value) &&
    value.length > 0 &&
    value.every((item) => typeof item === "string" && item.length > 0 && item === item.trim());
}

function parseOAuthClientRequest(value: unknown): OAuthClientRequest | null {
  if (!isRecord(value)) return null;

  const { client_name, redirect_uris, scope, resources, application_type, token_endpoint_auth_method } = value;
  if (
    typeof client_name !== "string" ||
    !client_name.trim() ||
    !isNonEmptyStringArray(redirect_uris) ||
    typeof scope !== "string" ||
    !scope.trim() ||
    (resources !== undefined && !isNonEmptyStringArray(resources)) ||
    (application_type !== undefined && application_type !== "web" && application_type !== "native") ||
    (token_endpoint_auth_method !== undefined &&
      token_endpoint_auth_method !== "client_secret_basic" &&
      token_endpoint_auth_method !== "client_secret_post" &&
      token_endpoint_auth_method !== "none")
  ) {
    return null;
  }

  return {
    client_name: client_name.trim(),
    redirect_uris,
    scope: scope.trim(),
    resources,
    application_type,
    token_endpoint_auth_method,
  };
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(process.env.BETTER_AUTH_URL!).origin) {
    return Response.json({ error: "Origin is not allowed." }, { status: 403 });
  }
  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });
  if (!session) return Response.json({ error: "Authentication required." }, { status: 401 });
  if (session.user.role !== "admin") {
    return Response.json({ error: "Administrator access required." }, { status: 403 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const input = parseOAuthClientRequest(payload);
  if (!input) {
    return Response.json({
      error: "Provide client_name, redirect_uris, and scope; optional OAuth client settings must be valid.",
    }, { status: 400 });
  }

  const accountResource = process.env.BETTER_AUTH_RESOURCE ?? process.env.BETTER_AUTH_URL!;
  const client = await auth.api.adminCreateOAuthClient({
    body: {
      ...input,
      resources: input.resources ?? [accountResource],
      application_type: input.application_type ?? "web",
      token_endpoint_auth_method: input.token_endpoint_auth_method ??
        (input.application_type === "native" ? "none" : "client_secret_basic"),
    },
    headers: requestHeaders,
  });
  return Response.json({
    clientId: client.client_id,
    clientSecret: client.client_secret,
    redirectUris: input.redirect_uris,
  }, { headers: { "Cache-Control": "no-store" } });
}
