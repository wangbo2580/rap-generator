import { getEnv, type AppEnv } from "@/server/env";
import { errorJson, json, readJson, safeMessage } from "@/server/http";
import { recordSiteEvent, type SiteEventInput } from "@/server/site-events";

export const dynamic = "force-dynamic";

const REFUSALS: Record<string, { status: number; message: string }> = {
  PAYLOAD_TOO_LARGE: { status: 413, message: "The event payload is too large." },
  SITE_EVENT_NAME: { status: 400, message: "The event name is invalid." },
  SITE_EVENT_FORBIDDEN: { status: 400, message: "Only the Worker billing code may write this event." },
  SITE_EVENT_PATH: { status: 400, message: "The event path is invalid." },
  SITE_EVENT_PROPS: { status: 400, message: "The event props must be a small flat object of short values." },
  SITE_EVENT_SID: { status: 400, message: "The event sid must be 16 lowercase hex characters." },
  SITE_EVENT_RATE_LIMIT: { status: 429, message: "Too many events from this visitor; slow down." },
};

// Owner-accounts plan "Events": every browser-relayed site event (page_view and the
// key events fired at the moment each happens) is persisted through the one helper
// recordSiteEvent. The Worker-only billing names (purchase, refund, checkout_started,
// checkout_completed) are refused with a 400 and store nothing.
export async function POST(request: Request): Promise<Response> {
  const env = getEnv();
  return handleSiteEventPost(request, env);
}

export async function handleSiteEventPost(request: Request, env: AppEnv): Promise<Response> {
  try {
    const body = await readJson<SiteEventInput>(request, 4000);
    if (!body || typeof body !== "object" || Array.isArray(body)) return errorJson("INVALID_JSON", "Send a JSON site event.", 400);
    const recorded = await recordSiteEvent(env, request, body);
    return json({ ok: true, id: recorded.id });
  } catch (error) {
    const code = safeMessage(error);
    const refusal = REFUSALS[code];
    if (refusal) return errorJson(code, refusal.message, refusal.status);
    console.error("site event record failed", { code });
    return errorJson("SITE_EVENT_SAVE_FAILED", "The event could not be recorded.", 500);
  }
}
