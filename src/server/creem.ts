import type { AppEnv } from "./env";

function apiBase(env: AppEnv): string {
  return env.CREEM_MODE === "prod" ? "https://api.creem.io" : "https://test-api.creem.io";
}

async function requestCreem<T>(env: AppEnv, path: string, body?: Record<string, unknown>): Promise<T> {
  if (!env.CREEM_API_KEY) throw new Error("CREEM_API_KEY_MISSING");
  const response = await fetch(`${apiBase(env)}${path}`, {
    method: body ? "POST" : "GET",
    headers: { "content-type": "application/json", "x-api-key": env.CREEM_API_KEY },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(12_000),
  });
  const payload = (await response.json().catch(() => null)) as T | null;
  if (!response.ok || !payload) throw new Error(`CREEM_REQUEST_FAILED_${response.status}`);
  return payload;
}

export async function createCreemCheckout(
  env: AppEnv,
  input: { productId: string; requestId: string; userId: string; email: string; plan: "starter" | "pro_monthly" },
): Promise<{ checkoutId: string; checkoutUrl: string }> {
  const payload = await requestCreem<{ id: string; checkout_url: string }>(env, "/v1/checkouts", {
    product_id: input.productId,
    request_id: input.requestId,
    success_url: `${env.APP_ORIGIN}/billing/success?request_id=${encodeURIComponent(input.requestId)}`,
    customer: { email: input.email },
    metadata: { userId: input.userId, plan: input.plan },
  });
  const url = new URL(payload.checkout_url);
  if (url.protocol !== "https:") throw new Error("CREEM_INVALID_CHECKOUT_URL");
  return { checkoutId: payload.id, checkoutUrl: url.toString() };
}

export async function retrieveCreemCheckout(env: AppEnv, checkoutId: string): Promise<Record<string, unknown>> {
  return requestCreem<Record<string, unknown>>(env, `/v1/checkouts?checkout_id=${encodeURIComponent(checkoutId)}`);
}

export async function createCustomerPortal(env: AppEnv, customerId: string): Promise<string> {
  const payload = await requestCreem<{ customer_portal_link: string }>(env, "/v1/customers/billing", { customer_id: customerId });
  const url = new URL(payload.customer_portal_link);
  if (url.protocol !== "https:") throw new Error("CREEM_INVALID_PORTAL_URL");
  return url.toString();
}

function constantTimeHexEqual(left: string, right: string): boolean {
  if (!/^[a-f0-9]{64}$/i.test(left) || !/^[a-f0-9]{64}$/i.test(right)) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  return difference === 0;
}

export async function verifyCreemWebhook(rawBody: string, signature: string | null, secret: string): Promise<boolean> {
  if (!signature || !secret) return false;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = await crypto.subtle.sign("HMAC", key, encoder.encode(rawBody));
  const expected = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return constantTimeHexEqual(expected, signature.trim());
}
