// Run against a local production build with node scripts/check-core-pages.mjs [origin].
import assert from "node:assert/strict";
const origin = process.argv[2] ?? "http://127.0.0.1:3218";
const live = "https://rapgenerator.tools";
const merged = {
  "/ai-rap-generator": "/?task=lyrics",
  "/rap-song-generator": "/?task=song",
  "/ai-rap-song-generator": "/?task=text",
  "/rap-lyrics-generator": "/?task=lyrics",
  "/ai-rap-lyrics-generator": "/?task=lyrics",
  "/rap-song-lyrics-generator": "/?task=song",
  "/rap-hook-generator": "/rap-line-generator?mode=hook",
  "/rap-punchline-generator": "/rap-line-generator?mode=punchline",
  "/rap-verse-generator": "/rap-line-generator?mode=verse",
  "/bars-generator": "/rap-line-generator?mode=bars",
  "/rap-prompt-generator": "/rap-line-generator?mode=prompt",
  "/ai-roast-generator": "/diss-track-generator?angle=roast",
  "/tribute-rap-generator": "/birthday-rap-generator?occasion=tribute",
  "/friend-group-rap-generator": "/birthday-rap-generator?occasion=friends",
};
async function get(path) {
  const response = await fetch(new URL(path, origin), { redirect: "manual" });
  assert.equal(response.status, 200, path);
  assert.doesNotMatch(response.headers.get("x-robots-tag") ?? "", /noindex|none/i);
  return response;
}
const xml = await (await get("/sitemap.xml")).text();
const pages = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,url]) => {
  assert.equal(new URL(url).origin, live);
  return new URL(url).pathname;
});
assert.equal(pages.length, new Set(pages).size);
assert.ok(pages.includes("/"));
assert.ok(pages.length >= 18);
assert.ok(pages.length <= 24);
for (const path of Object.keys(merged)) assert.equal(pages.includes(path), false, path);
const faq = await fetch(new URL("/faq", origin), { redirect: "manual" });
assert.equal(faq.status, 301, "/faq");
const faqLocation = faq.headers.get("location");
assert.ok(faqLocation, "/faq location header");
assert.equal(new URL(faqLocation, origin).pathname, "/", "/faq must redirect to /");
for (const [path, target] of Object.entries(merged)) {
  for (const candidate of [path, `${path}/`]) {
    const response = await fetch(new URL(`${candidate}?keep=1`, origin), { redirect: "manual" });
    assert.equal(response.status, 301, candidate);
    const location = response.headers.get("location");
    assert.ok(location, candidate);
    const resolved = new URL(location, origin);
    const expected = new URL(target, origin);
    assert.equal(resolved.pathname, expected.pathname, candidate);
    for (const [key, value] of expected.searchParams) assert.equal(resolved.searchParams.get(key), value, candidate);
    assert.equal(resolved.searchParams.get("keep"), "1", candidate);
  }
}
const robots = await (await get("/robots.txt")).text();
assert.match(robots, /Allow: \/\s/);
assert.match(robots, /Disallow: \/api\//);
assert.match(robots, /Disallow: \/share\//);
assert.ok(robots.includes(live + "/sitemap.xml"));
const ico = Buffer.from(await (await get("/favicon.ico")).arrayBuffer());
assert.equal(ico.readUInt32LE(0), 65536);
const graph = new Map(), content = new Map();
for (const path of pages) {
  const source = await (await get(path)).text();
  const html = source.replaceAll("<!-- -->", "").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  const canonical = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
  assert.equal(canonical.length, 1, path);
  const expected = path === "/" ? `${live}/` : new URL(path, live).href;
  assert.equal(canonical[0][1], expected, path);
  assert.doesNotMatch(html, /<meta [^>]*name="(?:robots|googlebot)"[^>]*content="[^"]*(noindex|none)/i, path);
  for (const mergedPath of Object.keys(merged)) {
    assert.equal(html.includes(`href="${mergedPath}"`), false, `${path} links to ${mergedPath}`);
  }
  const links = new Set([...html.matchAll(/<a\b[^>]*?href="(\/[^"]*)"/g)].map(([,link]) => new URL(link, live).pathname).filter(p => pages.includes(p) && p !== path));
  graph.set(path, links);
  content.set(path, html);
}
assert.equal(content.get("/").includes('rel="canonical" href="https://rapgenerator.tools/"') || [...content.get("/").matchAll(/<link rel="canonical" href="([^"]+)"/g)][0]?.[1] === "https://rapgenerator.tools/", true);
const evidence = {
  "/": ["Write lyrics", "Plan a full song", "Start from my text"],
  "/rap-line-generator": ["Next Line", "Punchline", "Verse"],
  "/rap-battle-generator": ["Microwave Max", "Slow-Cook Sam", "Keep this round"],
  "/diss-track-generator": ["Short roast", "Off-limits"],
  "/birthday-rap-generator": ["Friend group", "Tribute"],
  "/freestyle-rap-generator": ["Start random round", "Skip word", "Round 1", "Round 2", "Round 3"],
};
for (const [path, tokens] of Object.entries(evidence)) {
  const html = content.get(path);
  for (const token of tokens) assert.ok(html.includes(token), path + " missing " + token);
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1, path);
  if (path !== "/") {
    assert.ok(content.get("/").split("<main")[1].split("</main>")[0].includes('href="' + path + '"') || content.get("/").includes('href="' + path + '"'), path);
  }
  const inbound = [...graph.values()].filter(set => set.has(path)).length;
  if (path !== "/") assert.ok(inbound >= 2 && graph.get(path).size >= 2);
  console.log(path, { inbound, outbound: graph.get(path).size });
}
console.log(pages.length, "indexable sitemap pages checked");
