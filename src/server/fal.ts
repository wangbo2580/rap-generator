import { createFalClient, type FalClient } from "@fal-ai/client";

import type { AppEnv } from "./env";

export const DEFAULT_FAL_LYRICS_MODEL = "qwen/qwen3-30b-a3b-instruct-2507";
export const DEFAULT_FAL_AUDIO_MODEL = "fal-ai/minimax-music/v2.6";

export function requireFalKey(env: AppEnv): string {
  const key = env.FAL_KEY?.trim();
  if (!key) throw new Error("FAL_KEY_MISSING");
  return key;
}

export function falClient(env: AppEnv): FalClient {
  return createFalClient({
    credentials: requireFalKey(env),
    fetch,
    // A model request can be billable. Avoid an implicit replay of POST requests;
    // the application owns retries and idempotency instead.
    retry: { maxRetries: 0 },
  });
}

export function falLyricsModel(env: AppEnv): string {
  return env.FAL_LYRICS_MODEL?.trim() || DEFAULT_FAL_LYRICS_MODEL;
}

export function falAudioModel(env: AppEnv): string {
  return env.FAL_AUDIO_MODEL?.trim() || DEFAULT_FAL_AUDIO_MODEL;
}
