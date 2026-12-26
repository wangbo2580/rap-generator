import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { NextRequest } from "next/server";
import sitemap from "../src/app/sitemap";
import { middleware } from "../src/middleware";
import { MERGED_TASKS, MERGED_PATHS, MERGED_REDIRECTS, mergedRedirectTarget, mergedRedirectUrl, nextMergedRedirects } from "../src/lib/merged-redirects";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("every merged URL maps to the exact retained canonical path", () => {
  assert.equal(MERGED_REDIRECTS["/ai-rap-generator"], "/");
  assert.equal(MERGED_REDIRECTS["/rap-song-generator"], "/");
  assert.equal(MERGED_REDIRECTS["/ai-rap-song-generator"], "/");
  assert.equal(MERGED_REDIRECTS["/rap-lyrics-generator"], "/");
  assert.equal(MERGED_REDIRECTS["/ai-rap-lyrics-generator"], "/");
  assert.equal(MERGED_REDIRECTS["/rap-song-lyrics-generator"], "/");
  assert.equal(MERGED_REDIRECTS["/rap-hook-generator"], "/rap-line-generator");
  assert.equal(MERGED_REDIRECTS["/rap-punchline-generator"], "/rap-line-generator");
  assert.equal(MERGED_REDIRECTS["/rap-verse-generator"], "/rap-line-generator");
  assert.equal(MERGED_REDIRECTS["/bars-generator"], "/rap-line-generator");
  assert.equal(MERGED_REDIRECTS["/rap-prompt-generator"], "/rap-line-generator");
  assert.equal(MERGED_REDIRECTS["/ai-roast-generator"], "/diss-track-generator");
  assert.equal(MERGED_REDIRECTS["/tribute-rap-generator"], "/birthday-rap-generator");
  assert.equal(MERGED_REDIRECTS["/friend-group-rap-generator"], "/birthday-rap-generator");
  for (const target of Object.values(MERGED_REDIRECTS)) {
    assert.equal(target.includes("?"), false, `${target} must be a clean canonical path`);
  }
});

test("trailing-slash merged paths resolve to the same target", () => {
  for (const path of MERGED_PATHS) {
    assert.equal(mergedRedirectTarget(path), MERGED_REDIRECTS[path]);
    assert.equal(mergedRedirectTarget(`${path}/`), MERGED_REDIRECTS[path]);
  }
});

test("merged redirects preserve incoming query strings without injecting mode params", () => {
  const destination = mergedRedirectUrl("https://rapgenerator.tools/ai-rap-generator/?utm_source=bing&x=1");
  assert.ok(destination);
  assert.equal(destination.pathname, "/");
  assert.equal(destination.searchParams.get("utm_source"), "bing");
  assert.equal(destination.searchParams.get("x"), "1");
  assert.equal(destination.searchParams.has("task"), false);
  assert.equal(destination.searchParams.has("mode"), false);
});

test("middleware returns HTTP 301 for every merged URL and trailing-slash twin", () => {
  for (const path of MERGED_PATHS) {
    for (const candidate of [path, `${path}/`]) {
      const response = middleware(new NextRequest(`https://rapgenerator.tools${candidate}?keep=1`));
      assert.equal(response.status, 301, candidate);
      const location = response.headers.get("location");
      assert.ok(location, candidate);
      const target = new URL(location, "https://rapgenerator.tools");
      assert.equal(target.pathname, MERGED_REDIRECTS[path], candidate);
      assert.equal(target.searchParams.get("keep"), "1", candidate);
      assert.equal([...target.searchParams.keys()].some((key) => ["task", "mode", "angle", "occasion"].includes(key)), false, candidate);
    }
  }
});

test("next.config registers true 301 redirects rather than 308 permanent flags", () => {
  const config = read("next.config.ts");
  assert.match(config, /statusCode: 301|nextMergedRedirects/);
  assert.doesNotMatch(config, /permanent:\s*true/);
  for (const entry of nextMergedRedirects()) {
    assert.equal(entry.statusCode, 301);
    assert.equal(entry.destination.includes("?"), false);
  }
  const worker = read("custom-worker.ts");
  assert.match(worker, /mergedRedirectUrl/);
  assert.match(worker, /Response\.redirect\(merged\.toString\(\), 301\)/);
  assert.match(read("next.config.ts"), /skipTrailingSlashRedirect:\s*true/);
});

test("retained tool pages stay statically renderable without searchParams", () => {
  for (const path of ["src/app/page.tsx", "src/app/rap-line-generator/page.tsx", "src/app/diss-track-generator/page.tsx", "src/app/birthday-rap-generator/page.tsx"]) {
    assert.doesNotMatch(read(path), /searchParams/);
  }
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

test("legacy studio fragments match the writing job and preserve attribution", () => {
  const tasks = ["lyrics","song","text","lyrics","lyrics","song","hook","punchline","verse","bars","prompt","roast","tribute","friends"];
  for (const [i, path] of MERGED_PATHS.entries()) {
    assert.equal(MERGED_TASKS[path], tasks[i], path);
    for (const source of [path, path + "/"]) {
      const url = mergedRedirectUrl("https://rapgenerator.tools" + source + "?utm_source=test")!;
      assert.equal(url.hash, "#write-" + tasks[i], path);
      assert.equal(url.search, "?utm_source=test");
      assert.equal(url.pathname, MERGED_REDIRECTS[path]);
      assert.equal(nextMergedRedirects().find(entry => entry.source === source)?.destination, url.pathname + url.hash);
    }
  }
});
