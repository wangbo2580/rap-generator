import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { ANALYTICS_CONFIG, ANALYTICS_TAGS } from "../src/lib/analytics-config";

// run_qa_checks' deterministic "data" lines, read from the repository itself: the
// POST /api/_site/events handler must exist in the Worker source and hand the Worker
// env (which binds the site's D1 database) to the one persistence helper, and the
// analytics ids must be read from lib/site-config.json, the site's own settings file.
// No network, no probe events, no deploy claims.

const repoRoot = new URL("..", import.meta.url);

function readRepoFile(relativePath: string): string {
  return readFileSync(new URL(relativePath, repoRoot), "utf8");
}

const EVENTS_ROUTE_FILE = "src/app/api/_site/events/route.ts";

test("qa data line: the POST /api/_site/events handler exists at its route file", () => {
  // The file path itself is the route mapping (app router); reading it fails if the
  // handler moves or disappears.
  const route = readRepoFile(EVENTS_ROUTE_FILE);
  assert.match(route, /export\s+async\s+function\s+POST\s*\(/);
  assert.match(route, /readJson<SiteEventInput>\s*\(/);
  assert.match(route, /REFUSALS/);
});

test("qa data line: the events handler is wired to the D1 DB binding through recordSiteEvent(env, ...)", () => {
  const route = readRepoFile(EVENTS_ROUTE_FILE);
  // The handler must pass the Worker env, the object carrying the site's D1 binding,
  // into recordSiteEvent, so every accepted event is stored in shipsite_events.
  assert.match(route, /import\s+\{[^}]*recordSiteEvent[^}]*\}\s+from\s+"@\/server\/site-events"/);
  assert.match(route, /const\s+env\s*=\s*getEnv\(\)\s*;/);
  assert.match(route, /await\s+recordSiteEvent\(\s*env\s*,\s*request\s*,\s*body\s*\)/);

  // The same DB binding is the one the repository's D1 integration harness migrates,
  // anchoring "wired to D1" to the binding the Worker actually uses.
  const d1Integration = readRepoFile("tests/d1-integration.test.ts");
  assert.match(d1Integration, /applyD1Migrations\(\s*"DB"\s*\)/);
});

test("qa data line: analytics-config reads analyticsTags from lib/site-config.json", () => {
  const source = readRepoFile("src/lib/analytics-config.ts");
  assert.match(source, /import\s+siteConfig\s+from\s+"\.\.\/\.\.\/lib\/site-config\.json"/);
  assert.match(source, /siteConfig\s*\.\s*analyticsTags/);

  const fileConfig = JSON.parse(readRepoFile("lib/site-config.json")) as {
    analyticsTags?: {
      ga4?: string;
      clarity?: string;
      plausible?: { src?: string; domain?: string };
    };
  };
  assert.ok(fileConfig.analyticsTags, "lib/site-config.json must define analyticsTags");
  assert.equal(fileConfig.analyticsTags.ga4, "G-VWYBYWFJFN");
  assert.equal(fileConfig.analyticsTags.clarity, "zqlw6pmg9z");
  assert.equal(fileConfig.analyticsTags.plausible?.domain, "rapgenerator.tools");
  assert.equal(fileConfig.analyticsTags.plausible?.src, "https://plausible.shipsolo.io/js/script.js");

  // What the modules load is exactly the file's analyticsTags, never a hardcoded copy.
  assert.deepEqual(ANALYTICS_TAGS, fileConfig.analyticsTags);
  assert.equal(ANALYTICS_CONFIG.ga4Id, fileConfig.analyticsTags.ga4);
  assert.equal(ANALYTICS_CONFIG.plausibleDomain, fileConfig.analyticsTags.plausible?.domain ?? "");
  assert.equal(ANALYTICS_CONFIG.plausibleScriptSrc, fileConfig.analyticsTags.plausible?.src ?? "");
});
