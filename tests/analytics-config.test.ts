import assert from "node:assert/strict";
import test from "node:test";

import { ANALYTICS_CONFIG, ANALYTICS_CONSENT_KEY } from "../src/lib/analytics-config";
import { analyticsConsentGranted } from "../src/lib/analytics";

test("production analytics identifiers and Shipsolo Plausible source stay explicit", () => {
  assert.equal(ANALYTICS_CONFIG.ga4Id, "G-VWYBYWFJFN");
  assert.equal(ANALYTICS_CONFIG.plausibleDomain, "rapgenerator.tools");
  assert.equal(ANALYTICS_CONFIG.plausibleScriptSrc, "https://plausible.shipsolo.io/js/script.js");
  assert.equal(ANALYTICS_CONSENT_KEY, "rg_analytics_consent_v1");
});

test("analytics events remain disabled unless consent is explicitly accepted", () => {
  assert.equal(analyticsConsentGranted(undefined), false);
  assert.equal(analyticsConsentGranted({ getItem: () => null }), false);
  assert.equal(analyticsConsentGranted({ getItem: () => "rejected" }), false);
  assert.equal(analyticsConsentGranted({ getItem: () => "accepted" }), true);
  assert.equal(analyticsConsentGranted({ getItem: () => { throw new Error("storage unavailable"); } }), false);
});
