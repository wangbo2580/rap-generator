import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

import { ANALYTICS_CONFIG, analyticsTags, resolveClarityId } from "../src/lib/analytics-config";

const repoRoot = new URL("..", import.meta.url);
function readRepoFile(path: string): string {
  return readFileSync(new URL(path.replaceAll("%", "%25"), repoRoot), "utf8");
}

// The Worker task may expose the existing handler through an encoded App Router
// segment. A literal underscore directory alone is not evidence of a live route.
const encodedRoute = "src/app/api/%5Fsite/events/route.ts";
const originalRoute = "src/app/api/_site/events/route.ts";

test("qa data line: POST /api/_site/events uses the site event handler and D1 writer", () => {
  const helper = readRepoFile("src/lib/analytics.ts");
  assert.match(helper, /const SITE_EVENTS_URL = "\/api\/_site\/events"/);
  assert.match(helper, /sendBeacon\??\.?\(SITE_EVENTS_URL/);
  assert.match(helper, /fetch\(SITE_EVENTS_URL,[\s\S]*?method: "POST"/);
  const encoded = existsSync(new URL(encodedRoute.replaceAll("%", "%25"), repoRoot));
  const entry = readRepoFile(encoded ? encodedRoute : originalRoute);
  const handler = encoded && /export\s*\{[^}]*POST[^}]*\}\s*from/.test(entry)
    ? readRepoFile(originalRoute) : entry;
  assert.match(entry, /export\s+(?:async\s+function\s+POST|\{[^}]*POST)/);
  assert.match(handler, /export\s+async\s+function\s+POST\s*\(/);
  assert.match(handler, /readJson<SiteEventInput>\s*\(/);
  assert.match(handler, /recordSiteEvent/);
  assert.match(handler, /getEnv\(\)/);
  assert.match(handler, /await\s+recordSiteEvent\(\s*env\s*,\s*request\s*,\s*body\s*\)/);
  const writer = readRepoFile("src/server/site-events.ts");
  assert.match(writer, /env\.DB\.prepare\(/);
  assert.match(writer, /INSERT INTO shipsite_events/);
  for (const name of ["purchase", "refund", "checkout_started", "checkout_completed"]) {
    assert.ok(writer.includes(`"${name}"`));
  }
});

test("qa data line: the shared layout consumes the owner's analyticsTags", () => {
  const settings = JSON.parse(readRepoFile("lib/site-config.json")) as { analyticsTags: typeof analyticsTags };
  assert.deepEqual(analyticsTags, { ...settings.analyticsTags, clarity: resolveClarityId(process.env.NEXT_PUBLIC_CLARITY_ID) });
  assert.equal(ANALYTICS_CONFIG.analyticsTags, analyticsTags);
  assert.match(readRepoFile("src/lib/analytics-config.ts"), /ownerSettings\.analyticsTags/);
  const loader = readRepoFile("src/components/AnalyticsLoader.tsx");
  assert.match(loader, /ANALYTICS_CONFIG\.analyticsTags/);
  for (const provider of ["ga4", "clarity", "gtm", "cloudflare", "plausible"]) {
    assert.ok(loader.includes(`tags.${provider}`));
  }
  assert.equal(readRepoFile("src/app/layout.tsx").match(/<AnalyticsLoader\s*\/>/g)?.length, 1);
  assert.match(loader, /usePathname\(\)/);
  assert.match(loader, /trackPageView\(\)/);
  assert.match(loader, /send_page_view: false/);
  assert.doesNotMatch(loader, /trackEvent\("(?:page_view|task_start|task_complete|task_error|purchase)"/);
  assert.doesNotMatch(readRepoFile("src/lib/analytics.ts"), /history\.(?:pushState|replaceState)|initPageViewTracking/);
});

test("key actions are wired to validated submissions, actual results and paid presses", () => {
  const lyrics = readRepoFile("src/components/sections/LyricStudio.tsx");
  const submit = lyrics.slice(lyrics.indexOf("const submit ="), lyrics.indexOf("const copy ="));
  assert.match(submit, /lyrics\.length < 20[\s\S]*?tool\.start\(mode, "device"\)[\s\S]*?setResult\([\s\S]*?tool\.finish\(\)/);
  assert.match(submit, /story\.trim\(\)\.length < 20[\s\S]*?tool\.start\(mode, "cloud"\)[\s\S]*?fetch\("\/api\/lyrics\/generate"[\s\S]*?setLyricsText\(payload\.lyrics\)[\s\S]*?tool\.finish\(\)/);
  assert.match(submit, /catch \(error\)[\s\S]*?tool\.finish\(reason\)/);
  assert.doesNotMatch(lyrics.slice(0, lyrics.indexOf("const submit =")), /tool\.(?:start|finish)\(/);
  assert.match(lyrics, /await navigator\.clipboard\.writeText\(lyricsText\)[\s\S]*?trackEvent\("export"/);
  const names = readRepoFile("src/components/sections/RapNameGenerator.tsx");
  assert.match(names, /traits\.trim\(\)\.length < 3\) return;[\s\S]*?tool\.start\("rap_name", "device"\)/);
  assert.match(names, /if \(ready && seed > 0\) tool\.finish\(\)/);
  const audio = readRepoFile("src/components/sections/AudioFlow.tsx");
  assert.match(audio, /trackedJob\.current !== result\.id/);
  assert.match(audio, /result\.status === "completed" && result\.asset_id/);
  assert.match(audio, /data-shipsite-export="mp3"/);
  assert.doesNotMatch(audio, /trackEvent\([^\n]*projectId/);
  const checkout = readRepoFile("src/components/billing/CheckoutButton.tsx");
  assert.match(checkout, /if \(busy\) return;[\s\S]*?trackEvent\("cta_click"[\s\S]*?fetch\("\/api\/checkout\/creem"/);
  assert.equal(checkout.match(/trackEvent\("cta_click"/g)?.length, 1);
  assert.match(checkout, /data-shipsite-moment="page"/);
  assert.doesNotMatch(checkout + readRepoFile("src/components/billing/BillingSuccess.tsx"), /trackEvent\("(?:checkout|checkout_start|checkout_started|checkout_completed|purchase|refund)"/);
});
