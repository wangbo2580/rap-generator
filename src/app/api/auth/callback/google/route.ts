import { RETURN_COOKIE, STATE_COOKIE, buildSessionCookie, safeReturnTo, upsertGoogleUser } from "@/server/auth";
import { getCookie, serializeCookie } from "@/server/cookies";
import { getEnv } from "@/server/env";
import { guestIdentity } from "@/server/identity";
import { errorJson } from "@/server/http";

export const dynamic = "force-dynamic";

type GoogleToken = { access_token?: string };
type GoogleProfile = { sub?: string; email?: string; name?: string; email_verified?: boolean };

export async function GET(request: Request): Promise<Response> {
  const env = getEnv();
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const expected = getCookie(request, STATE_COOKIE);
  if (!code || !state || !expected || state !== expected) return errorJson("INVALID_OAUTH_STATE", "Invalid OAuth state.", 400);
  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: env.GOOGLE_REDIRECT_URI,
      grant_type: "authorization_code",
    }),
    signal: AbortSignal.timeout(12_000),
  });
  const token = (await tokenResponse.json().catch(() => null)) as GoogleToken | null;
  if (!tokenResponse.ok || !token?.access_token) return errorJson("OAUTH_TOKEN_FAILED", "Google sign-in failed.", 502);
  const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { authorization: `Bearer ${token.access_token}` },
    signal: AbortSignal.timeout(12_000),
  });
  const profile = (await profileResponse.json().catch(() => null)) as GoogleProfile | null;
  if (!profileResponse.ok || !profile?.sub || !profile.email || profile.email_verified === false || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(profile.email)) {
    return errorJson("OAUTH_PROFILE_FAILED", "Google profile lookup failed.", 502);
  }
  const guest = env.RATE_LIMIT_SECRET ? await guestIdentity(env, request, false) : null;
  const user = await upsertGoogleUser(env, { sub: profile.sub, email: profile.email, name: profile.name ?? null }, guest?.subjectHash ?? null);
  // Workers exposes immutable headers on Response.redirect(); construct the
  // redirect manually so the signed session and cleanup cookies can be set.
  const destination = new URL(safeReturnTo(getCookie(request, RETURN_COOKIE)), env.APP_ORIGIN);
  const response = new Response(null, { status: 302, headers: { location: destination.toString() } });
  const secure = new URL(env.APP_ORIGIN).protocol === "https:";
  response.headers.append("set-cookie", await buildSessionCookie(env, user.id));
  response.headers.append("set-cookie", serializeCookie(STATE_COOKIE, "", { maxAge: 0, httpOnly: true, secure, sameSite: "Lax", path: "/" }));
  response.headers.append("set-cookie", serializeCookie(RETURN_COOKIE, "", { maxAge: 0, httpOnly: true, secure, sameSite: "Lax", path: "/" }));
  return response;
}
