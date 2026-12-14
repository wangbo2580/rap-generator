import siteConfig from "../../lib/site-config.json";
import type { AppEnv } from "./env";
import { clientIp, safeMessage, sha256Hex } from "./http";

// Owner-accounts plan "Events": the site's one measurement record.
//
// The browser kit fires the plan's events at the moment each happens — page_view,
// task_start, task_complete, task_error, export, paywall_shown, cta_click,
// upgrade_clicked, tool_job and first_paid_use — and POSTs them to /api/_site/events,
// which persists every one through recordSiteEvent with an "evt_" + 16 lowercase hex
// id. Only the Worker's own billing code writes purchase, refund, checkout_started
// and checkout_completed, straight into shipsite_events with an "evs_" id through
// recordWorkerOwnedEvent; the public route refuses those four names with a 400,
// because a payment the page reported is no payment. Event deletion is separate
// from ingestion and requires explicit owner consent.

export const SITE_EVENT_NAME = /^[a-z][a-z0-9_]{1,39}$/;
export const SITE_EVENT_SID = /^[0-9a-f]{16}$/;
export const WORKER_ONLY_EVENT_NAMES = ["purchase", "refund", "checkout_started", "checkout_completed", "checkout_error"] as const;

export type WorkerOnlyEventName = (typeof WORKER_ONLY_EVENT_NAMES)[number];

export type SiteEventInput = {
  name?: unknown;
  path?: unknown;
  props?: unknown;
  sid?: unknown;
};

export type ValidSiteEvent = {
  name: string;
  path: string;
  propsJson: string;
  sid: string;
};

const MAX_PROPS_ENTRIES = 16;
const MAX_PROPS_STRING_CHARS = 200;
const MAX_PROPS_JSON_CHARS = 2000;
const SITE_EVENTS_PER_HOUR = 240;
const RATE_LIMIT_RETENTION_DAYS = 7;

// An absent analytics mode means aggregate measurement. Never trust a browser
// supplying an identifier to opt the site into session measurement.
const SESSION_MEASUREMENT =
  (siteConfig as { runtimePrivacy?: { analytics?: string } }).runtimePrivacy?.analytics === "session";
const SESSION_ONLY_PROPS = new Set([
  "attempt_id", "ref", "sfr", "checkout_ref", "shipsite_ref", "landing", "returning",
]);

function storedPropsJson(props: Record<string, unknown>, sid: string): string {
  const kept: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    // Visit IDs belong only in the dedicated column, never in the props blob.
    if (key === "sid" || key === "shipsite_sid" || key === "checkout_id") continue;
    if (!sid && SESSION_ONLY_PROPS.has(key)) continue;
    kept[key] = value;
  }
  return JSON.stringify(kept);
}

function refuse(code: string): never {
  throw new Error(code);
}

export function validateSiteEventInput(input: SiteEventInput): ValidSiteEvent {
  const name = input?.name;
  if (typeof name !== "string" || !SITE_EVENT_NAME.test(name)) refuse("SITE_EVENT_NAME");
  if ((WORKER_ONLY_EVENT_NAMES as readonly string[]).includes(name)) refuse("SITE_EVENT_FORBIDDEN");
  const path = input.path;
  if (typeof path !== "string" || !path.startsWith("/") || path.startsWith("//") || path.length > 300) {
    refuse("SITE_EVENT_PATH");
  }
  const props = input.props == null ? {} : input.props;
  if (typeof props !== "object" || Array.isArray(props)) refuse("SITE_EVENT_PROPS");
  const entries = Object.entries(props as Record<string, unknown>);
  if (entries.length > MAX_PROPS_ENTRIES) refuse("SITE_EVENT_PROPS");
  for (const [key, value] of entries) {
    if (!/^[a-z][a-z0-9_]{0,39}$/.test(key)) refuse("SITE_EVENT_PROPS");
    if (value !== null && typeof value !== "string" && typeof value !== "number" && typeof value !== "boolean") {
      refuse("SITE_EVENT_PROPS");
    }
    if (typeof value === "string" && value.length > MAX_PROPS_STRING_CHARS) refuse("SITE_EVENT_PROPS");
    if (typeof value === "number" && !Number.isFinite(value)) refuse("SITE_EVENT_PROPS");
  }
  const propsJson = JSON.stringify(props as Record<string, unknown>);
  if (propsJson.length > MAX_PROPS_JSON_CHARS) refuse("SITE_EVENT_PROPS");
  const suppliedSid = input.sid == null ? "" : input.sid;
  if (typeof suppliedSid !== "string" || (suppliedSid !== "" && !SITE_EVENT_SID.test(suppliedSid))) {
    refuse("SITE_EVENT_SID");
  }
  const sid = SESSION_MEASUREMENT ? suppliedSid : "";
  const browserProps = { ...(props as Record<string, unknown>) };
  // Order references are derived by the Worker, never supplied by a browser.
  delete browserProps.order_id;
  return { name, path, propsJson: storedPropsJson(browserProps, sid), sid };
}

