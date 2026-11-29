import { requireAdminAccess, isResponse } from "@/lib/admin-api";
import { pool } from "@/lib/db";

export async function GET(request: Request) {
  const access = await requireAdminAccess(request);
  if (isResponse(access)) return access;

  const [counts, recentUsers] = await Promise.all([
    pool.query<{ total: number; admins: number; members: number }>(
      `SELECT
         COUNT(*)::int AS total,
         COUNT(*) FILTER (WHERE role = 'admin')::int AS admins,
         COUNT(*) FILTER (WHERE "isMember" = TRUE)::int AS members
       FROM "user"`,
    ),
    pool.query(
      `SELECT id, name, email, "createdAt" AS "createdAt"
       FROM "user" ORDER BY "createdAt" DESC LIMIT 5`,
    ),
  ]);
  return Response.json({
    ...counts.rows[0],
    recentUsers: recentUsers.rows,
  }, { headers: { "Cache-Control": "no-store" } });
}
