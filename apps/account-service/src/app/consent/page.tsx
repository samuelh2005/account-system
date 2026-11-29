import { headers } from "next/headers";
import { verifyOAuthQueryParams } from "@better-auth/oauth-provider";
import { auth } from "@/lib/auth";
import { ConsentForm } from "@/components/consent-form";

export default async function ConsentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const search = await searchParams;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(search)) {
    if (typeof value === "string") params.set(key, value);
    else if (Array.isArray(value)) value.forEach((item) => params.append(key, item));
  }
  const signedKeys = new Set(["sig", "ba_param", ...params.getAll("ba_param")]);
  const signedQuery = new URLSearchParams(
    [...params].filter(([key]) => signedKeys.has(key)),
  ).toString();
  const { secret } = await auth.$context;
  if (!(await verifyOAuthQueryParams(signedQuery, secret))) {
    return <p className="mx-auto max-w-xl p-8 text-destructive">This authorization request is invalid or has expired.</p>;
  }

  const query = new URLSearchParams(signedQuery);
  const clientId = query.get("client_id");
  if (!clientId) {
    return <p className="mx-auto max-w-xl p-8 text-destructive">This authorization request is missing its client.</p>;
  }
  const client = await auth.api.getOAuthClientPublic({
    query: { client_id: clientId },
    headers: await headers(),
  });
  return <ConsentForm clientName={client.client_name ?? "Third-party application"} scopes={query.get("scope") ?? ""} />;
}
