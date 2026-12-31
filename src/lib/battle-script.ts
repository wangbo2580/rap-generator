// Edits belong to a speaker and a round, never to a screen position.
export function arrangeBattle(names: string[], lines: string[], reversed: boolean, two: boolean) {
  const speakers = names.map(name => name.trim());
  const order = reversed ? [1, 0, 3, 2] : [0, 1, 2, 3];
  const turns = order.slice(0, two ? 4 : 2).map((slot, i) => ({
    slot, title: "Round " + (i < 2 ? 1 : 2) + " — " + speakers[slot % 2],
    text: lines[slot],
  }));
  const validNames = speakers.every(Boolean) && speakers[0].toLowerCase() !== speakers[1].toLowerCase();
  const lyrics = turns.map(turn => "[" + turn.title + "]\n" + turn.text).join("\n\n");
  const ready = validNames && turns.every(turn => turn.text.trim()) && lyrics.length <= 3500;
  return { turns, validNames, ready, lyrics };
}

export function replyCue(turn: string) {
  return turn.trim().split("\n").at(-1)?.trim() ?? "";
}
