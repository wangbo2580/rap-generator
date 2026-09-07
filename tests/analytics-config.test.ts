import assert from "node:assert/strict";
import test from "node:test";

import { ANALYTICS_CONFIG } from "../src/lib/analytics-config";

test("production analytics identifiers and Shipsolo Plausible source stay explicit", () => {
  assert.equal(ANALYTICS_CONFIG.ga4Id, "G-VWYBYWFJFN");
  assert.equal(ANALYTICS_CONFIG.plausibleDomain, "rapgenerator.tools");
  assert.equal(ANALYTICS_CONFIG.plausibleScriptSrc, "https://plausible.shipsolo.io/js/script.js");
});
