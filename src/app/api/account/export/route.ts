import { currentUser } from "@/server/auth";
import { getEnv } from "@/server/env";
import { errorJson, json } from "@/server/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const env = getEnv();
  const user = await currentUser(request, env);
  if (!user) return errorJson("AUTH_REQUIRED", "Sign in to export account data.", 401);
  const [projects, versions, generations, orders, subscriptions, subscriptionPayments, consents, feedback] = await Promise.all([
    env.DB.prepare(`SELECT id, mode, title, brief_json, safety_state, status, created_at, updated_at FROM lyrics_projects WHERE user_id = ?1`).bind(user.id).all(),
    env.DB.prepare(`SELECT id, project_id, source, lyrics_text, structure_json, provider, model, created_at FROM lyrics_versions WHERE project_id IN (SELECT id FROM lyrics_projects WHERE user_id = ?1)`).bind(user.id).all(),
    env.DB.prepare(`SELECT id, project_id, usage_tier, estimated_credits, settled_credits, status, provider, model, license_tier, created_at, completed_at FROM generations WHERE user_id = ?1`).bind(user.id).all(),
    env.DB.prepare(`SELECT id, plan, amount_minor, currency, status, created_at, completed_at, refunded_at FROM orders WHERE user_id = ?1`).bind(user.id).all(),
    env.DB.prepare(`SELECT id, status, current_period_start, current_period_end, cancel_at_period_end, created_at FROM subscriptions WHERE user_id = ?1`).bind(user.id).all(),
    env.DB.prepare(`SELECT id, amount_minor, currency, period_start, period_end, status, paid_at, refunded_at FROM subscription_payments WHERE user_id = ?1`).bind(user.id).all(),
    env.DB.prepare(`SELECT analytics, marketing, policy_version, created_at, expires_at FROM consent_records WHERE user_id = ?1`).bind(user.id).all(),
    env.DB.prepare(`SELECT id, category, message, reason, usage_frequency, value_signal, follow_up_consent, reply_email, source, page_path, plan, status, created_at, updated_at FROM feedback_submissions WHERE user_id = ?1`).bind(user.id).all(),
  ]);
  return json({ exportedAt: new Date().toISOString(), account: { id: user.id, email: user.email, name: user.name }, projects: projects.results, versions: versions.results, generations: generations.results, orders: orders.results, subscriptions: subscriptions.results, subscriptionPayments: subscriptionPayments.results, consents: consents.results, feedback: feedback.results });
}
