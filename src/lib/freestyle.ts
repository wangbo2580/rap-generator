// One cue per part of a short scene, in performance order.
const banks = [
  ["receipt", "ticket", "pencil", "napkin", "postcard", "wrapper", "notebook", "marker", "flyer", "stamp", "crayon", "photo"],
  ["subway", "train", "bus", "taxi", "ferry", "tram", "bike", "scooter", "van", "car", "skateboard", "coach"],
  ["sunrise", "midnight", "thunder", "sunset", "dawn", "daybreak", "moonlight", "twilight", "noon", "dusk", "nightfall", "sundown"],
  ["mic", "stage", "show", "crowd", "club", "jam", "booth", "spotlight", "gig", "battle", "concert", "session"],
];

export const initialCues = banks.map(bank => bank[0]);
export const cueChoices = banks.flat().sort();
export const cueLevels = [
  { label: "Easy", words: ["stamp", "bus", "noon", "stage"], hint: "Start with four short words. Say one clear action for each." },
  { label: "Medium", words: ["ticket", "ferry", "sunset", "spotlight"], hint: "Fit the longer words into a single trip from the dock to a show." },
  { label: "Hard", words: ["concert", "daybreak", "skateboard", "postcard"], hint: "Tell the story backwards. End with the invitation that started it." },
];

export function cueError(words: string[]) {
  if (words.length !== 4 || words.some(word => !cueChoices.includes(word))) return "Choose a word in each of the four slots.";
  if (new Set(words).size !== 4) return "Choose four different words. Replace the repeated cue.";
  return "";
}

// Missed cues stay in encounter order. A new skip goes behind any earlier backlog.
export function retrySet(missed: string[], current: string[]) {
  const queue = [...new Set(missed)];
  const words = [...new Set([...queue, ...current])].slice(0, 4);
  return { words, waiting: queue.slice(4) };
}

export function nextCues(previous: string[], only?: number, random = Math.random) {
  return banks.map((bank, i) => {
    if (only !== undefined && i !== only) return previous[i];
    const options = bank.filter(word => !previous.includes(word));
    return options[Math.floor(random() * options.length)];
  });
}

export function practiceVerse([object, ride, time, place]: string[]) {
  // A custom or retry set can put any cue in any slot.
  if (![object, ride, time, place].every((word, i) => banks[i].includes(word))) {
    return [
      "I write “" + object + "” on the back of my hand,",
      "One little clue to a much bigger plan.",
      "You call out “" + ride + "” from the end of the line,",
      "I work it right in without losing time.",
      "The crowd chants “" + time + "” and I let it ring,",
      "One voice cracks and the whole room sings.",
      "I save “" + place + "” for a quiet close,",
      "Then open my hand so the first word shows.",
    ].join("\n");
  }
  return [
    "One " + object + " left on the diner floor,",
    "I pick it up as they lock the door.",
    "The " + ride + " rolls past the old arcade,",
    "I tap out a beat to the noise it made.",
    "By " + time + " I know how the first lines go,",
    "Two beats quick and the next two slow.",
    "At the " + place + " I step up to the line,",
    "One more breath and the last word’s mine.",
  ].join("\n");
}
