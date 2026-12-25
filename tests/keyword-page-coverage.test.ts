import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { composeLyricsBrief } from "../src/lib/lyrics-brief";
import { MERGED_PATHS, MERGED_REDIRECTS, RETAINED_TOOL_PATHS } from "../src/lib/merged-redirects";
import { boundaryAnswer, lyricsThenAudioAnswer } from "../src/lib/plans";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const retainedPages = [
  ["src/app/page.tsx", "Rap Generator"],
  ["src/app/rap-line-generator/page.tsx", "Rap Line Generator"],
  ["src/app/freestyle-rap-generator/page.tsx", "Freestyle Rap Generator"],
  ["src/app/rap-battle-generator/page.tsx", "Rap Battle Generator"],
  ["src/app/diss-track-generator/page.tsx", "Diss Track Generator"],
  ["src/app/birthday-rap-generator/page.tsx", "Birthday Rap Generator"],
  ["src/app/rap-name-generator/page.tsx", "Rap Name Generator"],
] as const;

const marketingSurfaces = [
  ...retainedPages.map(([path]) => path),
  "src/components/sections/HomeSections.tsx",
  "src/components/sections/FAQSection.tsx",
  "src/components/layout/Footer.tsx",
  "src/components/sections/ToolLanding.tsx",
  "src/app/examples/page.tsx",
  "src/app/pricing/Estimate.tsx",
];

test("retained acquisition pages keep their intentional titles", () => {
  for (const [path, phrase] of retainedPages) {
    assert.match(read(path), new RegExp(phrase));
  }
});

test("merged synonym routes are gone so they cannot serve 200", () => {
  for (const path of MERGED_PATHS) {
    const dir = `src/app${path}`;
    assert.equal(existsSync(new URL(`../${dir}/page.tsx`, import.meta.url)), false, `${dir} must be removed`);
  }
});

test("retained acquisition pages are discoverable through the sitemap", () => {
  const sitemap = read("src/app/sitemap.ts");
  for (const route of RETAINED_TOOL_PATHS) {
    if (route === "/") assert.ok(sitemap.includes('"/"'), "homepage is missing from the sitemap");
    else assert.ok(sitemap.includes(`"${route}"`), `${route} is missing from the sitemap`);
  }
  for (const path of MERGED_PATHS) {
    assert.equal(sitemap.includes(`"${path}"`), false, `${path} must stay out of the sitemap`);
  }
});

test("retired /faq route redirects home and stays out of the sitemap", () => {
  const sitemap = read("src/app/sitemap.ts");
  assert.ok(!sitemap.includes('"/faq"'), "/faq must stay out of the sitemap");
  const middleware = read("src/middleware.ts");
  assert.ok(middleware.includes('pathname === "/faq"'), "middleware must intercept /faq");
  assert.ok(middleware.includes(", 301"), "/faq redirect must return 301");
});

test("every retained acquisition page declares a self canonical", () => {
  assert.match(read("src/app/page.tsx"), /rel="canonical" href="https:\/\/rapgenerator\.tools\/"/);
  for (const [path] of retainedPages) {
    if (path === "src/app/page.tsx") continue;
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
  for (const path of ["src/app/page.tsx", "src/app/diss-track-generator/page.tsx", "src/app/birthday-rap-generator/page.tsx"]) {
    const page = read(path);
    if (path !== "src/app/page.tsx") {
      assert.match(page, /lyricsThenAudioAnswer/);
      assert.match(page, /boundaryAnswer/);
    }
    if (path === "src/app/page.tsx") assert.match(page, /rel="canonical" href="https:\/\/rapgenerator\.tools\/"/);
    else assert.match(page, /canonical:\s*["']\/[a-z0-9-]+["']/);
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

test("homepage covers the merged core intents without unpublished claims", () => {
  const home = [read("src/app/page.tsx"), read("src/components/sections/HomeSections.tsx"), read("src/components/sections/FAQSection.tsx"), read("src/components/sections/HomeStudio.tsx")].join("\n");
  assert.match(home, /AI rap generator/i);
  assert.match(home, /rap song generator/i);
  assert.match(home, /rap lyrics generator/i);
  assert.match(home, /guided-ai/);
  assert.match(home, /song-structure/);
  assert.match(home, /text-to-rap-song/);
  assert.doesNotMatch(home, /semrush|keyword difficulty|\bKD\b|\bCPC\b/i);
  assert.doesNotMatch(home, /wu-tang|post malone|voice chang|mashup|gangsta/i);
  assert.doesNotMatch(home, /testimonial|rated 5|five stars/i);
});

test("partial-lyric and occasion pages keep distinct jobs", () => {
  const lines = read("src/app/rap-line-generator/page.tsx") + read("src/components/sections/LineModeStudio.tsx");
  const birthday = read("src/app/birthday-rap-generator/page.tsx") + read("src/components/sections/OccasionStudio.tsx");
  const diss = read("src/app/diss-track-generator/page.tsx") + read("src/components/sections/DissRoastStudio.tsx");
  assert.match(lines, /Next Line/);
  assert.match(lines, /Punchline/);
  assert.match(lines, /rap-verse/);
  assert.match(lines, /rap-hook/);
  assert.match(birthday, /tribute rap/i);
  assert.match(birthday, /friend-group rap/i);
  assert.match(diss, /Short roast/);
  assert.match(diss, /rap diss track generator/i);
});

test("tool-page copy does not advertise the unreleased section-rewrite UI", () => {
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

test("footer, related tools, and marketing surfaces do not link to merged URLs", () => {
  const sources = [
    "src/components/layout/Footer.tsx",
    "src/components/sections/ToolLanding.tsx",
    "src/components/sections/HomeSections.tsx",
    "src/components/sections/FAQSection.tsx",
    "src/app/page.tsx",
    ...readdirSync(new URL("../src/app", import.meta.url), { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && existsSync(new URL(`../src/app/${entry.name}/page.tsx`, import.meta.url)))
      .map((entry) => `src/app/${entry.name}/page.tsx`),
  ];
  for (const path of sources) {
    const text = read(path);
    for (const merged of MERGED_PATHS) {
      assert.equal(text.includes(`"${merged}"`) || text.includes(`'${merged}'`) || text.includes(`href="${merged}"`), false, `${path} still links to ${merged}`);
    }
  }
  assert.equal(Object.keys(MERGED_REDIRECTS).length, 14);
});
