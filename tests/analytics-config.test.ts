import assert from "node:assert/strict";
import test from "node:test";

import { ANALYTICS_CONFIG, ANALYTICS_CONSENT_KEY, analyticsTags, resolveClarityId } from "../src/lib/analytics-config";
import { analyticsConsentGranted, clearMeasurementVisit, createToolMeasurement, currentVisitSid, trackEvent, trackPageView, type EventProps } from "../src/lib/analytics";

test("production analytics identifiers and Shipsolo Plausible source stay explicit", () => {
  assert.equal(ANALYTICS_CONFIG.analyticsTags, analyticsTags);
  assert.equal(ANALYTICS_CONFIG.ga4Id, "G-VWYBYWFJFN");
  assert.equal(analyticsTags.gtm, "GTM-PTT264R5");
  assert.equal(analyticsTags.cloudflare, "8ff062e0a0114a23813cc776b3cad9da");
  assert.equal(ANALYTICS_CONFIG.plausibleDomain, "rapgenerator.tools");
  assert.equal(ANALYTICS_CONFIG.plausibleScriptSrc, "https://plausible.shipsolo.io/js/script.js");
  assert.equal(ANALYTICS_CONSENT_KEY, "rg_analytics_consent_v1");
});

test("clarity project id defaults to zqlw6pmg9z and honors an env override", () => {
  assert.equal(resolveClarityId(undefined), "zqlw6pmg9z");
  assert.equal(resolveClarityId(""), "zqlw6pmg9z");
  assert.equal(resolveClarityId("custom-clarity-id"), "custom-clarity-id");
  assert.equal(ANALYTICS_CONFIG.clarityId, resolveClarityId(process.env.NEXT_PUBLIC_CLARITY_ID));
  assert.match(ANALYTICS_CONFIG.clarityId, /^[a-z0-9]+$/);
});

test("analytics events remain disabled unless consent is explicitly accepted", () => {
  assert.equal(analyticsConsentGranted(undefined), false);
  assert.equal(analyticsConsentGranted({ getItem: () => null }), false);
  assert.equal(analyticsConsentGranted({ getItem: () => "rejected" }), false);
  assert.equal(analyticsConsentGranted({ getItem: () => "accepted" }), true);
  assert.equal(analyticsConsentGranted({ getItem: () => { throw new Error("storage unavailable"); } }), false);
});

