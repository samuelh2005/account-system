import { NextResponse } from "next/server";
import { adminCentreUrl } from "@/lib/oauth";
import { clearSession } from "@/lib/session";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== adminCentreUrl().origin) {
    return Response.json({ error: "Origin is not allowed." }, { status: 403 });
  }
  await clearSession();
  return NextResponse.redirect(adminCentreUrl(), { status: 303 });
}
