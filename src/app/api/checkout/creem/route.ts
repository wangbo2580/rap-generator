import { currentUser } from "@/server/auth";
import { attachCheckout, createPendingOrder, markCheckoutFailed, productIdForPlan, type CheckoutPlan } from "@/server/billing";
import { createCreemCheckout } from "@/server/creem";
import { getEnv } from "@/server/env";
import { errorJson, json, readJson } from "@/server/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const env = getEnv();
  if (env.PAYMENT_CHECKOUT_ENABLED !== "true") return errorJson("CHECKOUT_DISABLED", "Checkout is being connected and is not available yet.", 503);
  const user = await currentUser(request, env);
  if (!user) return errorJson("AUTH_REQUIRED", "Sign in before checkout.", 401);
  const body = await readJson<{ plan?: CheckoutPlan }>(request).catch(() => null);
  const plan = body?.plan;
  if (!plan || !["starter", "pro_monthly"].includes(plan)) return errorJson("UNKNOWN_PLAN", "Choose Starter or Pro Monthly.", 400);
  const productId = productIdForPlan(env, plan);
  if (!productId || productId.startsWith("PLACEHOLDER")) return errorJson("CREEM_NOT_CONFIGURED", "Creem Test Mode is not configured.", 503);
  const pending = await createPendingOrder(env, user.id, plan, productId);
  try {
    const checkout = await createCreemCheckout(env, { productId, requestId: pending.requestId, userId: user.id, email: user.email, plan });
    await attachCheckout(env, pending.requestId, checkout.checkoutId);
    return json({ checkoutUrl: checkout.checkoutUrl });
  } catch (error) {
    await markCheckoutFailed(env, pending.requestId);
    console.error("creem checkout failed", { requestId: pending.requestId, error });
    return errorJson("CHECKOUT_FAILED", "Checkout could not be started.", 502);
  }
}
