import test from "node:test";
import assert from "node:assert/strict";
import { validFormat, formats } from "../src/lib/draft-format";
import { composeLyricsBrief } from "../src/lib/lyrics-brief";
import sitemap from "../src/app/sitemap";

test("task formats only accept the intended writing mode and known output layouts", () => {
  for (const format of ["battle-1", "battle-2", "diss-track"]) {
    assert.ok(validFormat(format, "diss"));
    assert.equal(validFormat(format, "rap"), false);
  }
  for (const format of ["lyrics-8", "lyrics-16", "practice-8", "practice-16", "practice-24"]) {
    assert.ok(validFormat(format, "rap"));
    assert.equal(validFormat(format, "diss"), false);
  }
  for (const value of ["constructor", "lyrics-999", "toString", null, [], ""]) {
    assert.equal(validFormat(value, "rap"), false);
  }
  assert.match(formats["battle-2"], /four turns/);
  assert.match(formats["lyrics-8"], /8 bars.*Hook/);
});

test("battle brief pairs a named opening voice with its reply and exclusions", () => {
  const text = composeLyricsBrief({ variant: "rap-battle", story: "A cook-off", person: "Max", responderName: "Sam", limits: "Family" });
  assert.match(text, /Opening battler: Max/);
  assert.match(text, /reply voice: Sam/);
  assert.match(text, /Off-limits: Family/);
});

test("the public sitemap has unique canonical URLs and preserves page-specific dates", () => {
  const urls = sitemap();
  const days = new Map(urls.map(row => [new URL(row.url).pathname, row.lastModified]));
  assert.equal(days.size, urls.length);
  for (const page of ["/freestyle-rap-generator", "/examples", "/diss-track-generator"]) {
    assert.equal(days.get(page), "2026-12-28");
  }
  assert.equal(days.get("/"), "2027-01-01");
  for (const page of ["/rap-line-generator", "/rap-name-generator"]) {
    assert.equal(days.get(page), "2026-12-29");
  }
  assert.equal(days.has("/faq"), false);
  assert.equal(days.has("/bars-generator"), false);
  assert.equal(days.has("/rap-song-generator"), false);
  assert.equal(days.get("/birthday-rap-generator"), "2026-12-29");
  for (const { url, lastModified } of urls) {
    assert.equal(new URL(url).origin, "https://rapgenerator.tools");
    assert.doesNotMatch(url, /\/(account|billing|share|api|admin)(\/|$)/);
    assert.match(String(lastModified), /^\d{4}-\d{2}-\d{2}$/);
  }
});

test("song layouts send the chosen section order to the lyric engine", () => {
  for (const key of ["song-hook", "song-verse", "song-short"] as const) {
    assert.equal(validFormat(key, "rap"), true);
    assert.equal(validFormat(key, "diss"), false);
  }
  assert.match(formats["song-hook"], /^Write \[Hook\], \[Verse 1\]/);
  assert.match(formats["song-verse"], /^Write \[Verse 1\], \[Hook\]/);
  assert.match(formats["song-short"], /Intro.*Hook.*Verse.*Hook.*Outro/);
});
