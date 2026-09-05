import { applyRefundEvent, applySubscriptionEvent, beginWebhook, completeCheckout, finishWebhook, record, type UnknownRecord } from "@/server/billing";
import { verifyCreemWebhook } from "@/server/creem";
import { getEnv } from "@/server/env";
import { errorJson, json, safeMessage } from "@/server/http";

export const dynamic = "force-dynamic";

type Event = { id?: string; eventType?: string; created_at?: number | string; object?: unknown };

function eventTime(event: Event): string {
  if (typeof event.created_at === "string" && !Number.isNaN(Date.parse(event.created_at))) return new Date(event.created_at).toISOString();
  if (typeof event.created_at === "number") return new Date(event.created_at < 10_000_000_000 ? event.created_at * 1000 : event.created_at).toISOString();
  return new Date().toISOString();
}

async function processEvent(env: ReturnType<typeof getEnv>, event: Event, object: UnknownRecord): Promise<void> {
  if (event.eventType === "checkout.completed") return completeCheckout(env, object);
  if (event.eventType?.startsWith("subscription.")) return applySubscriptionEvent(env, event.id!, event.eventType, object, eventTime(event));
  if (event.eventType === "refund.created") return applyRefundEvent(env, object);
  if (event.eventType === "dispute.created") {
    const orderId = typeof record(object.order).id === "string" ? record(object.order).id as string : null;
    if (orderId) await env.DB.prepare(`UPDATE orders SET status = 'disputed', updated_at = CURRENT_TIMESTAMP WHERE provider_order_id = ?1`).bind(orderId).run();
  }
}

export async function POST(request: Request): Promise<Response> {
  const env = getEnv();
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(declared) && declared > 1_000_000) return errorJson("PAYLOAD_TOO_LARGE", "Webhook payload is too large.", 413);
  const raw = await request.text();
  if (raw.length > 1_000_000) return errorJson("PAYLOAD_TOO_LARGE", "Webhook payload is too large.", 413);
  if (!await verifyCreemWebhook(raw, request.headers.get("creem-signature"), env.CREEM_WEBHOOK_SECRET).catch(() => false)) {
    return errorJson("INVALID_SIGNATURE", "Invalid webhook signature.", 401);
  }
  let event: Event;
  try { event = JSON.parse(raw) as Event; } catch { return errorJson("INVALID_EVENT", "Invalid webhook event.", 400); }
  if (!event.id || !event.eventType || !event.object) return errorJson("INVALID_EVENT", "Invalid webhook event.", 400);
  if (!await beginWebhook(env, event.id, event.eventType)) return json({ ok: true, duplicate: true });
  try {
    await processEvent(env, event, record(event.object));
    await finishWebhook(env, event.id);
    return json({ ok: true });
  } catch (error) {
    const code = safeMessage(error);
    await finishWebhook(env, event.id, code);
    console.error("creem webhook failed", { eventId: event.id, eventType: event.eventType, code });
    return errorJson("WEBHOOK_PROCESSING_FAILED", "Webhook processing failed.", 500);
  }
}
