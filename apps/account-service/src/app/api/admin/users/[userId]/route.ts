import { requireAdminAccess, isResponse, readJson } from "@/lib/admin-api";
import { pool } from "@/lib/db";

type UserUpdate = { name?: unknown; email?: unknown };

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  const access = await requireAdminAccess(request, true);
  if (isResponse(access)) return access;
  const { userId } = await params;
  if (!userId) return Response.json({ error: "A user ID is required." }, { status: 400 });

  const body = await readJson(request);
  if (isResponse(body)) return body;
  if (typeof body !== "object" || body === null || !("name" in body) || !("email" in body)) {
    return Response.json({ error: "A name and email address are required." }, { status: 400 });
  }
  const { name, email } = body as UserUpdate;
  if (
    typeof name !== "string" || !name.trim() || name.trim().length > 100
    || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return Response.json({ error: "Enter a valid name and email address." }, { status: 400 });
  }

  try {
    const { rows } = await pool.query<{ id: string }>(
      `UPDATE "user"
       SET name = $1,
           email = $2,
           "emailVerified" = CASE WHEN lower(email) <> lower($2) THEN FALSE ELSE "emailVerified" END,
           "updatedAt" = NOW()
       WHERE id = $3
       RETURNING id`,
      [name.trim(), email.trim().toLowerCase(), userId],
    );
    if (!rows[0]) return Response.json({ error: "User not found." }, { status: 404 });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
      return Response.json({ error: "That email address is already in use." }, { status: 409 });
    }
    throw error;
  }
  return Response.json({ success: true });
}
