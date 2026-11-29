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
    || !("role" in body) || (body.role !== "user" && body.role !== "admin")
  ) {
    return Response.json({ error: "A user ID and valid role are required." }, { status: 400 });
  }
  if (userId === access.userId) {
    return Response.json({ error: "You cannot change your own administrator access." }, { status: 403 });
  }
  const { rowCount } = await pool.query(
    `UPDATE "user" SET role = $1, "updatedAt" = NOW() WHERE id = $2`,
    [body.role, userId],
  );
  if (rowCount === 0) return Response.json({ error: "User not found." }, { status: 404 });
  await syncDiscordRoles(userId);
  return Response.json({ success: true });
}
