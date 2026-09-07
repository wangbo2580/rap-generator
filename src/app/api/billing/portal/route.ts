import { currentUser } from "@/server/auth";
import { createCustomerPortal } from "@/server/creem";
import { getEnv } from "@/server/env";
import { errorJson, json } from "@/server/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const env = getEnv();
  const user = await currentUser(request, env);
  if (!user) return errorJson("AUTH_REQUIRED", "Sign in to manage billing.", 401);
  if (env.PAYMENT_CHECKOUT_ENABLED !== "true") return errorJson("BILLING_DISABLED", "Billing is not enabled yet.", 503);
  const row = await env.DB.prepare(
    `SELECT provider_customer_id FROM (
       SELECT provider_customer_id, updated_at FROM subscriptions WHERE user_id = ?1 AND provider_customer_id IS NOT NULL
       UNION ALL
       SELECT provider_customer_id, updated_at FROM orders WHERE user_id = ?1 AND provider_customer_id IS NOT NULL
     ) ORDER BY updated_at DESC LIMIT 1`,
  ).bind(user.id).first<{ provider_customer_id: string }>();
  if (!row) return errorJson("CUSTOMER_NOT_FOUND", "No billing profile was found.", 404);
  try {
    return json({ portalUrl: await createCustomerPortal(env, row.provider_customer_id) });
  } catch (error) {
    console.error("billing portal failed", { userId: user.id, error });
    return errorJson("PORTAL_FAILED", "Billing portal could not be opened.", 502);
  }
}
