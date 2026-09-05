import { currentUser } from "@/server/auth";
import { creditBalance } from "@/server/credits";
import { getEnv } from "@/server/env";
import { errorJson, json } from "@/server/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const env = getEnv();
  const user = await currentUser(request, env);
  if (!user) return errorJson("AUTH_REQUIRED", "Sign in to view credits.", 401);
  const grants = await env.DB.prepare(
    `SELECT source, credits_total, credits_remaining, expires_at FROM credit_grants
     WHERE user_id = ?1 AND credits_remaining > 0 AND datetime(expires_at) > CURRENT_TIMESTAMP
     ORDER BY CASE source WHEN 'subscription' THEN 0 WHEN 'purchase' THEN 1 ELSE 2 END, datetime(expires_at)`,
  ).bind(user.id).all();
  return json({ balance: await creditBalance(env, user.id), grants: grants.results });
}
