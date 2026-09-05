import type { AppEnv } from "./env";
import { getCookie, serializeCookie } from "./cookies";
import { signSession, verifySession } from "./session";

export const SESSION_COOKIE = "rg_session";
export const STATE_COOKIE = "rg_oauth_state";
export const RETURN_COOKIE = "rg_auth_return";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

export type UserRow = {
  id: string;
  google_sub: string;
  email: string;
  name: string | null;
  email_verified: 0 | 1;
  status: "active" | "deletion_pending" | "deleted" | "blocked";
  risk_state: "normal" | "review" | "blocked";
};

export async function currentUser(request: Request, env: AppEnv): Promise<UserRow | null> {
  const token = getCookie(request, SESSION_COOKIE);
  if (!token) return null;
  const session = await verifySession(token, env.SESSION_SECRET).catch(() => null);
  if (!session) return null;
  const user = await env.DB.prepare(
    `SELECT id, google_sub, email, name, email_verified, status, risk_state FROM users WHERE id = ?1`,
  ).bind(session.uid).first<UserRow>();
  return user?.status === "active" && user.risk_state !== "blocked" ? user : null;
}

export async function upsertGoogleUser(
  env: AppEnv,
  profile: { sub: string; email: string; name: string | null },
  guestSubjectHash: string | null = null,
): Promise<UserRow> {
  const id = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO users (id, google_sub, email, name, email_verified)
     VALUES (?1, ?2, ?3, ?4, 1)
     ON CONFLICT(google_sub) DO UPDATE SET email = excluded.email, name = excluded.name,
       email_verified = 1, last_active_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP`,
  ).bind(id, profile.sub, profile.email, profile.name).run();
  const user = await env.DB.prepare(
    `SELECT id, google_sub, email, name, email_verified, status, risk_state FROM users WHERE google_sub = ?1`,
  ).bind(profile.sub).first<UserRow>();
  if (!user) throw new Error("ACCOUNT_UPSERT_FAILED");
  if (guestSubjectHash) {
    await env.DB.prepare(
      `UPDATE lyrics_projects SET user_id = ?2, anonymous_subject_hash = NULL, updated_at = CURRENT_TIMESTAMP
       WHERE anonymous_subject_hash = ?1 AND user_id IS NULL AND deleted_at IS NULL`,
    ).bind(guestSubjectHash, user.id).run();
  }
  return user;
}

export async function buildSessionCookie(env: AppEnv, userId: string): Promise<string> {
  const token = await signSession({ uid: userId, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS }, env.SESSION_SECRET);
  return serializeCookie(SESSION_COOKIE, token, {
    maxAge: SESSION_TTL_SECONDS,
    httpOnly: true,
    secure: new URL(env.APP_ORIGIN).protocol === "https:",
    sameSite: "Lax",
    path: "/",
  });
}

export function clearSessionCookie(env: AppEnv): string {
  return serializeCookie(SESSION_COOKIE, "", {
    maxAge: 0,
    httpOnly: true,
    secure: new URL(env.APP_ORIGIN).protocol === "https:",
    sameSite: "Lax",
    path: "/",
  });
}

export function safeReturnTo(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}
