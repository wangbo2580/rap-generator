import type { AppEnv } from "./env";

export type UsageTier = "standard" | "distribution" | "sync";
export const CREDIT_COSTS: Readonly<Record<UsageTier, number>> = Object.freeze({
  standard: 100,
  distribution: 110,
  sync: 270,
});

export type AudioSubmission = {
  externalJobId: string;
  provider: string;
  model: string;
  providerStatus: string;
};

export async function submitAudioJob(
  env: AppEnv,
  _input: { lyrics: string; style: string | null; usageTier: UsageTier; idempotencyKey: string },
): Promise<AudioSubmission> {
  if (env.AUDIO_PROVIDER_MODE === "fixture" && env.NODE_ENV !== "production") {
    return {
      externalJobId: `fixture_${crypto.randomUUID()}`,
      provider: "fixture",
      model: "fixture-no-audio",
      providerStatus: "accepted_no_output",
    };
  }
  throw new Error("AUDIO_PROVIDER_NOT_SELECTED");
}
