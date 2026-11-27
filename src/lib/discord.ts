import { pool } from "./db";

const API = "https://discord.com/api/v10";
const APP_ID = process.env.DISCORD_CLIENT_ID; // application id == OAuth client id

/** Declares which "Linked Roles" requirements your app offers. Idempotent; runs at startup. */
export async function registerLinkedRoleMetadata() {
  if (!APP_ID || !process.env.DISCORD_BOT_TOKEN) return;
  const res = await fetch(`${API}/applications/${APP_ID}/role-connections/metadata`, {
    method: "PUT",
    headers: {
      Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      { key: "is_member", name: "Member", description: "Is a Member", type: 7 }, // 7 = boolean_equal
      { key: "is_staff", name: "Staff", description: "Is Staff", type: 7 },
    ]),
  });
  if (!res.ok) console.error("Discord metadata registration failed", res.status, await res.text());
}

/** Pushes the user's membership and admin status to their Discord role connection. */
export type SyncResult = "synced" | "not_linked" | "failed";

export async function syncDiscordRoles(userId: string): Promise<SyncResult> {
  try {
    if (!APP_ID) return "failed";
    const { rows } = await pool.query(
      `select u.role, u."isMember" as is_member, u.name, a.id as account_id from "user" u
         join account a on a."userId" = u.id and a."providerId" = 'discord'
        where u.id = $1`,
      [userId],
    );
    if (!rows[0]) return "not_linked";

    const { auth } = await import("./auth"); // lazy: avoids circular import
    const { accessToken } = await auth.api.getAccessToken({
      body: { accountId: String(rows[0].account_id), userId },
    });

    const roles = String(rows[0].role ?? "").split(",").map((r) => r.trim());
    const res = await fetch(`${API}/users/@me/applications/${APP_ID}/role-connection`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        platform_name: process.env.NEXT_PUBLIC_APP_NAME ?? "My Service",
        platform_username: String(rows[0].name).slice(0, 100),
        metadata: {
          is_member: Boolean(rows[0].is_member),
          is_staff: roles.includes("admin"),
        },
      }),
    });
    if (!res.ok) {
      console.error("Discord role sync failed", res.status, await res.text());
      return "failed"; // e.g. token lacks role_connections.write -> re-link fixes it
    }
    return "synced";
  } catch (e) {
    console.error("Discord role sync error", e);
    return "failed";
  }
}
