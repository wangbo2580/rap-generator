import { pendingPick } from "./couplets";

export const scenes = [
  { label: "First show", place: "the basement show", moment: "The mic cut out", quote: "Keep going" },
  { label: "Last shot", place: "the school gym", moment: "The ball hit the rim", quote: "One more try" },
];

export function perspectives(place: string, moment: string, quote: string) {
  const where = place.trim();
  const event = moment.trim();
  const words = quote.trim();
  return [
    [
      "At " + where + ", my hands went cold",
      "Had a brave face on, but the seams wouldn’t hold",
      event,
      "One little second and the room stretched wide",
      "“" + words + "” came a voice from the side",
      "I let one breath out, took a step instead",
      "Left that perfect ending in the back of my head",
      "Walked out taller for the step I chose",
    ],
    [
      "At " + where + ", I stood by the door",
      "Watched you trace a little circle on the floor",
      event,
      "I saw you look around like the room might leave",
      "“" + words + "” was all I had up my sleeve",
      "You took one step, then you looked my way",
      "I came to watch, didn’t know what to say",
      "Now I borrow your step on my hardest days",
    ],
  ].map(lines => lines.join("\n"));
}

export const jokes = [
  { label: "Late arrival", line: "You text “outside” while you’re still finding shoes", twist: "Even the clock took a seat for the news" },
  { label: "Meal prep", line: "You packed lunch for a week, then ordered a pie", twist: "Five little boxes watched the bike go by" },
  { label: "Group chat", line: "You call it a quick note, then send us part three", twist: "The group chat just asked for a booking fee" },
];

export function roast(line: string, twist: string, self: boolean) {
  return [line.trim(), twist.trim(), ...(self
    ? ["I’d talk a big game, but the joke’s on me", "That list of bad habits reads like my diary"]
    : ["We laugh till the table starts keeping the beat", "Still saving you the very best seat"])].join("\n");
}

export const roastKey = "rg-roast-review-v1";
export const lifetime = 600000;
export const usable = (text: string) => text.trim().length >= 20 && text.length <= 3500;
export function readRoast(raw: string | null, now: number) {
  const text = pendingPick(raw, now);
  return usable(text) ? text : "";
}
