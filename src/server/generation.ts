import type { AppEnv } from "./env";
import {
  CREDIT_COSTS,
  downloadAudioResult,
  getAudioResult,
  pollAudioJob,
  submitAudioJob,
  type UsageTier,
} from "./audio-provider";
import { releaseReservation, reserveCredits } from "./credits";
import { sha256Hex } from "./http";
import { assessSafety } from "./safety";

export async function createAudioGeneration(
  env: AppEnv,
  input: { userId: string; projectId: string; lyricsVersionId: string; usageTier: UsageTier; style: string | null; idempotencyKey: string },
): Promise<{ id: string; status: string; estimatedCredits: number }> {
  if (env.AUDIO_PROVIDER_MODE === "disabled" || (env.AUDIO_PROVIDER_MODE === "fixture" && env.NODE_ENV === "production")) {
    throw new Error("AUDIO_PROVIDER_NOT_SELECTED");
  }
  const version = await env.DB.prepare(
    `SELECT v.lyrics_text, p.status FROM lyrics_versions v
     JOIN lyrics_projects p ON p.id = v.project_id
     WHERE v.id = ?1 AND p.id = ?2 AND p.user_id = ?3 AND p.confirmed_version_id = v.id`,
  ).bind(input.lyricsVersionId, input.projectId, input.userId).first<{ lyrics_text: string; status: string }>();
  if (!version || version.status !== "confirmed") throw new Error("LYRICS_NOT_CONFIRMED");
  if (version.lyrics_text.length > 3500) throw new Error("AUDIO_LYRICS_TOO_LONG");
  const lyricsSafety = assessSafety({ brief: version.lyrics_text });
  if (lyricsSafety.decision === "block") throw new Error("AUDIO_LYRICS_BLOCKED");
  const styleSafety = assessSafety({ brief: "Create an original rap track.", style: input.style });
  if (styleSafety.decision === "block") throw new Error("AUDIO_STYLE_BLOCKED");
  const existing = await env.DB.prepare(
    `SELECT id, status, estimated_credits FROM generations WHERE idempotency_key = ?1 AND user_id = ?2`,
  ).bind(input.idempotencyKey, input.userId).first<{ id: string; status: string; estimated_credits: number }>();
  if (existing) return { id: existing.id, status: existing.status, estimatedCredits: existing.estimated_credits };
  const id = crypto.randomUUID();
  const credits = CREDIT_COSTS[input.usageTier];
  await env.DB.prepare(
    `INSERT INTO generations
     (id, user_id, project_id, lyrics_version_id, idempotency_key, usage_tier, estimated_credits, status)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 'reserved')`,
  ).bind(id, input.userId, input.projectId, input.lyricsVersionId, input.idempotencyKey, input.usageTier, credits).run();
  const reservation = await reserveCredits(env, { userId: input.userId, generationId: id, credits });
  if (!reservation) {
    await env.DB.prepare(
      `UPDATE generations SET status = 'failed', error_code = 'INSUFFICIENT_CREDITS', updated_at = CURRENT_TIMESTAMP,
       completed_at = CURRENT_TIMESTAMP WHERE id = ?1 AND status = 'reserved'`,
    ).bind(id).run();
    throw new Error("INSUFFICIENT_CREDITS");
  }
  try {
    const submission = await submitAudioJob(env, {
      lyrics: version.lyrics_text,
      style: styleSafety.sanitizedStyle,
      usageTier: input.usageTier,
      idempotencyKey: input.idempotencyKey,
    });
    await env.DB.batch([
      env.DB.prepare(
        `INSERT INTO provider_jobs
         (id, generation_id, provider, external_job_id, idempotency_key, provider_status)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)`,
      ).bind(crypto.randomUUID(), id, submission.provider, submission.externalJobId, `provider:${input.idempotencyKey}`, submission.providerStatus),
      env.DB.prepare(
        `UPDATE generations SET status = 'submitted', provider = ?2, model = ?3, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?1 AND status = 'reserved'`,
      ).bind(id, submission.provider, submission.model),
    ]);
    return { id, status: "submitted", estimatedCredits: credits };
  } catch (error) {
    await releaseReservation(env, id);
    await env.DB.prepare(
      `UPDATE generations SET status = 'refunded', error_code = ?2, updated_at = CURRENT_TIMESTAMP,
       completed_at = CURRENT_TIMESTAMP WHERE id = ?1 AND status = 'reserved'`,
    ).bind(id, error instanceof Error ? error.message : "PROVIDER_SUBMIT_FAILED").run();
    throw error;
  }
}

