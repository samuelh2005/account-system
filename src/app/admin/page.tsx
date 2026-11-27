import { redirect } from "next/navigation";
import { requireSession } from "@/lib/session";
import { AdminOverview } from "@/components/admin-overview";
import { WorkspaceShell } from "@/components/workspace-shell";
import { pool } from "@/lib/db";

export default async function AdminPage() {
  const { user } = await requireSession();
  if (user.role !== "admin") redirect("/dashboard");
  const { rows } = await pool.query<{ members: string }>(
    `SELECT COUNT(*)::text AS members FROM "user" WHERE "isMember" = TRUE`,
  );
  return (
    <WorkspaceShell name={user.name} email={user.email} activeSection="overview">
      <AdminOverview memberCount={Number(rows[0]?.members ?? 0)} />
    </WorkspaceShell>
  );
}
