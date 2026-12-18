// One cue per part of a short scene, in performance order.
const banks = [
  ["receipt", "ticket", "pencil", "napkin", "postcard", "wrapper", "notebook", "marker", "flyer", "stamp", "crayon", "photo"],
  ["subway", "train", "bus", "taxi", "ferry", "tram", "bike", "scooter", "van", "car", "skateboard", "coach"],
  ["sunrise", "midnight", "thunder", "sunset", "dawn", "daybreak", "moonlight", "twilight", "noon", "dusk", "nightfall", "sundown"],
  ["mic", "stage", "show", "crowd", "club", "jam", "booth", "spotlight", "gig", "battle", "concert", "session"],
];

export const initialCues = banks.map(bank => bank[0]);

export function nextCues(previous: string[], only?: number, random = Math.random) {
  return banks.map((bank, i) => {
    if (only !== undefined && i !== only) return previous[i];
    const options = bank.filter(word => word !== previous[i]);
    return options[Math.floor(random() * options.length)];
  });
}

export function practiceVerse([object, ride, time, place]: string[]) {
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
