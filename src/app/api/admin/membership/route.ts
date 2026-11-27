import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { pool } from "@/lib/db";
import { syncDiscordRoles } from "@/lib/discord";

export async function PATCH(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  if (session.user.role !== "admin") {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  if (
    typeof body !== "object"
    || body === null
    || !("userId" in body)
    || typeof body.userId !== "string"
    || !body.userId
    || !("isMember" in body)
    || typeof body.isMember !== "boolean"
  ) {
    return NextResponse.json({ error: "A user ID and membership value are required." }, { status: 400 });
  }

  const { rowCount } = await pool.query(
    `UPDATE "user" SET "isMember" = $1 WHERE id = $2`,
    [body.isMember, body.userId],
  );
  if (rowCount === 0) return NextResponse.json({ error: "User not found." }, { status: 404 });

  await syncDiscordRoles(body.userId);
  return NextResponse.json({ success: true });
}
