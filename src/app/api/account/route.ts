import { currentUser } from "@/server/auth";
import { creditBalance } from "@/server/credits";
import { getEnv } from "@/server/env";
import { errorJson, json } from "@/server/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const env = getEnv();
  const user = await currentUser(request, env);
  if (!user) return json({ user: null });
  const [balance, subscription, billingProfile, recentGenerations] = await Promise.all([
    creditBalance(env, user.id),
    env.DB.prepare(
      `SELECT status, current_period_end, cancel_at_period_end
       FROM subscriptions WHERE user_id = ?1 ORDER BY updated_at DESC LIMIT 1`,
    ).bind(user.id).first<{ status: string; current_period_end: string | null; cancel_at_period_end: 0 | 1 }>(),
    env.DB.prepare(
      `SELECT provider_customer_id FROM (
         SELECT provider_customer_id, updated_at FROM subscriptions WHERE user_id = ?1 AND provider_customer_id IS NOT NULL
         UNION ALL
         SELECT provider_customer_id, updated_at FROM orders WHERE user_id = ?1 AND provider_customer_id IS NOT NULL
       ) ORDER BY updated_at DESC LIMIT 1`,
    ).bind(user.id).first<{ provider_customer_id: string }>(),
    env.DB.prepare(
      `SELECT id, status, created_at, completed_at FROM generations
       WHERE user_id = ?1 ORDER BY created_at DESC LIMIT 5`,
    ).bind(user.id).all<{ id: string; status: string; created_at: string; completed_at: string | null }>(),
  ]);
  return json({
    user: { email: user.email, name: user.name, credits: balance },
    subscription: subscription ? {
      status: subscription.status,
      currentPeriodEnd: subscription.current_period_end,
      cancelAtPeriodEnd: Boolean(subscription.cancel_at_period_end),
    } : null,
    hasBillingProfile: Boolean(billingProfile?.provider_customer_id),
    checkoutEnabled: env.PAYMENT_CHECKOUT_ENABLED === "true",
    recentGenerations: recentGenerations.results.map((item) => ({
      id: item.id,
      status: item.status,
      createdAt: item.created_at,
      completedAt: item.completed_at,
    })),
  });
}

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
