import { RETURN_COOKIE, STATE_COOKIE, safeReturnTo } from "@/server/auth";
import { serializeCookie } from "@/server/cookies";
import { getEnv } from "@/server/env";
import { errorJson } from "@/server/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const env = getEnv();
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_REDIRECT_URI) return errorJson("AUTH_NOT_CONFIGURED", "Google sign-in is not configured.", 503);
  const state = crypto.randomUUID();
  const returnTo = safeReturnTo(new URL(request.url).searchParams.get("returnTo"));
  const secure = new URL(env.APP_ORIGIN).protocol === "https:";
  const auth = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  auth.searchParams.set("client_id", env.GOOGLE_CLIENT_ID);
  auth.searchParams.set("redirect_uri", env.GOOGLE_REDIRECT_URI);
  auth.searchParams.set("response_type", "code");
  auth.searchParams.set("scope", "openid email profile");
  auth.searchParams.set("state", state);
  auth.searchParams.set("prompt", "select_account");
  // Response.redirect() has immutable headers in the Workers runtime, so it
  // cannot carry the OAuth state cookies we must append below.
  const response = new Response(null, { status: 302, headers: { location: auth.toString() } });
  response.headers.append("set-cookie", serializeCookie(STATE_COOKIE, state, { maxAge: 600, httpOnly: true, secure, sameSite: "Lax", path: "/" }));
  response.headers.append("set-cookie", serializeCookie(RETURN_COOKIE, returnTo, { maxAge: 600, httpOnly: true, secure, sameSite: "Lax", path: "/" }));
  return response;
}
