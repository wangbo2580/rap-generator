export const formats = {
  "song-hook": "Write [Hook], [Verse 1], [Hook], [Verse 2], [Hook]. Repeat the same four hook lines each time. Use eight bars per verse.",
  "song-verse": "Write [Verse 1], [Hook], [Verse 2], [Hook]. Eight bars per verse and the same four-line hook twice.",
  "song-short": "Write [Intro], [Hook], [Verse], [Hook], [Outro]. Two-line intro and outro, eight-bar verse, same four-line hook twice.",
  "lyrics-8": "Write [Verse] with exactly 8 bars followed by a 4-line [Hook].",
  "lyrics-16": "Write [Verse] with exactly 16 bars followed by a 4-line [Hook].",
  "battle-1": "Write one round only. Label each turn [Round 1 — Name]. Give each side four lines. The reply must flip the opener's claim. No hook.",
  "battle-2": "Write two rounds. Label all four turns [Round 1 — Name] or [Round 2 — Name]. Give each side four lines per round. Answer the previous claim each time. No hook.",
  "practice-8": "Write one 8-bar [Verse], two bars per cue in order. No hook.",
  "practice-16": "Write one 16-bar [Verse], four bars per cue in order. No hook.",
  "practice-24": "Write one 24-bar [Verse], six bars per cue in order. No hook.",
  "diss-track": "Write one playful, one-sided track with a [Verse 1], a [Hook] returning to the joke and a [Verse 2] with a friendly payoff. Respect all exclusions. No dialogue.",
};

export type DraftFormat = keyof typeof formats;

export function validFormat(value: unknown, mode: string): value is DraftFormat {
  if (typeof value !== "string" || !Object.hasOwn(formats, value)) return false;
  return value.startsWith("battle-") || value === "diss-track" ? mode === "diss" : mode === "rap";
}
