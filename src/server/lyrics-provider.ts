import type { AppEnv } from "./env";
import { isFixtureAllowed } from "./env";

export type LyricsMode = "rap" | "diss" | "roast";
export type LyricsRequest = {
  mode: LyricsMode;
  brief: string;
  tone: string | null;
  clean: boolean;
  structure: "short" | "standard";
};
export type LyricsResult = {
  lyrics: string;
  structure: { sections: Array<{ type: "verse" | "hook"; text: string }> };
  provider: string;
  model: string;
  promptVersion: string;
  costMicrousd: number | null;
};

function fixtureLyrics(input: LyricsRequest): LyricsResult {
  const subject = input.brief.trim().replace(/\s+/g, " ").slice(0, 96);
  const qualifier = input.clean ? "clean" : "explicit-allowed";
  const verse = `You gave the room a story: ${subject}.\nNow shape the details into a ${qualifier} ${input.mode} verse.`;
  const hook = "Keep the true part close, let the rhythm carry it home.";
  return {
    lyrics: `[Verse]\n${verse}\n\n[Hook]\n${hook}`,
    structure: { sections: [{ type: "verse", text: verse }, { type: "hook", text: hook }] },
    provider: "fixture",
    model: "fixture-v1",
    promptVersion: "lyrics-v1",
    costMicrousd: 0,
  };
}

export async function generateLyrics(env: AppEnv, input: LyricsRequest): Promise<LyricsResult> {
  if (env.LYRICS_PROVIDER_MODE === "fixture" && isFixtureAllowed(env)) return fixtureLyrics(input);
  throw new Error("LYRICS_PROVIDER_NOT_SELECTED");
}
