export type Occasion = "birthday" | "tribute" | "friends";

export type Details = {
  name: string;
  partner: string;
  memory: string;
};

export const samples: Record<Occasion, Details> = {
  birthday: { name: "Nia", partner: "", memory: "You flip the pancakes with the music up high" },
  tribute: { name: "Coach Ren", partner: "", memory: "You stayed for one more lap in the rain" },
  friends: { name: "Jo", partner: "Kit", memory: "We paused the match to split the last bowl" },
};

export function canWrite({ name, memory, partner }: Details, group: boolean) {
  return !!(name.trim() && memory.trim() && (!group ||
    (partner.trim() && partner.trim().toLowerCase() !== name.trim().toLowerCase())));
}

export function writeCard(mode: Occasion, details: Details, playful: boolean) {
  const name = details.name.trim(), memory = details.memory.trim();
  if (mode === "friends") return [
    "Who put the whole night on hold?",
    memory,
    "We came for the win, let the scoreboard slide,",
    "Still got the best team sitting by my side.",
  ].join("\n");
  if (mode === "tribute") return [
    name + ", I keep coming back to that day.",
    memory,
    "Now when somebody needs me, I stay too.",
    "That little bit of time came straight from you.",
  ].join("\n");
  return (playful ? [
    name + ", we tried to keep this party quiet.",
    memory,
    "One friend starts clapping, the rest join in,",
    "Happy birthday! Let the noise begin.",
  ] : [
    name + ", here’s the part of the year I’d replay.",
    memory,
    "Happy birthday, of all the gifts I could bring,",
    "I’d give you back the joy you put in everything.",
  ]).join("\n");
}

export function tributeChecks(text: string, details: Details) {
  const lines = text.split("\n").map(line => line.trim());
  const first = lines[0], name = details.name.trim();
  return {
    name: !!name && first.startsWith(name) && /^(?:$|[ ,.!?—])/.test(first.slice(name.length)),
    memory: !!details.memory.trim() && lines.includes(details.memory.trim()),
  };
}

export function labelParts(text: string, details: Details, swap: boolean) {
  const readers = [details.name.trim(), details.partner.trim()];
  if (swap) readers.reverse();
  let i = 0;
  return text.split("\n").map(line => line.trim() ? readers[i++ % 2] + ": " + line.trim() : "").join("\n");
}