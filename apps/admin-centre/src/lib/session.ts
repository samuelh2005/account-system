import "server-only";

import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { EncryptJWT, jwtDecrypt } from "jose";

export const SESSION_COOKIE = "admin-centre-session";
export const TRANSACTION_COOKIE = "admin-centre-oauth";

export type AdminSession = {
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
  user: { id: string; name: string; email: string };
};

function encryptionKey() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("ADMIN_SESSION_SECRET must be set to at least 32 characters.");
  }
  return createHash("sha256").update(secret).digest();
}

export async function seal(value: Record<string, unknown>, lifetime = "10m") {
  return new EncryptJWT(value)
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt()
    .setExpirationTime(lifetime)
    .encrypt(encryptionKey());
}

export async function unseal<T>(value: string): Promise<T | null> {
  try {
    const { payload } = await jwtDecrypt(value, encryptionKey());
    return payload as T;
  } catch {
    return null;
  }
}

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export async function saveTransaction(value: Record<string, unknown>) {
  const jar = await cookies();
  jar.set(TRANSACTION_COOKIE, await seal(value), { ...cookieOptions, maxAge: 600 });
}

export async function readTransaction<T>() {
  const jar = await cookies();
  const value = jar.get(TRANSACTION_COOKIE)?.value;
  return value ? unseal<T>(value) : null;
}

export async function clearTransaction() {
  const jar = await cookies();
  jar.delete(TRANSACTION_COOKIE);
}

export async function saveSession(value: AdminSession) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, await seal({ session: value }, "30d"), {
    ...cookieOptions,
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function getAdminSession() {
  const jar = await cookies();
  const value = jar.get(SESSION_COOKIE)?.value;
  const payload = value ? await unseal<{ session?: AdminSession }>(value) : null;
  return payload?.session ?? null;
}
