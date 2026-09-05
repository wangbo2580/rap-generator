import { currentUser } from "@/server/auth";
import { getEnv } from "@/server/env";
import { errorJson, json } from "@/server/http";

export const dynamic = "force-dynamic";

export async function DELETE(request: Request): Promise<Response> {
  const env = getEnv();
  const user = await currentUser(request, env);
  if (!user) return errorJson("AUTH_REQUIRED", "Sign in to close this account.", 401);
  const active = await env.DB.prepare(
    `SELECT id FROM subscriptions WHERE user_id = ?1 AND status IN ('active', 'trialing', 'scheduled_cancel', 'past_due') LIMIT 1`,
  ).bind(user.id).first();
  if (active) return errorJson("ACTIVE_SUBSCRIPTION", "Cancel the active subscription before closing the account.", 409);
  await env.DB.prepare(
    `UPDATE users SET status = 'deletion_pending', deletion_requested_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?1 AND status = 'active'`,
  ).bind(user.id).run();
  return json({ ok: true, deletionWindowDays: 30 });
}
