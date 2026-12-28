import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { Estimate, creditsPerMp3, estimateRenders } from "../src/app/pricing/Estimate";
import { CREDIT_COSTS } from "../src/server/audio-provider";
import { sampleTracks } from "../src/lib/sample-tracks";
import { Practice } from "../src/app/examples/Practice";
import { readFileSync } from "node:fs";
import { ReleaseCheck } from "../src/app/license/ReleaseCheck";

test("one MP3 uses the server rate and shows both remaining balances", () => {
  assert.equal(creditsPerMp3, CREDIT_COSTS.standard);
  const html = renderToStaticMarkup(createElement(Estimate));
  assert.match(html, /500 credits left/);
  assert.match(html, /1100 credits left/);
});

test("each audio example has a distinct editable writing exercise", () => {
  const templates = sampleTracks.map(track => {
    const html = renderToStaticMarkup(createElement(Practice, { id: track.id as Parameters<typeof Practice>[0]["id"] }));
    assert.match(html, /aria-expanded="false">Open the song editor<\/button>/);
    assert.doesNotMatch(html, /href="\/#studio"/);
    return html.match(/<textarea[^>]*>([^<]+)<\/textarea>/)![1];
  });
  assert.equal(new Set(templates).size, 4);
  const page = readFileSync(new URL("../src/app/examples/page.tsx", import.meta.url), "utf8");
  assert.match(page, /<Link\b(?=[^>]*href="\/#studio")(?=[^>]*target="_blank")(?=[^>]*rel="noopener")/);
});

test("release checklist starts unchecked and points to the policy", () => {
  const html = renderToStaticMarkup(createElement(ReleaseCheck));
  assert.equal(html.match(/type="checkbox"/g)?.length, 3);
  assert.doesNotMatch(html, /checked=""/);
  assert.match(html, /href="\/acceptable-use"/);
});

test("extra takes cross the pack boundary only after six MP3s", () => {
  assert.equal(estimateRenders(0).cost, 0);
  assert.equal(estimateRenders(6).packs, 1);
  assert.deepEqual(estimateRenders(7), { cost: 700, packs: 2, packTotal: "9.98", packBalance: 500, monthlyBalance: 500 });
  assert.equal(estimateRenders(12).monthlyBalance, 0);
});
