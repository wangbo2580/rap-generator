const prefixes = ["Midnight", "Northside", "Golden", "True", "Pocket", "Rooftop", "Static", "Velvet"];
const nouns = ["Cadence", "Chapter", "Signal", "Echo", "Story", "Tempo", "Cipher", "Verse"];
const voices = [
  ["Quiet observer", "I write in the margins while the train rolls by,\nNAME in the glass when the lights hit my side."],
  ["Crowd leader", "Left side clap twice, right side do the same,\nNAME on the mic, now you know my name."],
  ["Punchline writer", "NAME, walked in with a pen and a grin,\nGot the whole room laughing before the drums kicked in."],
  ["Underdog", "I cut my first take on a cracked phone screen,\nNAME, still chasing that kitchen-table dream."],
  ["Storyteller", "NAME, let me take it back a year,\nTwo chairs on the porch and a busted chandelier."],
  ["Rhythm specialist", "Tap on the dashboard, kick on the floor,\nNAME, give the back row four more."],
];

export function nameSet(traits: string, theme: string, seed: number) {
  let hash = 0;
  for (const char of traits.trim() + "|" + theme.trim()) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return voices.map(([voice, intro], i) => {
    const name = prefixes[(hash + seed + i * 3) % 8] + " " + nouns[((hash >>> 8) + seed * 3 + i * 5) % 8];
    return { name, persona: voice + " · " + traits.trim() + " · " + (theme.trim() || "story-first bars"), intro: intro.replace("NAME", name) };
  });
}

export const promptParts = {
  Scene: ["The last bus is pulling away with my demo on the seat.", "My little sister found my first recording before the talent show.", "The power went out halfway through my first paid set."],
  Mood: ["Keep a straight face while everything goes wrong.", "Let relief take over in the last bar.", "Start nervous and finish with a quiet brag."],
  Delivery: ["Boom bap at 92 BPM with a pause after each punchline.", "Triplet flow with one ad-lib at the end.", "Spoken delivery over a sparse kick and snare."],
  Rhyme: ["End on night, light, right and flight.", "Use two couplets with a new rhyme in bar three.", "Put one internal rhyme in each bar."],
};
export type PromptChoice = Record<keyof typeof promptParts, number>;

export function buildPrompt(choice: PromptChoice) {
  return ["Write four bars in first person.", ...Object.entries(promptParts).map(([key, options]) =>
    options[choice[key as keyof PromptChoice]])].join(" ");
}
