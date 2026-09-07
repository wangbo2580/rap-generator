import { currentUser } from "@/server/auth";
import { reconcileCheckout } from "@/server/billing";
import { getEnv } from "@/server/env";
import { errorJson, json, readJson, safeMessage } from "@/server/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const env = getEnv();
  if (env.PAYMENT_CHECKOUT_ENABLED !== "true") return errorJson("BILLING_DISABLED", "Billing is not enabled yet.", 503);
  const user = await currentUser(request, env);
  if (!user) return errorJson("AUTH_REQUIRED", "Sign in to confirm this purchase.", 401);
  const body = await readJson<{ requestId?: string }>(request).catch(() => null);
  const requestId = body?.requestId?.trim();
  if (!requestId || requestId.length > 100) return errorJson("INVALID_REQUEST_ID", "The purchase reference is invalid.", 400);
  try {
    return json(await reconcileCheckout(env, user.id, requestId));
  } catch (error) {
    console.error("checkout reconciliation failed", { userId: user.id, requestId, code: safeMessage(error) });
    return errorJson("RECONCILIATION_FAILED", "We could not confirm the purchase yet. Your card will not be charged twice; contact support if this continues.", 502);
  }
}