export function siteEventId(prefix: "evt" | "evs"): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  let hex = "";
  for (const byte of bytes) hex += byte.toString(16).padStart(2, "0");
  return `${prefix}_${hex}`;
}

function isWorkerOnlyEventName(name: string): name is WorkerOnlyEventName {
  return (WORKER_ONLY_EVENT_NAMES as readonly string[]).includes(name);
}

// Single writer for the Worker-owned billing funnel events: the checkout route
// writes checkout_started once its provider checkout is made, and the signature-
// verified payment webhook writes checkout_completed, purchase and refund. The
// public event route never reaches this function.
export async function recordWorkerOwnedEvent(
  env: AppEnv,
  name: WorkerOnlyEventName,
  props: Record<string, unknown>,
  options?: { path?: string; sid?: string },
): Promise<{ id: string }> {
  if (!isWorkerOnlyEventName(name)) refuse("SITE_EVENT_NAME");
  const candidatePath = options?.path;
  const path =
    typeof candidatePath === "string" && candidatePath.startsWith("/") && !candidatePath.startsWith("//") && candidatePath.length <= 300
      ? candidatePath
      : "/";
  const safeProps: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props ?? {})) {
    if (value === null || typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
      safeProps[key] = value;
    }
  }
  const id = siteEventId("evs");
  const sid = SESSION_MEASUREMENT && options?.sid && SITE_EVENT_SID.test(options.sid) ? options.sid : "";
  await env.DB.prepare(
    "INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
  ).bind(id, name, path, storedPropsJson(safeProps, sid), new Date().toISOString(), sid).run();
  return { id };
}

async function claimHourlyEventQuota(env: AppEnv, subjectKey: string): Promise<boolean> {
  const row = await env.DB.prepare(
    `INSERT INTO site_event_rate_limits (subject_key, window_start, count)
     VALUES (?1, strftime('%Y-%m-%dT%H:00:00Z', 'now'), 1)
     ON CONFLICT(subject_key, window_start) DO UPDATE SET count = count + 1, updated_at = CURRENT_TIMESTAMP
     WHERE count < ?2 RETURNING count`,
  ).bind(subjectKey, SITE_EVENTS_PER_HOUR).first<{ count: number }>();
  return Boolean(row);
}

// Rate limit per visitor: QA's x-shipsite-qa-visit header when present, else the
// client IP (hashed; events are anonymous counts and need no identity).
async function eventVisitorKey(request: Request): Promise<string> {
  const qaVisit = request.headers.get("x-shipsite-qa-visit")?.trim();
  if (qaVisit && /^[A-Za-z0-9_.:-]{1,80}$/.test(qaVisit)) return `site_event:visit:${qaVisit}`;
  return `site_event:ip:${await sha256Hex(clientIp(request))}`;
}

// Keep the existing maintenance entrypoint, but expire only temporary quota
// counters. Historical event rows must not be deleted by routine ingestion.
export async function purgeExpiredSiteEvents(env: AppEnv): Promise<void> {
  const quotaCutoff = `${new Date(Date.now() - RATE_LIMIT_RETENTION_DAYS * 86400000).toISOString().slice(0, 13)}:00:00Z`;
  await env.DB.prepare("DELETE FROM site_event_rate_limits WHERE window_start < ?1").bind(quotaCutoff).run();
}

// The one helper every browser-relayed event flows through: validate, claim the
// hourly per-visitor quota (fail-open if the quota check itself errors), persist
// with the Worker's ISO time, then expire old quota counters.
export async function recordSiteEvent(env: AppEnv, request: Request, input: SiteEventInput): Promise<{ id: string }> {
  const event = validateSiteEventInput(input);
  try {
    if (!(await claimHourlyEventQuota(env, await eventVisitorKey(request)))) refuse("SITE_EVENT_RATE_LIMIT");
  } catch (error) {
    if (safeMessage(error) === "SITE_EVENT_RATE_LIMIT") throw error;
    console.error("site event quota check failed", { code: safeMessage(error) });
  }
  const id = siteEventId("evt");
  await env.DB.prepare(
    "INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
  ).bind(id, event.name, event.path, event.propsJson, new Date().toISOString(), event.sid).run();
  try {
    await purgeExpiredSiteEvents(env);
  } catch (error) {
    console.error("site event quota cleanup failed", { code: safeMessage(error) });
  }
  return { id };
}
