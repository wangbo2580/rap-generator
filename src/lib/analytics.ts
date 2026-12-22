import { useEffect, useState } from "react";
import { ANALYTICS_CONSENT_KEY, productionAnalyticsEnabled } from "./analytics-config";

export type EventProps = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    __shipsiteEvents?: Array<{ name: string; path: string; at: string }>;
    plausible?: (name: string, options?: { props?: EventProps }) => void;
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

const SITE_EVENTS_URL = "/api/_site/events";
const SID_STORAGE_KEY = "rg_analytics_visit_sid_v1";
const FIRST_VISIT_STORAGE_KEY = "rg_analytics_first_visit_v1";
const SID_IDLE_LIMIT_MS = 30 * 60 * 1000;
const SID_PATTERN = /^[0-9a-f]{16}$/;

const LANDING_STORAGE_KEY = "rg_analytics_landing_v1";
const WORKER_EVENTS = new Set(["purchase", "refund", "checkout_started", "checkout_completed", "checkout_error"]);
let attemptId: string | undefined;
let consentGeneration = 0;

function safely<T>(operation: () => T): T | undefined {
  try { return operation(); } catch { return undefined; }
}

type Mode = "automatic" | "ask" | "off";
let policy: Promise<Mode> | undefined;
let mode: Mode | undefined;

export function privacySignal(): boolean {
  return mode === "off" || window.navigator?.doNotTrack === "1" ||
    !!(window.navigator as Navigator & {globalPrivacyControl?: boolean})?.globalPrivacyControl;
}

export function visitMode(): Promise<Mode> {
  return policy ??= (async (): Promise<Mode> => {
    if (privacySignal()) return "off";
    if (!productionAnalyticsEnabled()) return "ask";
    try {
      const res = await fetch("/__visit-policy", { credentials:"omit", referrerPolicy:"no-referrer",
        cache:"no-store", signal:AbortSignal.timeout(3500) });
      const payload: unknown = res.ok ? await res.json() : null;
      const decision = payload && typeof payload === "object" && "mode" in payload ? payload.mode : "ask";
      return decision === "automatic" || decision === "off" ? decision : "ask";
    } catch { return "ask"; }
  })().then(value => { mode = value; return value; });
}

export function publicVisit(): boolean {
  const loc = window.location;
  return !/^\/(account|billing|admin|api|contact|auth|checkout|orders?|share|verify)(\/|$)/i.test(loc.pathname) &&
    !Array.from(new URLSearchParams(loc.search).keys()).some(k => /token|code|session|password|auth|email|payment|checkout|order|secret/i.test(k));
}

export function canMeasure(): boolean {
  if (typeof window === "undefined" || !publicVisit() || privacySignal()) return false;
  if (productionAnalyticsEnabled() && !mode) return false;
  return safely(() => analyticsConsentGranted(window.localStorage)) === true;
}

export function canCountPage(): boolean {
  if (typeof window === "undefined" || !publicVisit() || privacySignal()) return false;
  return canMeasure() || (mode === "automatic" && safely(() => window.localStorage.getItem(ANALYTICS_CONSENT_KEY)) === null);
}

export function clearMeasurementVisit(): void {
  attemptId = undefined;
  consentGeneration += 1;
  safely(() => window.sessionStorage.removeItem(SID_STORAGE_KEY));
  safely(() => window.sessionStorage.removeItem(LANDING_STORAGE_KEY));
  safely(() => window.localStorage.removeItem(FIRST_VISIT_STORAGE_KEY));
}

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
  const queued = safely(() => window.navigator.sendBeacon?.(SITE_EVENTS_URL, new Blob([body], { type: "application/json" })));
  if (queued) return;
  void window.fetch(SITE_EVENTS_URL, {
    method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true, referrerPolicy: "no-referrer",
  }).catch(() => undefined);
}

// Only short, known measurement fields may leave the page. In particular, never
// forward a prompt, lyrics, user/project/job ID, checkout URL or error message.
const PROP_KEYS = new Set([
  "mode", "source", "tier", "format", "location", "destination", "page", "placement", "sample_id", "question",
  "entrance", "referrer", "utm_source", "returning", "retry", "reason", "probe", "moment", "offer_id", "variant",
  "plan", "plan_id", "where", "next", "outcome", "ms", "lane",
]);

