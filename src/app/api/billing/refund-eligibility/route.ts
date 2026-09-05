import { currentUser } from "@/server/auth";
import { getEnv } from "@/server/env";
import { errorJson, json } from "@/server/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const env = getEnv();
  const user = await currentUser(request, env);
  if (!user) return errorJson("AUTH_REQUIRED", "Sign in to check refund eligibility.", 401);
  const order = await env.DB.prepare(
    `SELECT id, plan, completed_at, provider_subscription_id FROM orders
     WHERE user_id = ?1 AND status = 'completed' ORDER BY completed_at DESC LIMIT 1`,
  ).bind(user.id).first<{ id: string; plan: "starter" | "pro_monthly"; completed_at: string; provider_subscription_id: string | null }>();
  const payment = await env.DB.prepare(
    `SELECT id, provider_subscription_id, grant_source_id, paid_at,
       (SELECT COUNT(*) FROM subscription_payments prior
        WHERE prior.provider_subscription_id = subscription_payments.provider_subscription_id
          AND datetime(prior.paid_at) < datetime(subscription_payments.paid_at)) AS prior_payments
     FROM subscription_payments WHERE user_id = ?1 AND status = 'paid'
     ORDER BY paid_at DESC LIMIT 1`,
  ).bind(user.id).first<{ id: string; provider_subscription_id: string; grant_source_id: string; paid_at: string; prior_payments: number }>();
  if (!order && !payment) return json({ eligible: false, reason: "NO_COMPLETED_PURCHASE" });
  if (payment && (!order || new Date(payment.paid_at).getTime() > new Date(order.completed_at).getTime())) {
    const ageHours = Math.max(0, (Date.now() - new Date(payment.paid_at).getTime()) / 3_600_000);
    const grant = await env.DB.prepare(
      `SELECT credits_total AS total, credits_remaining AS remaining FROM credit_grants
       WHERE user_id = ?1 AND source = 'subscription' AND source_id = ?2`,
    ).bind(user.id, payment.grant_source_id).first<{ total: number; remaining: number }>();
    const unused = Number(grant?.total ?? 0) > 0 && Number(grant?.total ?? 0) === Number(grant?.remaining ?? 0);
    const windowHours = Number(payment.prior_payments) === 0 ? 7 * 24 : 48;
    return json({ eligible: unused && ageHours <= windowHours, reason: unused ? (ageHours <= windowHours ? "ELIGIBLE" : "WINDOW_EXPIRED") : "CREDITS_USED", windowHours, purchaseType: Number(payment.prior_payments) === 0 ? "FIRST_SUBSCRIPTION_PAYMENT" : "RENEWAL" });
  }
  if (!order) return json({ eligible: false, reason: "NO_COMPLETED_PURCHASE" });
  const ageHours = Math.max(0, (Date.now() - new Date(order.completed_at).getTime()) / 3_600_000);
  const grant = await env.DB.prepare(
    `SELECT COALESCE(SUM(credits_total), 0) AS total, COALESCE(SUM(credits_remaining), 0) AS remaining
     FROM credit_grants WHERE user_id = ?1 AND source = 'purchase' AND source_id = ?2`,
  ).bind(user.id, order.id).first<{ total: number; remaining: number }>();
  const unused = Number(grant?.total ?? 0) > 0 && Number(grant?.total ?? 0) === Number(grant?.remaining ?? 0);
  const windowHours = 7 * 24;
  return json({ eligible: unused && ageHours <= windowHours, reason: unused ? (ageHours <= windowHours ? "ELIGIBLE" : "WINDOW_EXPIRED") : "CREDITS_USED", windowHours, purchaseType: "STARTER_PACK" });
}
