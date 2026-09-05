import type { AppEnv } from "./env";
import { CREDIT_COSTS, submitAudioJob, type UsageTier } from "./audio-provider";
import { releaseReservation, reserveCredits } from "./credits";
import { sha256Hex } from "./http";

export async function createAudioGeneration(
  env: AppEnv,
  input: { userId: string; projectId: string; lyricsVersionId: string; usageTier: UsageTier; style: string | null; idempotencyKey: string },
): Promise<{ id: string; status: string; estimatedCredits: number }> {
  if (env.AUDIO_PROVIDER_MODE === "disabled" || env.NODE_ENV === "production") throw new Error("AUDIO_PROVIDER_NOT_SELECTED");
  const version = await env.DB.prepare(
    `SELECT v.lyrics_text, p.status FROM lyrics_versions v
     JOIN lyrics_projects p ON p.id = v.project_id
     WHERE v.id = ?1 AND p.id = ?2 AND p.user_id = ?3`,
  ).bind(input.lyricsVersionId, input.projectId, input.userId).first<{ lyrics_text: string; status: string }>();
  if (!version || version.status !== "confirmed") throw new Error("LYRICS_NOT_CONFIRMED");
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
      style: input.style,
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
  input: { generationId: string; bytes: ArrayBuffer; mimeType: string; durationMs: number; providerCostMicrousd: number; licenseTier: string },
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