function measurementProps(input: EventProps): EventProps {
  const props: EventProps = {};
  for (const [key, value] of Object.entries(input)) {
    if (!PROP_KEYS.has(key)) continue;
    if (typeof value === "boolean" || (typeof value === "number" && Number.isFinite(value))) props[key] = value;
    if (typeof value !== "string" || value.length > 200 || value.includes("@")) continue;
    if (key === "question" || /^[a-zA-Z0-9_.:/#-]+$/.test(value)) props[key] = value;
  }
  if (window.navigator?.webdriver) props.probe = 1;
  return props;
}

// The sole browser event transport. No payment rows can originate in the page.
export function trackEvent(name: string, input: EventProps = {}, eventPath?: string): void {
  if (!(name === "page_view" ? canCountPage() : canMeasure()) || WORKER_EVENTS.has(name) || !/^[a-z][a-z0-9_]{1,39}$/.test(name)) return;
  const path = eventPath ?? window.location.pathname;
  if (!path.startsWith("/") || path.startsWith("//") || path.startsWith("/admin/feedback") || /[?#@]/.test(path)) return;
  const props = measurementProps(input);
  const sid = safely(() => currentVisitSid(window.sessionStorage));
  if (sid) attemptId ??= safely(newVisitSid);
  const siteProps = sid && attemptId ? { ...props, attempt_id: attemptId } : props;
  safely(() => (window.__shipsiteEvents ??= []).push({ name, path, at: new Date().toISOString() }));
  safely(() => postSiteEvent(name, path, siteProps, sid));
  if (!productionAnalyticsEnabled()) return;
  safely(() => window.gtag?.("event", name, { ...props, page_location: window.location.origin + path, page_referrer: typeof props.referrer === "string" ? "https://" + props.referrer : "" }));
  safely(() => window.plausible?.(name, { props }));
  safely(() => window.clarity?.("event", name));
  safely(() => window.clarity?.("set", "funnel_step", name));
}

let observedPath: string | undefined;
let viewSent = false;
let entrancePending = true;

function pageViewProps(): EventProps {
  const props: EventProps = {};
  const navigationEntry = safely(() => window.performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined);
  const referrer = window.document.referrer;
  const host = referrer ? safely(() => new URL(referrer).hostname) : undefined;
  const external = Boolean(host && host !== window.location.hostname);
  if ((!referrer || external) && navigationEntry?.type !== "reload") {
    props.entrance = true;
    if (external) props.referrer = host;
    const source = new URLSearchParams(window.location.search).get("utm_source");
    if (source && /^[a-z0-9][a-z0-9_.-]{0,59}$/i.test(source)) props.utm_source = source;
    safely(() => window.sessionStorage.setItem(LANDING_STORAGE_KEY, window.location.pathname));
    const today = new Date().toISOString().slice(0, 10);
    try {
      const firstVisit = window.localStorage.getItem(FIRST_VISIT_STORAGE_KEY) ?? undefined;
      if (!firstVisit) window.localStorage.setItem(FIRST_VISIT_STORAGE_KEY, today);
      props.returning = firstVisit !== undefined && firstVisit !== today;
    } catch {
      // Storage unavailable: the entrance still stands without the returning flag.
    }
  }
  return props;
}

// Keep the current view outside React so hydration, Strict Mode and a loader
// remount cannot count it twice. A rejected view is never replayed on navigation.
export function trackPageView(restored = false): void {
  if (typeof window === "undefined") return;
  const path = window.location.pathname;
  if (path !== observedPath || restored) {
    if (observedPath !== undefined || restored) entrancePending = false;
    observedPath = path;
    viewSent = false;
  }
  if (viewSent || !canCountPage()) return;
  viewSent = true;
  const props = entrancePending ? pageViewProps() : {};
  entrancePending = false;
  trackEvent("page_view", props);
}

type TaskReason = "provider_error" | "limit" | "content_blocked" | "canceled" | "missing_asset";
type JobNext = "play" | "download" | "adjust" | "retry" | "another" | "leave";
type ToolRun = { mode: string; lane: "device" | "cloud"; started: number; path: string; generation: number };

// Each tool owns its in-memory run, not an input fingerprint. Only a real start
// can produce an outcome, and only the first subsequent action consumes a job.
export function createToolMeasurement() {
  let active: ToolRun | undefined;
  let pending: { props: EventProps; path: string; generation: number } | undefined;
  let nextRun: JobNext = "retry";
  let previousGeneration: number | undefined;

  function next(action: JobNext) {
    const job = pending;
    pending = undefined;
    if (job && job.generation === consentGeneration) trackEvent("tool_job", { ...job.props, next: action }, job.path);
  }

  function start(mode: string, lane: ToolRun["lane"]) {
    next(nextRun);
    nextRun = "retry";
    active = undefined;
    if (!canMeasure()) return;
    active = { mode, lane, started: Date.now(), path: window.location.pathname, generation: consentGeneration };
    trackEvent("task_start", { mode, retry: previousGeneration === consentGeneration ? true : undefined });
    previousGeneration = consentGeneration;
  }

  function finish(reason?: TaskReason) {
    const run = active;
    active = undefined;
    if (!run || run.generation !== consentGeneration || !canMeasure()) return;
    const { mode, lane, path, generation } = run;
    const outcome = reason === "canceled" ? "stopped" : reason ? "error" : "ok";
    pending = { path, generation, props: { lane, outcome, reason, ms: Math.max(0, Date.now() - run.started) } };
    if (reason) trackEvent("task_error", { mode, reason }, path);
    else trackEvent("task_complete", { mode }, path);
  }

  function changed(kind: "another" | "adjust") {
    if ((active || pending) && nextRun !== "another") nextRun = kind;
  }

  function dispose() {
    active = undefined;
    next("leave");
  }

  return { start, finish, changed, next, dispose };
}

export function useToolMeasurement() {
  const [tool] = useState(createToolMeasurement);
  useEffect(() => {
    const leave = () => tool.next("leave");
    const visibility = () => { if (document.visibilityState === "hidden") leave(); };
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", visibility);
      tool.dispose();
    };
  }, [tool]);
  return tool;
}
