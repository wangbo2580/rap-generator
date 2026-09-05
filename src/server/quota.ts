import type { AppEnv } from "./env";

export type QuotaAction = "lyrics_draft" | "section_rewrite" | "audio_trial";

export async function claimDailyQuota(env: AppEnv, subjectKey: string, action: QuotaAction, limit: number): Promise<number | null> {
  const row = await env.DB.prepare(
    `INSERT INTO daily_usage_limits (subject_key, usage_date, action, count)
     VALUES (?1, date('now'), ?2, 1)
     ON CONFLICT(subject_key, usage_date, action) DO UPDATE SET
       count = count + 1, updated_at = CURRENT_TIMESTAMP
     WHERE count < ?3
     RETURNING count`,
  ).bind(subjectKey, action, limit).first<{ count: number }>();
  return row?.count ?? null;
}
