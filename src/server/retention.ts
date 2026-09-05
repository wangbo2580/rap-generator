import type { AppEnv } from "./env";
import { releaseStaleReservations, revokeActiveGrants } from "./credits";
import { refreshPendingAudioGenerations } from "./generation";

export async function runRetention(env: AppEnv): Promise<Record<string, number>> {
  const audioJobsPolled = await refreshPendingAudioGenerations(env, 10);
  const staleReservations = await releaseStaleReservations(env);
  const anonymous = await env.DB.prepare(
    `DELETE FROM lyrics_projects
     WHERE user_id IS NULL AND created_at < datetime('now', '-24 hours')`,
  ).run();
  const limits = await env.DB.prepare(
    `DELETE FROM daily_usage_limits WHERE usage_date < date('now', '-90 days')`,
  ).run();
  const feedbackLimits = await env.DB.prepare(
    `DELETE FROM feedback_rate_limits WHERE window_start < datetime('now', '-7 days')`,
  ).run();
  const feedback = await env.DB.prepare(
    `DELETE FROM feedback_submissions WHERE created_at < datetime('now', '-24 months')`,
  ).run();
  const shares = await env.DB.prepare(
    `UPDATE share_links SET revoked_at = CURRENT_TIMESTAMP
     WHERE revoked_at IS NULL AND datetime(expires_at) <= CURRENT_TIMESTAMP`,
  ).run();
  const moderation = await env.DB.prepare(
    `DELETE FROM moderation_events WHERE created_at < datetime('now', '-180 days')`,
  ).run();
  const providerMetadata = await env.DB.prepare(
    `UPDATE provider_jobs SET raw_metadata_json = NULL, updated_at = CURRENT_TIMESTAMP
     WHERE raw_metadata_json IS NOT NULL AND created_at < datetime('now', '-180 days')`,
  ).run();
  const inactive = await env.DB.prepare(
    `UPDATE users SET status = 'deletion_pending', deletion_requested_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
     WHERE status = 'active' AND last_active_at < datetime('now', '-365 days')
       AND NOT EXISTS (SELECT 1 FROM subscriptions s WHERE s.user_id = users.id AND s.status IN ('active', 'trialing', 'scheduled_cancel', 'past_due'))`,
  ).run();
  const pending = await env.DB.prepare(
    `SELECT id FROM users WHERE status = 'deletion_pending' AND deletion_requested_at < datetime('now', '-30 days') LIMIT 50`,
  ).all<{ id: string }>();
  let anonymized = 0;
  for (const user of pending.results) {
    const assets = await env.DB.prepare(
      `SELECT id, object_key FROM assets WHERE user_id = ?1 AND visibility != 'deleted'`,
    ).bind(user.id).all<{ id: string; object_key: string }>();
    for (const asset of assets.results) await env.AUDIO.delete(asset.object_key);
    await revokeActiveGrants(env, { userId: user.id, source: "purchase", sourceIdPrefix: "", reason: "expire" });
    await revokeActiveGrants(env, { userId: user.id, source: "subscription", sourceIdPrefix: "", reason: "expire" });
    await env.DB.batch([
      env.DB.prepare(`UPDATE assets SET visibility = 'deleted', deleted_at = CURRENT_TIMESTAMP WHERE user_id = ?1`).bind(user.id),
      env.DB.prepare(
        `UPDATE lyrics_versions SET lyrics_text = '[deleted]', structure_json = '{}'
         WHERE project_id IN (SELECT id FROM lyrics_projects WHERE user_id = ?1)`,
      ).bind(user.id),
      env.DB.prepare(
        `UPDATE lyrics_projects SET brief_json = '{}', status = 'deleted', deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
         WHERE user_id = ?1`,
      ).bind(user.id),
      env.DB.prepare(
        `UPDATE feedback_submissions SET user_id = NULL, reply_email = NULL, follow_up_consent = 0,
         follow_up_state = 'none', updated_at = CURRENT_TIMESTAMP WHERE user_id = ?1`,
      ).bind(user.id),
      env.DB.prepare(
        `UPDATE users SET google_sub = 'deleted:' || id, email = 'deleted:' || id || '@invalid.local', name = NULL,
         status = 'deleted', deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?1 AND status = 'deletion_pending'`,
      ).bind(user.id),
    ]);
    anonymized += 1;
  }
  return {
    audioJobsPolled,
    staleReservations,
    anonymousProjects: anonymous.meta.changes ?? 0,
    oldDailyLimits: limits.meta.changes ?? 0,
    oldFeedbackLimits: feedbackLimits.meta.changes ?? 0,
    oldFeedback: feedback.meta.changes ?? 0,
    expiredShares: shares.meta.changes ?? 0,
    oldModerationEvents: moderation.meta.changes ?? 0,
    providerMetadataCleared: providerMetadata.meta.changes ?? 0,
    inactiveAccountsQueued: inactive.meta.changes ?? 0,
    accountsAnonymized: anonymized,
  };
}
