import type { AppEnv } from "./env";
import { positiveInt } from "./env";
import { grantCredits, revokeActiveGrants } from "./credits";
import { retrieveCreemCheckout } from "./creem";
import { PAID_PLANS, type CheckoutPlan } from "@/lib/plans";

export type { CheckoutPlan } from "@/lib/plans";
export type UnknownRecord = Record<string, unknown>;

export function record(value: unknown): UnknownRecord {
  return value && typeof value === "object" && !Array.isArray(value) ? value as UnknownRecord : {};
}

export function stringValue(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export function objectId(value: unknown): string | null {
  return stringValue(value) ?? stringValue(record(value).id);
}

export function productIdForPlan(env: AppEnv, plan: CheckoutPlan): string {
  return plan === "starter" ? env.CREEM_PRODUCT_STARTER : env.CREEM_PRODUCT_PRO_MONTHLY;
}

export function planForProductId(env: AppEnv, productId: string): CheckoutPlan | null {
  if (productId === env.CREEM_PRODUCT_STARTER) return "starter";
  if (productId === env.CREEM_PRODUCT_PRO_MONTHLY) return "pro_monthly";
  return null;
}

function normalizeCreemMode(value: unknown): "test" | "prod" | null {
  const mode = stringValue(value)?.toLowerCase();
  if (mode === "prod" || mode === "production") return "prod";
  if (mode === "test" || mode === "sandbox" || mode === "local") return "test";
  return null;
}

function verifyEventMode(env: AppEnv, value: UnknownRecord): void {
  const mode = normalizeCreemMode(value.mode) ?? normalizeCreemMode(record(value.order).mode);
  const expectedMode = normalizeCreemMode(env.CREEM_MODE);
  if (!expectedMode || mode !== expectedMode) throw new Error("CREEM_MODE_MISMATCH");
}

function verifyPlanAmount(plan: CheckoutPlan, amount: unknown, currency: unknown): void {
  const expected = PAID_PLANS[plan];
  if (Number(amount) !== expected.amountMinor || stringValue(currency)?.toUpperCase() !== expected.currency) {
    throw new Error("CHECKOUT_AMOUNT_MISMATCH");
  }
}

export async function createPendingOrder(env: AppEnv, userId: string, plan: CheckoutPlan, productId: string): Promise<{ orderId: string; requestId: string }> {
  const orderId = crypto.randomUUID();
  const requestId = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO orders (id, request_id, user_id, provider, mode, plan, product_id, status)
     VALUES (?1, ?2, ?3, 'creem', ?4, ?5, ?6, 'pending')`,
  ).bind(orderId, requestId, userId, env.CREEM_MODE, plan, productId).run();
  return { orderId, requestId };
}

export async function attachCheckout(env: AppEnv, requestId: string, checkoutId: string): Promise<void> {
  await env.DB.prepare(
    `UPDATE orders SET provider_checkout_id = ?2, updated_at = CURRENT_TIMESTAMP
     WHERE request_id = ?1 AND status = 'pending'`,
  ).bind(requestId, checkoutId).run();
}

export async function markCheckoutFailed(env: AppEnv, requestId: string): Promise<void> {
  await env.DB.prepare(
    `UPDATE orders SET status = 'failed', updated_at = CURRENT_TIMESTAMP WHERE request_id = ?1 AND status = 'pending'`,
  ).bind(requestId).run();
}

export async function beginWebhook(env: AppEnv, id: string, eventType: string): Promise<boolean> {
  const result = await env.DB.prepare(
    `INSERT INTO webhook_events (id, provider, event_type, status) VALUES (?1, 'creem', ?2, 'processing')
     ON CONFLICT(id) DO UPDATE SET status = 'processing', attempts = webhook_events.attempts + 1,
       error_code = NULL, completed_at = NULL
     WHERE webhook_events.status = 'failed'`,
  ).bind(id, eventType).run();
  return result.meta.changes === 1;
}

export async function finishWebhook(env: AppEnv, id: string, errorCode?: string): Promise<void> {
  await env.DB.prepare(
    `UPDATE webhook_events SET status = ?2, error_code = ?3, completed_at = CURRENT_TIMESTAMP
     WHERE id = ?1 AND status = 'processing'`,
  ).bind(id, errorCode ? "failed" : "completed", errorCode ?? null).run();
}

export async function completeCheckout(env: AppEnv, eventObject: UnknownRecord): Promise<void> {
  verifyEventMode(env, eventObject);
  const requestId = stringValue(eventObject.request_id);
  if (!requestId) throw new Error("CHECKOUT_REQUEST_ID_MISSING");
  const order = await env.DB.prepare(
    `SELECT id, user_id, plan, product_id, status FROM orders WHERE request_id = ?1`,
  ).bind(requestId).first<{ id: string; user_id: string; plan: CheckoutPlan; product_id: string; status: string }>();
  if (!order) throw new Error("LOCAL_ORDER_NOT_FOUND");
  const metadata = record(eventObject.metadata);
  const item = Array.isArray(eventObject.items) ? record(eventObject.items[0]) : {};
  const productId = objectId(eventObject.product) ?? stringValue(item.product_id) ?? objectId(record(eventObject.order).product);
  if (stringValue(metadata.userId) !== order.user_id || stringValue(metadata.plan) !== order.plan || productId !== order.product_id) {
    throw new Error("CHECKOUT_IDENTITY_MISMATCH");
  }
  const providerOrder = record(eventObject.order);
  if (stringValue(providerOrder.status) !== "paid") throw new Error("CHECKOUT_NOT_PAID");
  verifyPlanAmount(order.plan, providerOrder.amount, providerOrder.currency);
  const subscriptionId = objectId(eventObject.subscription);
  const customerId = objectId(eventObject.customer) ?? objectId(providerOrder.customer);
  const amountMinor = Number(providerOrder.amount_paid ?? providerOrder.amount ?? 0);
  const currency = stringValue(providerOrder.currency) ?? "USD";
  const result = await env.DB.prepare(
    `UPDATE orders SET provider_checkout_id = COALESCE(?2, provider_checkout_id), provider_order_id = ?3,
       provider_subscription_id = ?4, provider_customer_id = ?5, amount_minor = ?6, currency = ?7,
       status = 'completed', completed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
     WHERE request_id = ?1 AND status = 'pending'`,
  ).bind(requestId, stringValue(eventObject.id), objectId(eventObject.order), subscriptionId, customerId,
    Number.isFinite(amountMinor) ? amountMinor : null, currency).run();
  if (result.meta.changes !== 1 && order.status !== "completed") throw new Error("CHECKOUT_NOT_APPLIED");
  if (order.plan === "starter") {
    const ttlDays = positiveInt(env.PURCHASE_CREDIT_TTL_DAYS, 365);
    const expires = new Date(Date.now() + ttlDays * 86_400_000).toISOString();
    await grantCredits(env, {
      userId: order.user_id,
      source: "purchase",
      sourceId: order.id,
      credits: positiveInt(env.STARTER_CREDITS, 600),
      expiresAt: expires,
      orderId: order.id,
    });
  }
}

export async function reconcileCheckout(
  env: AppEnv,
  userId: string,
  requestId: string,
): Promise<{ status: string; plan: CheckoutPlan }> {
  const order = await env.DB.prepare(
    `SELECT user_id, plan, status, provider_checkout_id FROM orders WHERE request_id = ?1`,
  ).bind(requestId).first<{ user_id: string; plan: CheckoutPlan; status: string; provider_checkout_id: string | null }>();
  if (!order || order.user_id !== userId) throw new Error("LOCAL_ORDER_NOT_FOUND");
  if (order.status === "completed") return { status: "completed", plan: order.plan };
  if (order.status !== "pending" || !order.provider_checkout_id) return { status: order.status, plan: order.plan };
  const checkout = record(await retrieveCreemCheckout(env, order.provider_checkout_id));
  if (stringValue(checkout.id) !== order.provider_checkout_id) throw new Error("CHECKOUT_IDENTITY_MISMATCH");
  const providerStatus = stringValue(checkout.status);
  if (providerStatus !== "completed") return { status: providerStatus ?? "pending", plan: order.plan };
  await completeCheckout(env, checkout);
  return { status: "completed", plan: order.plan };
}

async function billingUserId(env: AppEnv, value: UnknownRecord): Promise<string> {
  const metadata = record(value.metadata);
  const direct = stringValue(metadata.userId);
  if (direct) return direct;
  const subscriptionId = stringValue(value.id);
  const customerId = objectId(value.customer);
  const row = await env.DB.prepare(
    `SELECT user_id FROM orders
     WHERE (?1 IS NOT NULL AND provider_subscription_id = ?1)
        OR (?2 IS NOT NULL AND provider_customer_id = ?2)
     ORDER BY updated_at DESC LIMIT 1`,
  ).bind(subscriptionId, customerId).first<{ user_id: string }>();
  if (row?.user_id) return row.user_id;
  throw new Error("SUBSCRIPTION_USER_NOT_FOUND");
}

export async function applySubscriptionEvent(env: AppEnv, eventId: string, eventType: string, value: UnknownRecord, eventAt: string): Promise<void> {
  verifyEventMode(env, value);
  const subscriptionId = stringValue(value.id);
  if (!subscriptionId) throw new Error("SUBSCRIPTION_ID_MISSING");
  const product = objectId(value.product);
  if (!product || planForProductId(env, product) !== "pro_monthly") throw new Error("SUBSCRIPTION_PRODUCT_UNKNOWN");
  const productRecord = record(value.product);
  if (eventType === "subscription.paid") verifyPlanAmount("pro_monthly", productRecord.price, productRecord.currency);
  const userId = await billingUserId(env, value);
  const statusMap: Record<string, string> = {
    "subscription.paid": "active",
    "subscription.active": "active",
    "subscription.trialing": "trialing",
    "subscription.scheduled_cancel": "scheduled_cancel",
    "subscription.past_due": "past_due",
    "subscription.unpaid": "past_due",
    "subscription.canceled": "canceled",
    "subscription.expired": "expired",
    "subscription.paused": "paused",
  };
  const status = statusMap[eventType] ?? stringValue(value.status) ?? "active";
  const allowed = new Set(["pending", "active", "trialing", "scheduled_cancel", "past_due", "canceled", "expired", "paused", "refunded", "disputed"]);
  if (!allowed.has(status)) throw new Error("SUBSCRIPTION_STATUS_UNKNOWN");
  const periodStart = stringValue(value.current_period_start_date) ?? eventAt;
  const periodEnd = stringValue(value.current_period_end_date) ?? new Date(Date.now() + 32 * 86_400_000).toISOString();
  await env.DB.prepare(
    `INSERT INTO subscriptions
     (id, user_id, provider, provider_subscription_id, provider_customer_id, product_id, status,
      current_period_start, current_period_end, cancel_at_period_end, last_event_at)
     VALUES (?1, ?2, 'creem', ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)
     ON CONFLICT(provider_subscription_id) DO UPDATE SET
       status = excluded.status, current_period_start = excluded.current_period_start,
       current_period_end = excluded.current_period_end, cancel_at_period_end = excluded.cancel_at_period_end,
       last_event_at = excluded.last_event_at, updated_at = CURRENT_TIMESTAMP
     WHERE datetime(excluded.last_event_at) >= datetime(subscriptions.last_event_at)`,
  ).bind(crypto.randomUUID(), userId, subscriptionId, objectId(value.customer), product, status,
    periodStart, periodEnd, status === "scheduled_cancel" ? 1 : 0, eventAt).run();
  if (eventType === "subscription.paid") {
    const grantSourceId = `${subscriptionId}:${periodStart}`;
    const transactionId = objectId(value.transaction) ?? stringValue(value.last_transaction_id) ?? objectId(value.last_transaction);
    const orderId = objectId(value.order);
    const amountMinor = Number(value.amount_paid ?? record(value.transaction).amount_paid ?? record(value.transaction).amount ?? productRecord.price ?? 0);
    const currency = stringValue(value.currency) ?? stringValue(record(value.transaction).currency) ?? stringValue(productRecord.currency) ?? "USD";
    await env.DB.prepare(
      `INSERT OR IGNORE INTO subscription_payments
       (id, user_id, provider_subscription_id, provider_transaction_id, provider_order_id, grant_source_id,
        amount_minor, currency, period_start, period_end, status, paid_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, 'paid', ?11)`,
    ).bind(eventId, userId, subscriptionId, transactionId, orderId, grantSourceId,
      Number.isFinite(amountMinor) ? amountMinor : null, currency, periodStart, periodEnd, eventAt).run();
    await grantCredits(env, {
      userId,
      source: "subscription",
      sourceId: grantSourceId,
      credits: positiveInt(env.PRO_MONTHLY_CREDITS, 1200),
      expiresAt: periodEnd,
    });
  }
}

export async function applyRefundEvent(env: AppEnv, value: UnknownRecord): Promise<void> {
  const transaction = record(value.transaction);
  const transactionId = objectId(value.transaction);
  const providerOrderId = objectId(value.order) ?? objectId(transaction.order);
  const payment = await env.DB.prepare(
    `SELECT id, user_id, grant_source_id FROM subscription_payments
     WHERE (?1 IS NOT NULL AND provider_transaction_id = ?1)
        OR (?2 IS NOT NULL AND provider_order_id = ?2)
     ORDER BY paid_at DESC LIMIT 1`,
  ).bind(transactionId, providerOrderId).first<{ id: string; user_id: string; grant_source_id: string }>();
  if (payment) {
    await env.DB.prepare(
      `UPDATE subscription_payments SET status = 'refunded', refunded_at = CURRENT_TIMESTAMP
       WHERE id = ?1 AND status = 'paid'`,
    ).bind(payment.id).run();
    await revokeActiveGrants(env, {
      userId: payment.user_id,
      source: "subscription",
      sourceIdPrefix: payment.grant_source_id,
      reason: "refund",
    });
    return;
  }
  if (!providerOrderId) throw new Error("REFUND_TARGET_NOT_FOUND");
  const order = await env.DB.prepare(
    `SELECT id, user_id, plan FROM orders WHERE provider_order_id = ?1`,
  ).bind(providerOrderId).first<{ id: string; user_id: string; plan: CheckoutPlan }>();
  if (!order) throw new Error("REFUND_TARGET_NOT_FOUND");
  await env.DB.prepare(
    `UPDATE orders SET status = 'refunded', refunded_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?1 AND status = 'completed'`,
  ).bind(order.id).run();
  if (order.plan === "starter") {
    await revokeActiveGrants(env, { userId: order.user_id, source: "purchase", sourceIdPrefix: order.id, reason: "refund" });
  }
}

export async function applyDisputeEvent(env: AppEnv, value: UnknownRecord): Promise<void> {
  const transaction = record(value.transaction);
  const transactionId = objectId(value.transaction);
  const providerOrderId = objectId(value.order) ?? objectId(transaction.order);
  const payment = await env.DB.prepare(
    `SELECT id, user_id, grant_source_id, provider_subscription_id FROM subscription_payments
     WHERE (?1 IS NOT NULL AND provider_transaction_id = ?1)
        OR (?2 IS NOT NULL AND provider_order_id = ?2)
     ORDER BY paid_at DESC LIMIT 1`,
  ).bind(transactionId, providerOrderId).first<{ id: string; user_id: string; grant_source_id: string; provider_subscription_id: string }>();
  if (payment) {
    await env.DB.batch([
      env.DB.prepare(`UPDATE subscription_payments SET status = 'disputed' WHERE id = ?1 AND status = 'paid'`).bind(payment.id),
      env.DB.prepare(`UPDATE subscriptions SET status = 'disputed', updated_at = CURRENT_TIMESTAMP WHERE provider_subscription_id = ?1`).bind(payment.provider_subscription_id),
    ]);
    await revokeActiveGrants(env, { userId: payment.user_id, source: "subscription", sourceIdPrefix: payment.grant_source_id, reason: "refund" });
    return;
  }
  if (!providerOrderId) throw new Error("DISPUTE_TARGET_NOT_FOUND");
  const order = await env.DB.prepare(
    `SELECT id, user_id, plan FROM orders WHERE provider_order_id = ?1`,
  ).bind(providerOrderId).first<{ id: string; user_id: string; plan: CheckoutPlan }>();
  if (!order) throw new Error("DISPUTE_TARGET_NOT_FOUND");
  await env.DB.prepare(
    `UPDATE orders SET status = 'disputed', updated_at = CURRENT_TIMESTAMP WHERE id = ?1 AND status = 'completed'`,
  ).bind(order.id).run();
  if (order.plan === "starter") {
    await revokeActiveGrants(env, { userId: order.user_id, source: "purchase", sourceIdPrefix: order.id, reason: "refund" });
  }
}
