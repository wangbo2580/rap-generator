import assert from "node:assert/strict";
import test from "node:test";

import { ANALYTICS_CONFIG, ANALYTICS_CONSENT_KEY, resolveClarityId } from "../src/lib/analytics-config";
import { analyticsConsentGranted, FUNNEL_EVENT_ALIASES, currentVisitSid } from "../src/lib/analytics";

test("production analytics identifiers and Shipsolo Plausible source stay explicit", () => {
  assert.equal(ANALYTICS_CONFIG.ga4Id, "G-VWYBYWFJFN");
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

test("site moments map onto the plan's funnel names so task_start and checkout reach Clarity", () => {
  assert.equal(FUNNEL_EVENT_ALIASES.tool_submit, "task_start");
  assert.equal(FUNNEL_EVENT_ALIASES.tool_result_view, "task_complete");
  assert.equal(FUNNEL_EVENT_ALIASES.checkout_start, "checkout");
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
