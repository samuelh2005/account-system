// Runs once when the Next.js server starts (not during `next build`).
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { auth } = await import("@/lib/auth");
  const { pool } = await import("@/lib/db");
  const { getMigrations } = await import("better-auth/db/migration");
  const { runMigrations } = await getMigrations(auth.options);
  await runMigrations(); // creates/updates user, session, account, verification, twoFactor tables

  await pool.query(`UPDATE "user" SET "isMember" = TRUE, role = 'user' WHERE role = 'member'`);
  await pool.query(`UPDATE "user" SET role = 'user' WHERE role = 'staff'`);

  const { registerLinkedRoleMetadata } = await import("@/lib/discord");
  await registerLinkedRoleMetadata().catch(console.error);
}
