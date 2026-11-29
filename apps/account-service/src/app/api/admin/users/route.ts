import { requireAdminAccess, isResponse } from "@/lib/admin-api";
import { pool } from "@/lib/db";

function boundedInteger(value: string | null, fallback: number, maximum: number) {
  if (value === null) return fallback;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0 ? Math.min(parsed, maximum) : fallback;
}

export async function GET(request: Request) {
  const access = await requireAdminAccess(request);
  if (isResponse(access)) return access;

  const params = new URL(request.url).searchParams;
  const limit = Math.max(1, boundedInteger(params.get("limit"), 20, 100));
  const offset = boundedInteger(params.get("offset"), 0, 1_000_000);
  const field = params.get("searchField") === "email" ? "email" : "name";
  const value = params.get("searchValue")?.trim() ?? "";
  const where = value ? `WHERE ${field} ILIKE $1` : "";
  const values = value ? [`%${value}%`] : [];
  const { rows: users } = await pool.query(
    `SELECT id, name, email, role, "isMember", "createdAt"
     FROM "user" ${where}
     ORDER BY "createdAt" DESC
     LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
    [...values, limit, offset],
  );
  const { rows } = await pool.query<{ total: number }>(
    `SELECT COUNT(*)::int AS total FROM "user" ${where}`,
    values,
  );
  return Response.json({ users, total: rows[0]?.total ?? 0 }, {
    headers: { "Cache-Control": "no-store" },
  });
}
