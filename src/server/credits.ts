import type { AppEnv } from "./env";
import { positiveInt } from "./env";

export type CreditSource = "subscription" | "purchase" | "trial" | "manual_adjustment";

type GrantRow = { id: string; credits_remaining: number; source: CreditSource; expires_at: string };
type Allocation = { grantId: string; credits: number };

export async function creditBalance(env: AppEnv, userId: string): Promise<number> {
  const row = await env.DB.prepare(
    `SELECT COALESCE(SUM(credits_remaining), 0) AS balance FROM credit_grants
     WHERE user_id = ?1 AND credits_remaining > 0 AND datetime(expires_at) > CURRENT_TIMESTAMP`,
  ).bind(userId).first<{ balance: number }>();
  return Number(row?.balance ?? 0);
}

export async function grantCredits(
  env: AppEnv,
  input: { userId: string; source: CreditSource; sourceId: string; credits: number; expiresAt: string; orderId?: string | null },
): Promise<boolean> {
  const grantId = crypto.randomUUID();
  const ledgerId = crypto.randomUUID();
  const idempotencyKey = `grant:${input.source}:${input.sourceId}`;
  const results = await env.DB.batch([
    env.DB.prepare(
      `INSERT OR IGNORE INTO credit_grants
       (id, user_id, source, source_id, credits_total, credits_remaining, expires_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?5, ?6)`,
    ).bind(grantId, input.userId, input.source, input.sourceId, input.credits, input.expiresAt),
    env.DB.prepare(
      `INSERT OR IGNORE INTO credit_ledger
       (id, user_id, grant_id, order_id, delta, reason, idempotency_key)
       SELECT ?1, ?2, ?3, ?4, ?5, 'grant', ?6 WHERE changes() = 1`,
    ).bind(ledgerId, input.userId, grantId, input.orderId ?? null, input.credits, idempotencyKey),
  ]);
  return results[0].meta.changes === 1;
}

function allocate(grants: GrantRow[], requested: number): Allocation[] | null {
  let remaining = requested;
  const allocations: Allocation[] = [];
  for (const grant of grants) {
    if (remaining <= 0) break;
    const credits = Math.min(remaining, grant.credits_remaining);
    if (credits > 0) allocations.push({ grantId: grant.id, credits });
    remaining -= credits;
  }
  return remaining === 0 ? allocations : null;
}

export async function reserveCredits(
  env: AppEnv,
  input: { userId: string; generationId: string; credits: number },
): Promise<string | null> {
  const grants = await env.DB.prepare(
    `SELECT id, credits_remaining, source, expires_at FROM credit_grants
     WHERE user_id = ?1 AND credits_remaining > 0 AND datetime(expires_at) > CURRENT_TIMESTAMP
     ORDER BY CASE source WHEN 'subscription' THEN 0 WHEN 'purchase' THEN 1 ELSE 2 END,
       datetime(expires_at), created_at`,
  ).bind(input.userId).all<GrantRow>();
  const allocations = allocate(grants.results, input.credits);
  if (!allocations) return null;
  const reservationId = crypto.randomUUID();
  const statements: D1PreparedStatement[] = [env.DB.prepare(
    `INSERT INTO credit_reservations (id, user_id, generation_id, credits)
     SELECT ?1, ?2, ?3, ?4
     WHERE (SELECT COALESCE(SUM(credits_remaining), 0) FROM credit_grants
       WHERE user_id = ?2 AND credits_remaining > 0 AND datetime(expires_at) > CURRENT_TIMESTAMP) >= ?4`,
  ).bind(reservationId, input.userId, input.generationId, input.credits)];
  for (const item of allocations) {
    statements.push(
      env.DB.prepare(
        `UPDATE credit_grants SET credits_remaining = credits_remaining - ?2
         WHERE id = ?1 AND EXISTS (SELECT 1 FROM credit_reservations WHERE id = ?3)`,
      ).bind(item.grantId, item.credits, reservationId),
      env.DB.prepare(
        `INSERT INTO credit_reservation_allocations (reservation_id, grant_id, credits)
         SELECT ?1, ?2, ?3 WHERE EXISTS (SELECT 1 FROM credit_reservations WHERE id = ?1)`,
      ).bind(reservationId, item.grantId, item.credits),
      env.DB.prepare(
        `INSERT INTO credit_ledger
         (id, user_id, grant_id, reservation_id, delta, reason, idempotency_key)
         SELECT ?1, ?2, ?3, ?4, ?5, 'reserve', ?6
         WHERE EXISTS (SELECT 1 FROM credit_reservations WHERE id = ?4)`,
      ).bind(crypto.randomUUID(), input.userId, item.grantId, reservationId, -item.credits, `reserve:${input.generationId}:${item.grantId}`),
    );
  }
  try {
    const results = await env.DB.batch(statements);
    return results[0].meta.changes === 1 ? reservationId : null;
  } catch (error) {
    // A concurrent reservation may consume a grant after the allocation snapshot.
    // The database trigger aborts the whole batch, which is equivalent to no balance.
    if (error instanceof Error && error.message.includes("INSUFFICIENT_CREDITS")) return null;
    throw error;
  }
}

