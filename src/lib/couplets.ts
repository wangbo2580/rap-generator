export const families = [
  ["train", "rain", "lane", "chain", "pain", "brain", "again", "plain", "gain", "main"],
  ["light", "night", "bright", "flight", "right", "write", "sight", "fight", "tight", "white"],
  ["time", "rhyme", "climb", "prime", "crime", "dime", "chime", "line"],
  ["beat", "street", "feet", "seat", "heat", "meet", "sweet", "repeat"],
  ["flow", "show", "glow", "go", "slow", "know", "snow", "grow", "below"],
  ["day", "way", "say", "play", "stay", "away", "pay", "gray", "spray"],
  ["track", "back", "black", "stack", "pack", "crack", "snack", "attack"],
  ["dream", "team", "stream", "seam", "steam", "beam", "scheme", "cream"],
];

const answers = [
  ["A paper cup of coffee and a coat full of rain.", "I drew a new map in the slowest lane.", "My keys kept a rhythm on a bicycle chain."],
  ["One lamp in the kitchen cut a hole in the night.", "I wrote my whole plan by the fridge door light.", "Every folded-up note took a different flight."],
  ["The stairs kept count on the long way I climb.", "I let the kettle whistle through the gap in my rhyme.", "My watch lost a hand but I still made time."],
  ["The shutters clapped twice down an empty street.", "Even my shadow had to move its feet.", "A loose wheel on my bag kept a crooked beat."],
  ["I let the whole block watch the windows glow.", "The fare was my last but I still made the show.", "A chalk arrow told me which way to go."],
  ["I took the long route just to learn my way.", "A busker made a stage out of half a day.", "My pockets held a ticket and a week of pay."],
  ["The echo in the tunnel sent my own words back.", "I built a little stage by the railway track.", "My notebook split wide at the first loud crack."],
  ["A light through the blinds put a stripe on my dream.", "I drew the whole skyline in the window steam.", "One voice in the stairwell turned into a team."],
];

function lastWord(s: string) {
  return s.toLowerCase().trim().match(/[a-z]+(?=[^a-z]*$)/)?.[0] ?? "";
}
export function suggestedFamily(line: string) {
  return families.findIndex(words => words.includes(lastWord(line)));
}
export function nextLines(line: string, family: number) {
  return answers[family].filter(bar => lastWord(bar) !== lastWord(line)).slice(0, 2);
}

export const angles = ["Wordplay", "Exaggeration", "Deadpan"];
export const sets = [
  { label: "Big talk", setup: "You said your new track shook the whole block.",
    ends: ["It dropped so hard the play count hit the floor.", "The cracks in the sidewalk applied for a tour.", "I checked with the neighbors. They slept till four."] },
  { label: "Always late", setup: "You told the whole room you were right on time.",
    ends: ["Your watch took a break and clocked out first.", "Even your echo had to catch the next train.", "We saved you a seat at yesterday’s show."] },
  { label: "Big budget", setup: "You said your new deal had a few extra zeros.",
    ends: ["I saw the fine print. They were all before the point.", "Your bank sent a search party out for the one.", "Turns out you meant the number on hold."] },
];

export const battleKey = "rg-punch-pick-v1";
export function pendingPick(raw: string | null, now: number) {
  if (!raw) return "";
  try {
    const pick = JSON.parse(raw);
    if (typeof pick?.lyrics === "string" && pick.lyrics.trim() && pick.lyrics.length <= 3500 &&
        Number.isFinite(pick.until) && pick.until > now && pick.until <= now + 600000) return pick.lyrics as string;
  } catch { /* Leave the saved battle untouched. */ }
  return "";
}
