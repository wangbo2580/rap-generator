import type { AppEnv } from "./env";
import { getCookie, serializeCookie } from "./cookies";
import { clientIp, hmacSha256Hex } from "./http";
import { signSession, verifySession } from "./session";

export const GUEST_COOKIE = "rg_guest";
const GUEST_TTL_SECONDS = 60 * 60 * 24 * 180;

export type GuestIdentity = { subjectHash: string; ipHash: string; setCookie: string | null };

export async function guestIdentity(env: AppEnv, request: Request, create = true): Promise<GuestIdentity | null> {
  let guestId: string | null = null;
  const token = getCookie(request, GUEST_COOKIE);
  if (token) guestId = (await verifySession(token, env.RATE_LIMIT_SECRET).catch(() => null))?.uid ?? null;
  let setCookie: string | null = null;
  if (!guestId && create) {
    guestId = crypto.randomUUID();
    const signed = await signSession({ uid: guestId, exp: Math.floor(Date.now() / 1000) + GUEST_TTL_SECONDS }, env.RATE_LIMIT_SECRET);
    setCookie = serializeCookie(GUEST_COOKIE, signed, {
      maxAge: GUEST_TTL_SECONDS,
      httpOnly: true,
      secure: new URL(env.APP_ORIGIN).protocol === "https:",
      sameSite: "Lax",
      path: "/",
    });
  }
  if (!guestId) return null;
  return {
    subjectHash: await hmacSha256Hex(env.RATE_LIMIT_SECRET, `guest:${guestId}`),
    ipHash: await hmacSha256Hex(env.RATE_LIMIT_SECRET, `ip:${clientIp(request)}`),
    setCookie,
  };
}