export async function completeAudioGeneration(
  env: AppEnv,
  input: { generationId: string; bytes: ArrayBuffer; mimeType: string; durationMs: number | null; providerCostMicrousd: number; licenseTier: string },
): Promise<void> {
  const generation = await env.DB.prepare(
    `SELECT id, user_id, status FROM generations WHERE id = ?1`,
  ).bind(input.generationId).first<{ id: string; user_id: string; status: string }>();
  if (!generation) throw new Error("GENERATION_NOT_FOUND");
  if (generation.status === "completed") return;
  if (!["submitted", "processing"].includes(generation.status)) throw new Error("GENERATION_NOT_COMPLETABLE");
  const assetId = crypto.randomUUID();
  const objectKey = `private/${generation.user_id}/${input.generationId}.mp3`;
  const hash = await sha256Hex(input.bytes);
  await env.AUDIO.put(objectKey, input.bytes, { httpMetadata: { contentType: input.mimeType }, customMetadata: { aiGenerated: "true" } });
  try {
    const results = await env.DB.batch([
      env.DB.prepare(
        `INSERT OR IGNORE INTO assets
         (id, user_id, object_key, mime_type, byte_size, duration_ms, sha256)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)`,
      ).bind(assetId, generation.user_id, objectKey, input.mimeType, input.bytes.byteLength, input.durationMs, hash),
      env.DB.prepare(
        `UPDATE generations SET status = 'completed', settled_credits = estimated_credits, asset_id = ?2,
         provider_cost_microusd = ?3, license_tier = ?4, updated_at = CURRENT_TIMESTAMP, completed_at = CURRENT_TIMESTAMP
         WHERE id = ?1 AND status IN ('submitted', 'processing')`,
      ).bind(input.generationId, assetId, input.providerCostMicrousd, input.licenseTier),
      env.DB.prepare(
        `UPDATE credit_reservations SET status = 'settled', resolved_at = CURRENT_TIMESTAMP
         WHERE generation_id = ?1 AND status = 'reserved'
           AND EXISTS (SELECT 1 FROM generations WHERE id = ?1 AND status = 'completed')`,
      ).bind(input.generationId),
    ]);
    if (results[1].meta.changes !== 1) await env.AUDIO.delete(objectKey);
  } catch (error) {
    // R2 is written first so a generation can never point at a missing object.
    // If the atomic D1 transition fails, remove the otherwise orphaned object.
    await env.AUDIO.delete(objectKey).catch(() => undefined);
    throw error;
  }
}

export async function failAudioGeneration(env: AppEnv, generationId: string, errorCode: string): Promise<void> {
  const released = await releaseReservation(env, generationId);
  await env.DB.prepare(
    `UPDATE generations SET status = ?2, error_code = ?3, updated_at = CURRENT_TIMESTAMP,
     completed_at = CURRENT_TIMESTAMP WHERE id = ?1 AND status IN ('reserved', 'submitted', 'processing')`,
  ).bind(generationId, released ? "refunded" : "failed", errorCode).run();
}

type PendingAudioRow = {
  generation_id: string;
  status: string;
  usage_tier: UsageTier;
  model: string;
  external_job_id: string;
  retry_count: number;
};

const TERMINAL_OUTPUT_ERRORS = new Set([
  "FAL_AUDIO_INVALID_OUTPUT",
  "FAL_AUDIO_URL_UNTRUSTED",
  "FAL_AUDIO_ACCESS_DENIED",
  "FAL_AUDIO_TOO_LARGE",
  "FAL_AUDIO_TYPE_INVALID",
]);

function errorCode(error: unknown): string {
  return error instanceof Error ? error.message.slice(0, 120) : "PROVIDER_POLL_FAILED";
}

