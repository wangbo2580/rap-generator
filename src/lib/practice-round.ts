import { cueChoices, cueError, initialCues } from "./freestyle";

export type PracticeRound = {
  words: string[];
  seconds: number;
  remaining: number;
  index: number;
  status: "idle" | "running" | "paused" | "done";
  mode: "displayed" | "random" | "replay" | "skipped" | "prompt";
  skipped: string[];
  waiting: string[];
};

export function freshRound(words = initialCues, seconds = 8): PracticeRound {
  return {
    words, seconds, remaining: seconds, index: 0, status: "idle",
    mode: words === initialCues ? "displayed" : "prompt", skipped: [], waiting: [],
  };
}

export const roundKey = "rg-freestyle-round-1";
export const promptKey = "rg-freestyle-cues-1";
const lifetime = 30 * 60 * 1000;

// Only built-in cue IDs and timer settings belong in a tab snapshot.
export function saveRound(round: PracticeRound, now: number) {
  const ids = (words: string[]) => words.map(word => cueChoices.indexOf(word));
  const { words, skipped, waiting, status, index, seconds, remaining, mode } = round;
  return JSON.stringify({
    words: ids(words), skipped: ids(skipped), waiting: ids(waiting), index, seconds, remaining,
    status: status === "running" ? "paused" : status, mode, until: now + lifetime,
  });
}

export function readRound(raw: string | null, now: number): PracticeRound | null {
  if (!raw || raw.length > 1500) return null;
  try {
    const value = JSON.parse(raw);
    const { seconds, remaining, status, index, mode, until } = value;
    if (!Number.isFinite(until) || until <= now || until > now + lifetime ||
        ![4, 8, 12, 16].includes(seconds) || !Number.isInteger(index) || index < 0 || index > 3 ||
        !["idle", "paused", "done"].includes(status) || !Number.isInteger(remaining) ||
        remaining < (status === "done" ? 0 : 1) || remaining > seconds ||
        !["displayed", "random", "replay", "skipped", "prompt"].includes(mode)) return null;
    const decode = (ids: number[]) => ids.map(id => {
      if (!Number.isInteger(id) || !cueChoices[id]) throw new Error("Invalid cue");
      return cueChoices[id];
    });
    const words = decode(value.words);
    if (cueError(words)) return null;
    return { words, seconds, remaining, index, status, mode, skipped: decode(value.skipped), waiting: decode(value.waiting) };
  } catch {
    return null;
  }
}
