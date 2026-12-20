// Run against a local production build with node scripts/check-core-pages.mjs [origin].
import assert from "node:assert/strict";
const origin = process.argv[2] ?? "http://127.0.0.1:3218";
const live = "https://rapgenerator.tools";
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
assert.ok(pages.length >= 32);
const faq = await fetch(new URL("/faq", origin), { redirect: "manual" });
assert.equal(faq.status, 301, "/faq");
const faqLocation = faq.headers.get("location");
assert.ok(faqLocation, "/faq location header");
assert.equal(new URL(faqLocation, origin).pathname, "/", "/faq must redirect to /");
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
  if (["/rap-song-generator", "/ai-rap-song-generator"].includes(path)) {
    const schema = source.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(schema, path + " missing structured data");
    const app = JSON.parse(schema[1]);
    assert.equal(app["@type"], "WebApplication");
    assert.equal(app.url, live + path);
  }
  const html = source.replaceAll("<!-- -->", "").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  const canonical = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
  assert.equal(canonical.length, 1, path);
  assert.equal(new URL(canonical[0][1]).href, new URL(path, live).href, path);
  assert.doesNotMatch(html, /<meta [^>]*name="(?:robots|googlebot)"[^>]*content="[^"]*(noindex|none)/i, path);
  const links = new Set([...html.matchAll(/<a\b[^>]*?href="(\/[^"]*)"/g)].map(([,link]) => new URL(link, live).pathname).filter(p => pages.includes(p) && p !== path));
  graph.set(path, links);
  content.set(path, html);
}
const evidence = {
  "/rap-song-generator": ["roommate-mix.mp3", "Try a story starter", 'id="song-shape"', 'id="song-beat"'],
  "/ai-rap-song-generator": ["line-by-line.mp3", "Try this hook in the editor", 'id="own-lyrics"', 'id="song-beat"'],
  "/rap-lyrics-generator": ["Saturday in the garage", "Red box on the concrete", "Use these lyrics"],
  "/rap-battle-generator": ["Microwave Max", "Slow-Cook Sam", "Keep this round"],
  "/diss-track-generator": ["<audio", "birthday-roast.mp3", "Off-limits topics"],
  "/freestyle-rap-generator": ["Start random round", "Skip word", "Round 1", "Round 2", "Round 3"],
};
for (const [path, tokens] of Object.entries(evidence)) {
  const html = content.get(path);
  for (const token of tokens) assert.ok(html.includes(token), path + " missing " + token);
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1, path);
  assert.ok(content.get("/").split("<main")[1].split("</main>")[0].includes('href="' + path + '"'), path);
  const inbound = [...graph.values()].filter(set => set.has(path)).length;
  assert.ok(inbound >= 2 && graph.get(path).size >= 2);
  console.log(path, { inbound, outbound: graph.get(path).size });
}
console.log(pages.length, "indexable sitemap pages checked");
