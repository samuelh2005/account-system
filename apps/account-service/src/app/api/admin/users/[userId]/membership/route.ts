import { requireAdminAccess, isResponse, readJson } from "@/lib/admin-api";
import { pool } from "@/lib/db";
import { syncDiscordRoles } from "@/lib/discord";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  const access = await requireAdminAccess(request, true);
  if (isResponse(access)) return access;
  const { userId } = await params;
  const body = await readJson(request);
  if (isResponse(body)) return body;
  if (
    !userId || typeof body !== "object" || body === null
    || !("isMember" in body) || typeof body.isMember !== "boolean"
  ) {
    return Response.json({ error: "A user ID and membership value are required." }, { status: 400 });
  }
  const { rowCount } = await pool.query(
    `UPDATE "user" SET "isMember" = $1, "updatedAt" = NOW() WHERE id = $2`,
    [body.isMember, userId],
  );
  if (rowCount === 0) return Response.json({ error: "User not found." }, { status: 404 });
  await syncDiscordRoles(userId);
  return Response.json({ success: true });
}
