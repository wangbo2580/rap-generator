import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { NextRequest } from "next/server";
import sitemap from "../src/app/sitemap";
import { middleware } from "../src/middleware";
import { MERGED_PATHS, MERGED_REDIRECTS, mergedRedirectTarget, mergedRedirectUrl, nextMergedRedirects } from "../src/lib/merged-redirects";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

function expectedTarget(path: (typeof MERGED_PATHS)[number]) {
  return new URL(MERGED_REDIRECTS[path], "https://rapgenerator.tools");
}

test("every merged URL maps to the exact retained target", () => {
  assert.equal(MERGED_REDIRECTS["/ai-rap-generator"], "/?task=lyrics");
  assert.equal(MERGED_REDIRECTS["/rap-song-generator"], "/?task=song");
  assert.equal(MERGED_REDIRECTS["/ai-rap-song-generator"], "/?task=text");
  assert.equal(MERGED_REDIRECTS["/rap-lyrics-generator"], "/?task=lyrics");
  assert.equal(MERGED_REDIRECTS["/ai-rap-lyrics-generator"], "/?task=lyrics");
  assert.equal(MERGED_REDIRECTS["/rap-song-lyrics-generator"], "/?task=song");
  assert.equal(MERGED_REDIRECTS["/rap-hook-generator"], "/rap-line-generator?mode=hook");
  assert.equal(MERGED_REDIRECTS["/rap-punchline-generator"], "/rap-line-generator?mode=punchline");
  assert.equal(MERGED_REDIRECTS["/rap-verse-generator"], "/rap-line-generator?mode=verse");
  assert.equal(MERGED_REDIRECTS["/bars-generator"], "/rap-line-generator?mode=bars");
  assert.equal(MERGED_REDIRECTS["/rap-prompt-generator"], "/rap-line-generator?mode=prompt");
  assert.equal(MERGED_REDIRECTS["/ai-roast-generator"], "/diss-track-generator?angle=roast");
  assert.equal(MERGED_REDIRECTS["/tribute-rap-generator"], "/birthday-rap-generator?occasion=tribute");
  assert.equal(MERGED_REDIRECTS["/friend-group-rap-generator"], "/birthday-rap-generator?occasion=friends");
});

test("trailing-slash merged paths resolve to the same target", () => {
  for (const path of MERGED_PATHS) {
    assert.equal(mergedRedirectTarget(path), MERGED_REDIRECTS[path]);
    assert.equal(mergedRedirectTarget(`${path}/`), MERGED_REDIRECTS[path]);
  }
});

test("merged redirects preserve query strings", () => {
  const destination = mergedRedirectUrl("https://rapgenerator.tools/ai-rap-generator/?utm_source=bing&x=1");
  assert.ok(destination);
  assert.equal(destination.pathname, "/");
  assert.equal(destination.searchParams.get("task"), "lyrics");
  assert.equal(destination.searchParams.get("utm_source"), "bing");
  assert.equal(destination.searchParams.get("x"), "1");
});

test("middleware returns HTTP 301 for every merged URL and trailing-slash twin", () => {
  for (const path of MERGED_PATHS) {
    for (const candidate of [path, `${path}/`]) {
      const response = middleware(new NextRequest(`https://rapgenerator.tools${candidate}?keep=1`));
      assert.equal(response.status, 301, candidate);
      const location = response.headers.get("location");
      assert.ok(location, candidate);
      const target = new URL(location, "https://rapgenerator.tools");
      const expected = expectedTarget(path);
      assert.equal(target.pathname, expected.pathname, candidate);
      for (const [key, value] of expected.searchParams) assert.equal(target.searchParams.get(key), value, candidate);
      assert.equal(target.searchParams.get("keep"), "1", candidate);
    }
  }
});

test("next.config registers true 301 redirects rather than 308 permanent flags", () => {
  const config = read("next.config.ts");
  assert.match(config, /statusCode: 301|nextMergedRedirects/);
  assert.doesNotMatch(config, /permanent:\s*true/);
  for (const entry of nextMergedRedirects()) {
    assert.equal(entry.statusCode, 301);
  }
  const worker = read("custom-worker.ts");
  assert.match(worker, /mergedRedirectUrl/);
  assert.match(worker, /Response\.redirect\(merged\.toString\(\), 301\)/);
  assert.match(read("next.config.ts"), /skipTrailingSlashRedirect:\s*true/);
});

test("sitemap includes only retained canonical URLs", () => {
  const urls = sitemap().map((row) => row.url);
  assert.ok(urls.includes("https://rapgenerator.tools/"));
  for (const path of MERGED_PATHS) {
    assert.equal(urls.some((url) => new URL(url).pathname === path), false, path);
  }
  for (const path of ["/", "/rap-line-generator", "/freestyle-rap-generator", "/rap-battle-generator", "/diss-track-generator", "/birthday-rap-generator", "/rap-name-generator"]) {
    const expected = path === "/" ? "https://rapgenerator.tools/" : `https://rapgenerator.tools${path}`;
    assert.ok(urls.includes(expected), expected);
  }
});

test("homepage canonical is the trailing-slash live URL", () => {
  assert.match(read("src/app/page.tsx"), /rel="canonical" href="https:\/\/rapgenerator\.tools\/"/);
  assert.equal(sitemap()[0]?.url, "https://rapgenerator.tools/");
});