test("one consented page view per navigation, and only actual tool outcomes reach the events endpoint", () => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const local = new Map<string, string>();
  const session = new Map<string, string>();
  const storage = (store: Map<string, string>) => ({
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => { store.set(key, value); },
    removeItem: (key: string) => { store.delete(key); },
  });
  const events: Array<{ name: string; path: string; props: EventProps; sid: string }> = [];
  const requests: Array<{ url: string; method?: string; keepalive?: boolean }> = [];
  const location = { pathname: "/", hostname: "preview.invalid", search: "?utm_source=chatgpt.com&request_id=secret" };
  const browser = {
    location, localStorage: storage(local), sessionStorage: storage(session),
    document: { referrer: "https://example.org/private?email=private@example.org" },
    performance: { getEntriesByType: () => [{ type: "navigate" }] },
    navigator: { sendBeacon: () => false },
    __shipsiteEvents: [] as Array<{ name: string; path: string; at: string }>,
    fetch: async (url: string, init: RequestInit) => {
      requests.push({ url, method: init.method, keepalive: init.keepalive });
      events.push(JSON.parse(String(init.body)));
      return new Response(null, { status: 204 });
    },
  };
  Object.defineProperty(globalThis, "window", { configurable: true, value: browser });
  try {
    trackPageView();
    trackEvent("task_start");
    assert.equal(events.length, 0);
    assert.equal(session.size, 0);
    local.set(ANALYTICS_CONSENT_KEY, "accepted");
    trackPageView();
    trackPageView();
    trackPageView();
    assert.deepEqual(events.map((event) => event.name), ["page_view"]);
    assert.equal(events[0].props.entrance, true);
    assert.equal(events[0].props.referrer, "example.org");
    assert.equal(events[0].props.utm_source, "chatgpt.com");
    assert.equal(events[0].props.returning, false);
    assert.match(events[0].sid, /^[0-9a-f]{16}$/);
    assert.match(String(events[0].props.attempt_id), /^[0-9a-f]{16}$/);
    location.pathname = "/pricing";
    trackPageView();
    trackPageView();
    location.pathname = "/";
    trackPageView();
    assert.deepEqual(events.map((event) => event.path), ["/", "/pricing", "/"]);
    assert.equal(events[1].props.entrance, undefined);
    assert.equal(events[2].props.utm_source, undefined);
    assert.equal(events[2].sid, events[0].sid);
    const tool = createToolMeasurement();
    tool.finish();
    tool.next("play");
    assert.equal(events.length, 3);
    tool.start("rap", "cloud");
    assert.equal(events.at(-1)?.name, "task_start");
    assert.equal(events.at(-1)?.props.retry, undefined);
    tool.finish("provider_error");
    tool.finish();
    assert.equal(events.at(-1)?.name, "task_error");
    assert.equal(events.at(-1)?.props.reason, "provider_error");
    tool.start("rap", "cloud");
    assert.equal(events.at(-2)?.name, "tool_job");
    assert.equal(events.at(-2)?.props.next, "retry");
    assert.equal(events.at(-1)?.props.retry, true);
    tool.finish();
    tool.next("download");
    tool.next("leave");
    assert.deepEqual(events.slice(3).map((event) => event.name), ["task_start", "task_error", "tool_job", "task_start", "task_complete", "tool_job"]);
    assert.equal(events.at(-1)?.props.next, "download");
    assert.equal(events.at(-1)?.props.outcome, "ok");
    trackEvent("export", { format: "mp3", lyrics: "secret", projectId: "private", email: "private@example.org" });
    assert.equal(events.at(-1)?.props.format, "mp3");
    assert.doesNotMatch(JSON.stringify(events), /secret|private|request_id/);
    const beforeForbidden = events.length;
    for (const name of ["purchase", "refund", "checkout_started", "checkout_completed"]) trackEvent(name);
    assert.equal(events.length, beforeForbidden);
    assert.equal(browser.__shipsiteEvents.length, events.length);
    assert.ok(requests.every(({ url, method, keepalive }) => url === "/api/_site/events" && method === "POST" && keepalive));
    assert.ok(events.every((event) => event.props.attempt_id === events[0].props.attempt_id));
    browser.navigator.sendBeacon = () => true;
    trackEvent("cta_click", { moment: "page", offer_id: "starter" });
    assert.equal(requests.length, beforeForbidden, "a queued beacon must not also send a fetch");
    browser.navigator.sendBeacon = () => { throw new Error("beacon blocked"); };
    trackEvent("export", { format: "mp3" });
    assert.equal(requests.length, beforeForbidden + 1);
    local.set(ANALYTICS_CONSENT_KEY, "rejected");
    clearMeasurementVisit();
    assert.equal(session.size, 0);
    trackEvent("export");
    location.pathname = "/account";
    trackPageView();
    assert.equal(requests.length, beforeForbidden + 1);
    local.set(ANALYTICS_CONSENT_KEY, "accepted");
    location.pathname = "/admin/feedback";
    trackPageView();
    trackEvent("task_start");
    assert.equal(requests.length, beforeForbidden + 1);
  } finally {
    if (previousWindow) Object.defineProperty(globalThis, "window", previousWindow);
    else Reflect.deleteProperty(globalThis, "window");
  }
});

test("visit sid stays 16 lowercase hex, is reused within 30 minutes and renewed after the idle limit", () => {
  const store = new Map<string, string>();
  const session = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };
  const first = currentVisitSid(session, 1000);
  assert.match(first ?? "", /^[0-9a-f]{16}$/);
  assert.equal(currentVisitSid(session, 2000), first);
  const renewed = currentVisitSid(session, 2000 + 30 * 60 * 1000 + 1);
  assert.match(renewed ?? "", /^[0-9a-f]{16}$/);
  assert.notEqual(renewed, first);
});
