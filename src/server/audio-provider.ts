import type { AppEnv } from "./env";
import { positiveInt } from "./env";
import { falAudioModel, falClient, requireFalKey } from "./fal";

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

export type AudioPoll = {
  state: "queued" | "processing" | "completed";
  providerStatus: string;
  metadata: Record<string, unknown>;
};

export type AudioOutput = {
  url: string;
  contentType: string | null;
  fileSize: number | null;
  durationMs: number | null;
  providerCostMicrousd: number;
};

type FalAudioFile = { url?: string; content_type?: string; file_size?: number };

function defaultStyle(style: string | null): string {
  return style?.trim() || "Modern hip-hop rap, punchy drums, warm bass, clear lead vocal, confident natural flow";
}

export async function submitAudioJob(
  env: AppEnv,
  input: { lyrics: string; style: string | null; usageTier: UsageTier; idempotencyKey: string },
): Promise<AudioSubmission> {
  if (env.AUDIO_PROVIDER_MODE === "fixture" && env.NODE_ENV !== "production") {
    return {
      externalJobId: `fixture_${crypto.randomUUID()}`,
      provider: "fixture",
      model: "fixture-no-audio",
      providerStatus: "accepted_no_output",
    };
  }
  if (env.AUDIO_PROVIDER_MODE !== "fal") throw new Error("AUDIO_PROVIDER_NOT_SELECTED");
  if (input.lyrics.length > 3500) throw new Error("AUDIO_LYRICS_TOO_LONG");
  const model = falAudioModel(env);
  const submission = await falClient(env).queue.submit(model, {
    input: {
      prompt: defaultStyle(input.style),
      lyrics: input.lyrics,
      lyrics_optimizer: false,
      is_instrumental: false,
      audio_setting: { sample_rate: 44100, bitrate: 256000, format: "mp3" },
    },
    // fal's hosted models currently create the CDN object under the model app,
    // so a caller-private ACL cannot be read back with our account token. Keep
    // the opaque provider URL short-lived, copy it immediately, and make only
    // the canonical R2 object private to the signed-in user.
    storageSettings: { expiresIn: "1h", initialAcl: { default: "allow" } },
  });
  return {
    externalJobId: submission.request_id,
    provider: "fal",
    model,
    providerStatus: submission.status,
  };
}

export async function pollAudioJob(env: AppEnv, model: string, externalJobId: string): Promise<AudioPoll> {
  if (env.AUDIO_PROVIDER_MODE !== "fal") throw new Error("AUDIO_PROVIDER_NOT_SELECTED");
  const status = await falClient(env).queue.status(model, { requestId: externalJobId, logs: false });
  const metadata: Record<string, unknown> = { requestId: status.request_id, status: status.status };
  if (status.status === "IN_QUEUE") metadata.queuePosition = status.queue_position;
  if (status.status === "COMPLETED" && status.metrics?.inference_time != null) {
    metadata.inferenceTime = status.metrics.inference_time;
  }
  return {
    state: status.status === "COMPLETED" ? "completed" : status.status === "IN_PROGRESS" ? "processing" : "queued",
    providerStatus: status.status,
    metadata,
  };
}

export async function getAudioResult(env: AppEnv, model: string, externalJobId: string): Promise<AudioOutput> {
  if (env.AUDIO_PROVIDER_MODE !== "fal") throw new Error("AUDIO_PROVIDER_NOT_SELECTED");
  const result = await falClient(env).queue.result(model, { requestId: externalJobId });
  const file = (result.data as { audio?: FalAudioFile | string } | undefined)?.audio;
  const audio = typeof file === "string" ? { url: file } : file;
  if (!audio?.url) throw new Error("FAL_AUDIO_INVALID_OUTPUT");
  return {
    url: audio.url,
    contentType: audio.content_type ?? null,
    fileSize: Number.isSafeInteger(audio.file_size) ? audio.file_size! : null,
    durationMs: null,
    providerCostMicrousd: positiveInt(env.FAL_AUDIO_COST_MICROUSD, 150_000),
  };
}

function trustedFalMediaUrl(value: string): URL {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("FAL_AUDIO_URL_UNTRUSTED");
  }
  if (url.protocol !== "https:" || (url.hostname !== "fal.media" && !url.hostname.endsWith(".fal.media"))) {
    throw new Error("FAL_AUDIO_URL_UNTRUSTED");
  }
  return url;
}

function looksLikeMp3(bytes: Uint8Array): boolean {
  return bytes.length >= 3 && (
    (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33)
    || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)
  );
}

async function boundedBytes(response: Response, maxBytes: number): Promise<ArrayBuffer> {
  if (!response.body) throw new Error("FAL_AUDIO_DOWNLOAD_FAILED");
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new Error("FAL_AUDIO_TOO_LARGE");
    }
    chunks.push(value);
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return merged.buffer;
}

export async function downloadAudioResult(
  env: AppEnv,
  output: AudioOutput,
): Promise<{ bytes: ArrayBuffer; mimeType: string }> {
  const url = trustedFalMediaUrl(output.url);
  const maxBytes = positiveInt(env.MAX_PROVIDER_AUDIO_BYTES, 25 * 1024 * 1024);
  if (output.fileSize != null && output.fileSize > maxBytes) throw new Error("FAL_AUDIO_TOO_LARGE");
  let response: Response;
  try {
    response = await fetch(url, {
      // fal CDN may perform an internal edge redirect for large media. This
      // request carries no credential, while the downloaded body remains
      // bounded and MP3-signature checked before private R2 persistence.
      redirect: "follow",
      signal: AbortSignal.timeout(45_000),
    });
  } catch {
    throw new Error("FAL_AUDIO_DOWNLOAD_FAILED");
  }
  if (response.status === 401 || response.status === 403) throw new Error("FAL_AUDIO_ACCESS_DENIED");
  if (!response.ok) throw new Error("FAL_AUDIO_DOWNLOAD_FAILED");
  const declaredLength = Number.parseInt(response.headers.get("content-length") ?? "", 10);
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) throw new Error("FAL_AUDIO_TOO_LARGE");
  const bytes = await boundedBytes(response, maxBytes);
  if (!looksLikeMp3(new Uint8Array(bytes))) throw new Error("FAL_AUDIO_TYPE_INVALID");
  const headerType = response.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase();
  const providerType = output.contentType?.split(";", 1)[0].trim().toLowerCase();
  const mimeType = headerType?.startsWith("audio/") ? headerType : providerType?.startsWith("audio/") ? providerType : "audio/mpeg";
  return { bytes, mimeType };
}
