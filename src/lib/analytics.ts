import { ANALYTICS_CONSENT_KEY } from "./analytics-config";

export type EventProps = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    plausible?: (name: string, options?: { props?: EventProps }) => void;
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

const SITE_EVENTS_URL = "/api/_site/events";
const SID_STORAGE_KEY = "rg_analytics_visit_sid_v1";
const SID_IDLE_LIMIT_MS = 30 * 60 * 1000;
const SID_PATTERN = /^[0-9a-f]{16}$/;

// The site's own moment events mapped onto the plan's funnel names, so the owner's
// data view and Clarity recordings can be filtered on task_start, task_complete and checkout.
export const FUNNEL_EVENT_ALIASES: Record<string, string> = {
  tool_submit: "task_start",
  tool_result_view: "task_complete",
  checkout_start: "checkout",
};

type StoredVisitSid = { sid: string; at: number };

export function analyticsConsentGranted(storage: Pick<Storage, "getItem"> | undefined): boolean {
  if (!storage) return false;
  try {
    return storage.getItem(ANALYTICS_CONSENT_KEY) === "accepted";
  } catch {
    return false;
  }
}

// The visit's id: 16 random lowercase hex characters, kept in sessionStorage with the
// time of the tab's last event, made anew in a new tab or after 30 minutes without an
// event. Never a cookie, never localStorage, and only reached behind the consent gate above.
export function currentVisitSid(
  session: Pick<Storage, "getItem" | "setItem"> | undefined,
  now: number = Date.now(),
): string | undefined {
  if (!session) return undefined;
  try {
    let reusable: string | undefined;
    const raw = session.getItem(SID_STORAGE_KEY);
    if (raw) {
      const stored = JSON.parse(raw) as StoredVisitSid | null;
      if (
        stored &&
        typeof stored.sid === "string" &&
        SID_PATTERN.test(stored.sid) &&
        typeof stored.at === "number" &&
        now - stored.at < SID_IDLE_LIMIT_MS
      ) {
        reusable = stored.sid;
      }
    }
    const sid = reusable ?? newVisitSid();
    session.setItem(SID_STORAGE_KEY, JSON.stringify({ sid, at: now }));
    return sid;
  } catch {
    return undefined;
  }
}

function newVisitSid(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function postSiteEvent(name: string, path: string, props: EventProps, sid: string | undefined): void {
  const body = JSON.stringify({ name, path, props, sid: sid ?? "" });
  if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    navigator.sendBeacon(SITE_EVENTS_URL, new Blob([body], { type: "application/json" }));
    return;
  }
  void fetch(SITE_EVENTS_URL, { method: "POST", body, keepalive: true })
    .then((response) => response.body?.cancel())
    .catch(() => undefined);
}

function recordSiteEvent(name: string, props: EventProps): void {
  const path = window.location.pathname;
  const sid = currentVisitSid(window.sessionStorage);
  window.plausible?.(name, { props });
  window.gtag?.("event", name, props);
  window.clarity?.("event", name);
  window.clarity?.("set", "funnel_step", name);
  postSiteEvent(name, path, props, sid);
}

export function trackEvent(name: string, props: EventProps = {}): void {
  if (typeof window === "undefined" || !analyticsConsentGranted(window.localStorage)) return;
  recordSiteEvent(name, props);
  const funnelName = FUNNEL_EVENT_ALIASES[name];
  if (funnelName) recordSiteEvent(funnelName, props);
}