export async function settleReservation(env: AppEnv, generationId: string): Promise<boolean> {
  const result = await env.DB.prepare(
    `UPDATE credit_reservations SET status = 'settled', resolved_at = CURRENT_TIMESTAMP
     WHERE generation_id = ?1 AND status = 'reserved'`,
  ).bind(generationId).run();
  return result.meta.changes === 1;
}

export async function releaseReservation(env: AppEnv, generationId: string): Promise<boolean> {
  const reservation = await env.DB.prepare(
    `SELECT id, user_id FROM credit_reservations WHERE generation_id = ?1`,
  ).bind(generationId).first<{ id: string; user_id: string }>();
  if (!reservation) return false;
  const allocations = await env.DB.prepare(
    `SELECT grant_id, credits FROM credit_reservation_allocations WHERE reservation_id = ?1`,
  ).bind(reservation.id).all<{ grant_id: string; credits: number }>();
  const statements: D1PreparedStatement[] = [env.DB.prepare(
    `UPDATE credit_reservations SET status = 'released', resolved_at = CURRENT_TIMESTAMP
     WHERE id = ?1 AND status = 'reserved'`,
  ).bind(reservation.id)];
  for (const item of allocations.results) {
    const key = `release:${generationId}:${item.grant_id}`;
    statements.push(
      env.DB.prepare(
        `INSERT OR IGNORE INTO credit_ledger
         (id, user_id, grant_id, reservation_id, delta, reason, idempotency_key)
         SELECT ?1, ?2, ?3, ?4, ?5, 'release', ?6
         WHERE EXISTS (SELECT 1 FROM credit_reservations WHERE id = ?4 AND status = 'released')`,
      ).bind(crypto.randomUUID(), reservation.user_id, item.grant_id, reservation.id, item.credits, key),
      env.DB.prepare(
        `UPDATE credit_grants SET credits_remaining = credits_remaining + ?2
         WHERE id = ?1 AND changes() = 1`,
      ).bind(item.grant_id, item.credits),
    );
  }
  const results = await env.DB.batch(statements);
  return results[0].meta.changes === 1;
}

export async function releaseStaleReservations(env: AppEnv): Promise<number> {
  const ttlMinutes = positiveInt(env.AUDIO_RESERVATION_TTL_MINUTES, 60);
  const rows = await env.DB.prepare(
    `SELECT generation_id FROM credit_reservations
     WHERE status = 'reserved' AND created_at < datetime('now', ?1) LIMIT 100`,
  ).bind(`-${ttlMinutes} minutes`).all<{ generation_id: string }>();
  let released = 0;
  for (const row of rows.results) {
    if (await releaseReservation(env, row.generation_id)) {
      released += 1;
      await env.DB.prepare(
        `UPDATE generations SET status = 'refunded', error_code = 'STALE_RESERVATION',
         updated_at = CURRENT_TIMESTAMP, completed_at = CURRENT_TIMESTAMP
         WHERE id = ?1 AND status IN ('reserved', 'submitted', 'processing')`,
      ).bind(row.generation_id).run();
    }
  }
  return released;
}

export async function revokeActiveGrants(
  env: AppEnv,
  input: { userId: string; source: "purchase" | "subscription"; sourceIdPrefix: string; reason: "refund" | "expire" },
): Promise<number> {
  const grants = await env.DB.prepare(
    `SELECT id, credits_remaining FROM credit_grants
     WHERE user_id = ?1 AND source = ?2 AND source_id LIKE ?3 AND credits_remaining > 0`,
  ).bind(input.userId, input.source, `${input.sourceIdPrefix}%`).all<{ id: string; credits_remaining: number }>();
  let revoked = 0;
  for (const grant of grants.results) {
    const key = `${input.reason}:${grant.id}`;
    const results = await env.DB.batch([
      env.DB.prepare(
        `INSERT OR IGNORE INTO credit_ledger
         (id, user_id, grant_id, delta, reason, idempotency_key)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)`,
      ).bind(crypto.randomUUID(), input.userId, grant.id, -grant.credits_remaining, input.reason, key),
      env.DB.prepare(
        `UPDATE credit_grants SET credits_remaining = 0 WHERE id = ?1 AND changes() = 1`,
      ).bind(grant.id),
    ]);
    if (results[0].meta.changes === 1) revoked += grant.credits_remaining;
  }
  return revoked;
}
