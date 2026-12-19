import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { composeLyricsBrief } from "../src/lib/lyrics-brief";
import { boundaryAnswer, lyricsThenAudioAnswer } from "../src/lib/plans";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const expectedPages = [
  ["src/app/rap-line-generator/page.tsx", "Rap Line Generator"],
  ["src/app/rap-hook-generator/page.tsx", "Rap Hook Generator"],
  ["src/app/rap-verse-generator/page.tsx", "Rap Verse Generator"],
  ["src/app/rap-lyrics-generator/page.tsx", "Free Rap Lyrics Generator"],
  ["src/app/ai-rap-lyrics-generator/page.tsx", "AI Rap Lyrics Generator"],
  ["src/app/rap-song-lyrics-generator/page.tsx", "Rap Song Lyrics Generator"],
  ["src/app/freestyle-rap-generator/page.tsx", "Freestyle Rap Generator"],
  ["src/app/rap-prompt-generator/page.tsx", "Rap Prompt Generator"],
  ["src/app/rap-battle-generator/page.tsx", "Rap Battle Generator"],
  ["src/app/diss-track-generator/page.tsx", "Diss Track Generator"],
  ["src/app/rap-name-generator/page.tsx", "Rap Name Generator"],
  ["src/app/ai-roast-generator/page.tsx", "AI Roast Generator"],
  ["src/app/ai-rap-generator/page.tsx", "AI Rap Generator"],
  ["src/app/rap-song-generator/page.tsx", "Rap Song Generator"],
  ["src/app/ai-rap-song-generator/page.tsx", "AI Rap Song Generator"],
  ["src/app/birthday-rap-generator/page.tsx", "Birthday Rap Generator"],
  ["src/app/tribute-rap-generator/page.tsx", "Tribute Rap Generator"],
  ["src/app/friend-group-rap-generator/page.tsx", "Friend-Group Rap Generator"],
] as const;

const songAndOccasionPages = [
  "src/app/ai-rap-generator/page.tsx",
  "src/app/rap-song-generator/page.tsx",
  "src/app/ai-rap-song-generator/page.tsx",
  "src/app/birthday-rap-generator/page.tsx",
  "src/app/tribute-rap-generator/page.tsx",
  "src/app/friend-group-rap-generator/page.tsx",
  "src/app/diss-track-generator/page.tsx",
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

test("retired /faq route redirects home and stays out of the sitemap", () => {
  const sitemap = read("src/app/sitemap.ts");
  assert.ok(!sitemap.includes('"/faq"'), "/faq must stay out of the sitemap");
  const middleware = read("src/middleware.ts");
  assert.ok(middleware.includes('pathname === "/faq"'), "middleware must intercept /faq");
  assert.ok(middleware.includes(", 301"), "/faq redirect must return 301");
});

test("every indexed acquisition page declares a self canonical", () => {
  for (const [path] of expectedPages) {
    const route = `/${path.split("/")[2]}`;
    assert.match(read(path), new RegExp(`canonical:\\s*["']${route}["']`));
  }
});

test("pricing page uses the public verse-rewrite allowance", () => {
  const pricing = read("src/app/pricing/page.tsx");
  assert.match(pricing, /5 verse rewrites per day/);
  assert.doesNotMatch(pricing, /section rewrites/i);
});

test("song and occasion pages state the public lyrics-then-audio offer", () => {
  for (const path of songAndOccasionPages) {
    const page = read(path);
    assert.match(page, /lyricsThenAudioAnswer/);
    assert.match(page, /boundaryAnswer/);
    assert.match(page, /canonical:\s*["']\/[a-z0-9-]+["']/);
  }
  assert.match(lyricsThenAudioAnswer[1], /1 complete lyric project per day/);
  assert.match(lyricsThenAudioAnswer[1], /5 verse rewrites per day/);
  assert.match(lyricsThenAudioAnswer[1], /100 Studio Credits/);
  assert.match(lyricsThenAudioAnswer[1], /\$4\.99/);
  assert.match(lyricsThenAudioAnswer[1], /600 credits/);
  assert.match(lyricsThenAudioAnswer[1], /12 months/);
  assert.match(lyricsThenAudioAnswer[1], /\$8\.99/);
  assert.match(lyricsThenAudioAnswer[1], /1,200 credits/);
  assert.match(lyricsThenAudioAnswer[1], /do not roll over/);
  assert.match(boundaryAnswer[1], /Voice cloning/);
  assert.match(boundaryAnswer[1], /artist impersonation/);
  assert.match(boundaryAnswer[1], /copyrighted lyrics/);
});

test("full-song pages solve different tasks and avoid unpublished claims", () => {
  const aiRap = read("src/app/ai-rap-generator/page.tsx");
  const rapSong = read("src/app/rap-song-generator/page.tsx");
  const aiSong = read("src/app/ai-rap-song-generator/page.tsx");
  const birthday = read("src/app/birthday-rap-generator/page.tsx");
  const tribute = read("src/app/tribute-rap-generator/page.tsx");
  const friends = read("src/app/friend-group-rap-generator/page.tsx");
  const diss = read("src/app/diss-track-generator/page.tsx");

  assert.match(aiRap, /studioVariant:\s*"guided-ai"/);
  assert.match(aiRap, /rap AI generator/i);
  assert.match(aiRap, /AI rap generator free/i);
  assert.match(rapSong, /studioVariant:\s*"song-structure"/);
  assert.match(rapSong, /generate a rap/i);
  assert.match(rapSong, /make me a rap song/i);
  assert.match(aiSong, /studioVariant:\s*"text-to-rap-song"/);
  assert.match(aiSong, /text to rap song generator/i);
  assert.match(aiSong, /free AI rap song generator/i);
  assert.match(birthday, /birthday rap/i);
  assert.match(tribute, /tribute rap/i);
  assert.match(friends, /friend-group rap/i);
  assert.match(friends, /group joke/i);
  assert.match(diss, /rap diss track generator/i);
  assert.match(diss, /diss rap generator/i);

  for (const page of [aiRap, rapSong, aiSong, birthday, tribute, friends, diss]) {
    assert.doesNotMatch(page, /semrush|keyword difficulty|\bKD\b|\bCPC\b/i);
    assert.doesNotMatch(page, /wu-tang|post malone|voice chang|mashup|gangsta/i);
    assert.doesNotMatch(page, /testimonial|rated 5|five stars/i);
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

  const textSongBrief = composeLyricsBrief({
    story: "Notes from a Tuesday pizza night with roommates",
    variant: "text-to-rap-song",
    sourceUse: "use the text as story material and write original bars",
    songShape: "hook, verse 1, hook, verse 2, hook",
    energyArc: "stay high-energy throughout",
  });
  assert.match(textSongBrief, /original rap song/);
  assert.match(textSongBrief, /How to use the source text: use the text as story material and write original bars/);
  assert.match(textSongBrief, /Do not quote or continue copyrighted lyrics/);
  assert.notEqual(textSongBrief, songBrief);
});
