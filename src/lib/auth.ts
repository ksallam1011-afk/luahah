import { randomToken } from "./crypto.js";
import type { Env } from "./db.js";

const COOKIE = "luahah_admin";
const SESSION_DAYS = 7;

export interface Admin {
  id: number;
  username: string;
}

export async function createSession(env: Env, adminId: number): Promise<string> {
  const token = randomToken();
  await env.DB.prepare(
    `INSERT INTO sessions (token, admin_id, expires_at)
     VALUES (?, ?, datetime('now', '+${SESSION_DAYS} days'))`,
  )
    .bind(token, adminId)
    .run();
  return token;
}

export async function destroySession(env: Env, token: string | undefined): Promise<void> {
  if (token) await env.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
}

export async function getSessionAdmin(env: Env, token: string | undefined): Promise<Admin | null> {
  if (!token) return null;
  const rows = (
    await env.DB.prepare(
      `SELECT a.id, a.username FROM sessions s
       JOIN admins a ON a.id = s.admin_id
       WHERE s.token = ? AND s.expires_at > datetime('now')`,
    )
      .bind(token)
      .all()
  ).results as unknown as Admin[];
  return rows[0] ?? null;
}

export async function currentAdmin(
  env: Env,
  cookies: { get(name: string): { value?: string } | undefined },
): Promise<Admin | null> {
  return getSessionAdmin(env, cookies.get(COOKIE)?.value);
}

export function setSessionCookie(
  cookies: { set(name: string, value: string, options?: Record<string, unknown>): void },
  token: string,
  secure: boolean,
): void {
  cookies.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export const adminCookieName = COOKIE;