export async function refreshAudioGeneration(env: AppEnv, generationId: string): Promise<void> {
  if (env.AUDIO_PROVIDER_MODE !== "fal") return;
  const row = await env.DB.prepare(
    `SELECT g.id AS generation_id, g.status, g.usage_tier, g.model, g.retry_count, p.external_job_id
     FROM generations g JOIN provider_jobs p ON p.generation_id = g.id
     WHERE g.id = ?1 AND g.status IN ('submitted', 'processing') AND p.provider = 'fal'`,
  ).bind(generationId).first<PendingAudioRow>();
  if (!row) return;

  // Claim this poll so concurrent browser requests do not fan out to fal.
  const claim = await env.DB.prepare(
    `UPDATE provider_jobs SET last_poll_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
     WHERE generation_id = ?1 AND (last_poll_at IS NULL OR last_poll_at < datetime('now', '-3 seconds'))`,
  ).bind(generationId).run();
  if (claim.meta.changes !== 1) return;

  try {
    const poll = await pollAudioJob(env, row.model, row.external_job_id);
    await env.DB.prepare(
      `UPDATE provider_jobs SET provider_status = ?2, raw_metadata_json = ?3, updated_at = CURRENT_TIMESTAMP
       WHERE generation_id = ?1`,
    ).bind(generationId, poll.providerStatus, JSON.stringify(poll.metadata)).run();
    if (poll.state === "queued") return;
    if (poll.state === "processing") {
      await env.DB.prepare(
        `UPDATE generations SET status = 'processing', updated_at = CURRENT_TIMESTAMP
         WHERE id = ?1 AND status = 'submitted'`,
      ).bind(generationId).run();
      return;
    }

    const output = await getAudioResult(env, row.model, row.external_job_id);
    const downloaded = await downloadAudioResult(env, output);
    await completeAudioGeneration(env, {
      generationId,
      bytes: downloaded.bytes,
      mimeType: downloaded.mimeType,
      durationMs: output.durationMs,
      providerCostMicrousd: output.providerCostMicrousd,
      licenseTier: row.usage_tier,
    });
    await env.DB.prepare(
      `UPDATE provider_jobs SET provider_status = 'COMPLETED_INGESTED', raw_metadata_json = ?2,
       updated_at = CURRENT_TIMESTAMP WHERE generation_id = ?1`,
    ).bind(generationId, JSON.stringify({ requestId: row.external_job_id, status: "COMPLETED_INGESTED" })).run();
  } catch (error) {
    const code = errorCode(error);
    if (TERMINAL_OUTPUT_ERRORS.has(code) || (code === "FAL_AUDIO_DOWNLOAD_FAILED" && row.retry_count >= 3)) {
      await failAudioGeneration(env, generationId, code);
      await env.DB.prepare(
        `UPDATE provider_jobs SET provider_status = 'FAILED_OUTPUT', raw_metadata_json = ?2,
         updated_at = CURRENT_TIMESTAMP WHERE generation_id = ?1`,
      ).bind(generationId, JSON.stringify({ code })).run();
      return;
    }
    // Transport/auth/result-fetch errors may be temporary while the provider job
    // is still alive. Keep the reservation and let a later poll or stale-job
    // maintenance resolve it; do not grant free provider work on a transient error.
    await env.DB.batch([
      env.DB.prepare(
        `UPDATE generations SET retry_count = retry_count + 1, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?1 AND status IN ('submitted', 'processing')`,
      ).bind(generationId),
      env.DB.prepare(
        `UPDATE provider_jobs SET provider_status = 'POLL_RETRY', raw_metadata_json = ?2,
         updated_at = CURRENT_TIMESTAMP WHERE generation_id = ?1`,
      ).bind(generationId, JSON.stringify({ code })),
    ]);
  }
}

export async function refreshPendingAudioGenerations(env: AppEnv, limit = 10): Promise<number> {
  if (env.AUDIO_PROVIDER_MODE !== "fal") return 0;
  const rows = await env.DB.prepare(
    `SELECT id FROM generations WHERE status IN ('submitted', 'processing')
     ORDER BY updated_at ASC LIMIT ?1`,
  ).bind(Math.max(1, Math.min(limit, 50))).all<{ id: string }>();
  for (const row of rows.results) await refreshAudioGeneration(env, row.id);
  return rows.results.length;
}
