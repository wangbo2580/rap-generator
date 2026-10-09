import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { composeLyricsBrief } from "../src/lib/lyrics-brief";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const expectedPages = [
  ["src/app/rap-line-generator/page.tsx", "Rap Line Generator"],
  ["src/app/rap-hook-generator/page.tsx", "Rap Hook Generator"],
  ["src/app/rap-verse-generator/page.tsx", "Rap Verse Generator"],
  ["src/app/rap-lyrics-generator/page.tsx", "Free Rap Lyrics Generator"],
  ["src/app/ai-rap-lyrics-generator/page.tsx", "AI Rap Lyrics Generator"],
  ["src/app/rap-song-lyrics-generator/page.tsx", "Rap Song Lyrics Generator"],
  ["src/app/freestyle-rap-generator/page.tsx", "Freestyle Rap Generator"],
  ["src/app/rap-battle-generator/page.tsx", "Rap Battle Generator"],
  ["src/app/diss-track-generator/page.tsx", "Diss Track Generator"],
  ["src/app/rap-name-generator/page.tsx", "Rap Name Generator"],
  ["src/app/ai-roast-generator/page.tsx", "AI Roast Generator"],
] as const;

test("validated acquisition keywords have intentional landing pages", () => {
  for (const [path, phrase] of expectedPages) {
    assert.match(read(path), new RegExp(phrase));
  }
});

test("validated acquisition pages are discoverable through the sitemap", () => {
  const sitemap = read("src/app/sitemap.ts");
  for (const [path] of expectedPages) {
    const route = `/${path.split("/")[2]}`;
    assert.ok(sitemap.includes(`\"${route}\"`), `${route} is missing from the sitemap`);
  }
});

test("every indexed acquisition page declares a self canonical", () => {
  for (const [path] of expectedPages) {
    const route = `/${path.split("/")[2]}`;
    assert.match(read(path), new RegExp(`canonical:\\s*["']${route}["']`));
  }
});

test("same-mode lyrics pages solve distinct tasks instead of changing only the heading", () => {
  const general = read("src/app/rap-lyrics-generator/page.tsx");
  const guidedAi = read("src/app/ai-rap-lyrics-generator/page.tsx");
  const song = read("src/app/rap-song-lyrics-generator/page.tsx");
  const studio = read("src/components/sections/LyricStudio.tsx");

  assert.match(general, /proof:\s*\{/);
  assert.match(guidedAi, /studioVariant:\s*"guided-ai"/);
  assert.match(studio, /Hook anchor or must-use phrase/i);
  assert.match(song, /studioVariant:\s*"song-structure"/);
  assert.match(song, /section order/i);
  assert.match(studio, /Energy arc/i);
  assert.match(song, /proof:\s*\{/);
});

test("tool-page copy does not advertise the unreleased section-rewrite UI", () => {
  const marketingSurfaces = [
    ...expectedPages.map(([path]) => path),
    "src/components/sections/HomeSections.tsx",
    "src/components/sections/FAQSection.tsx",
  ];
  for (const path of marketingSurfaces) {
    assert.doesNotMatch(read(path), /five section rewrites/i);
    assert.doesNotMatch(read(path), /rewrite (?:only |one )?(?:the )?(?:verse|hook|section|part|line)/i);
  }
});

test("page-specific controls change the generation brief", () => {
  const aiBrief = composeLyricsBrief({
    story: "A reunion after everyone moved away",
    variant: "guided-ai",
    perspective: "first-person",
    delivery: "conversational",
    hookAnchor: "same jokes, new zip codes",
  });
  const songBrief = composeLyricsBrief({
    story: "A first open-mic night",
    variant: "song-structure",
    songShape: "hook, verse 1, hook, verse 2, hook",
    energyArc: "build from reflective to confident",
    hookAnchor: "the room finally heard me",
  });
  const lineBrief = composeLyricsBrief({ story: "Last train after work", variant: "rap-lines", lineCount: "4 lines", rhymePattern: "alternating rhyme", punchlineDirection: "finish with the strongest image" });
  const hookBrief = composeLyricsBrief({ story: "Starting again", variant: "rap-hook", hookLength: "4-line chorus", repeatStyle: "repeat the anchor at the start and finish", hookAnchor: "new keys, same fire" });
  const verseBrief = composeLyricsBrief({ story: "First open mic", variant: "rap-verse", verseLength: "16 bars", rhymePattern: "multisyllabic internal rhymes", delivery: "conversational" });
  const freestyleBrief = composeLyricsBrief({ story: "Night shift practice", variant: "freestyle", verseLength: "8 bars", rhymeDifficulty: "approachable", promptWords: "subway, sunrise" });
  const battleBrief = composeLyricsBrief({ story: "A fictional kitchen battle", variant: "rap-battle", responderName: "Slow-Cook Sam", battleRounds: "one round each", responseStyle: "witty comeback" });

  assert.match(aiBrief, /Point of view: first-person/);
  assert.match(aiBrief, /Hook anchor or must-use phrase: same jokes, new zip codes/);
  assert.match(songBrief, /Song layout: hook, verse 1, hook, verse 2, hook/);
  assert.match(songBrief, /Energy arc: build from reflective to confident/);
  assert.match(lineBrief, /Exact output length: 4 lines/);
  assert.match(hookBrief, /Must-use hook phrase: new keys, same fire/);
  assert.match(verseBrief, /Verse length: 16 bars/);
  assert.match(freestyleBrief, /Prompt words to work in naturally: subway, sunrise/);
  assert.match(battleBrief, /Second battler or reply voice: Slow-Cook Sam/);
  assert.match(battleBrief, /clearly labeled turns for both sides/i);
  assert.notEqual(aiBrief, songBrief);
});
