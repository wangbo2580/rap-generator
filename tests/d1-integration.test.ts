import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { createTestHarness } from "wrangler";

import { creditBalance, grantCredits, releaseReservation, reserveCredits } from "../src/server/credits";
import { applyRefundEvent, applySubscriptionEvent } from "../src/server/billing";
import type { AppEnv } from "../src/server/env";

async function testEnv(): Promise<{ env: AppEnv; dispose: () => Promise<void> }> {
  const harness = createTestHarness({
    root: fileURLToPath(new URL("..", import.meta.url)),
    workers: [{ configPath: "./tests/wrangler.jsonc" }],
  });
  await harness.listen();
  const worker = harness.getWorker<AppEnv>();
  await worker.applyD1Migrations("DB");
  const env = await worker.getEnv();
  return { env, dispose: () => harness.close() };
}

test("credit grants reserve subscription first and release exactly once", async () => {
  const { env, dispose } = await testEnv();
  try {
    const userId = "user-credit";
    await env.DB.prepare(
      `INSERT INTO users (id, google_sub, email) VALUES (?1, ?2, ?3)`,
    ).bind(userId, "google-credit", "credit@example.test").run();
    const future = new Date(Date.now() + 30 * 86_400_000).toISOString();
    assert.equal(await grantCredits(env, { userId, source: "purchase", sourceId: "order-1", credits: 600, expiresAt: future }), true);
    assert.equal(await grantCredits(env, { userId, source: "subscription", sourceId: "sub-1:period-1", credits: 1200, expiresAt: future }), true);
    assert.equal(await grantCredits(env, { userId, source: "subscription", sourceId: "sub-1:period-1", credits: 1200, expiresAt: future }), false);
    assert.equal(await creditBalance(env, userId), 1800);

    const projectId = "project-credit";
    const versionId = "version-credit";
    const generationId = "generation-credit";
    await env.DB.batch([
      env.DB.prepare(
        `INSERT INTO lyrics_projects (id, user_id, mode, brief_json, safety_state, status)
         VALUES (?1, ?2, 'rap', '{}', 'allowed', 'confirmed')`,
      ).bind(projectId, userId),
      env.DB.prepare(
        `INSERT INTO lyrics_versions
         (id, project_id, source, lyrics_text, structure_json, provider, model, prompt_version, input_chars, output_chars)
         VALUES (?1, ?2, 'initial', 'lyrics', '{}', 'fixture', 'fixture', 'v1', 10, 6)`,
      ).bind(versionId, projectId),
      env.DB.prepare(
        `INSERT INTO generations
         (id, user_id, project_id, lyrics_version_id, idempotency_key, usage_tier, estimated_credits, status)
         VALUES (?1, ?2, ?3, ?4, 'idem-1', 'standard', 100, 'reserved')`,
      ).bind(generationId, userId, projectId, versionId),
    ]);

    const reservation = await reserveCredits(env, { userId, generationId, credits: 100 });
    assert.ok(reservation);
    assert.equal(await creditBalance(env, userId), 1700);
    const allocation = await env.DB.prepare(
      `SELECT g.source, a.credits FROM credit_reservation_allocations a
       JOIN credit_grants g ON g.id = a.grant_id WHERE a.reservation_id = ?1`,
    ).bind(reservation).first<{ source: string; credits: number }>();
    assert.deepEqual(allocation, { source: "subscription", credits: 100 });
    assert.equal(await releaseReservation(env, generationId), true);
    assert.equal(await creditBalance(env, userId), 1800);
    assert.equal(await releaseReservation(env, generationId), false);
    assert.equal(await creditBalance(env, userId), 1800);
  } finally {
    await dispose();
  }
});

test("subscription renewals create period-scoped grants and refund only the matching period", async () => {
  const { env, dispose } = await testEnv();
  try {
    const userId = "user-renewal";
    await env.DB.batch([
      env.DB.prepare(`INSERT INTO users (id, google_sub, email) VALUES (?1, ?2, ?3)`).bind(userId, "google-renewal", "renewal@example.test"),
      env.DB.prepare(
        `INSERT INTO orders
         (id, request_id, user_id, provider, mode, plan, product_id, provider_subscription_id, status, completed_at)
         VALUES ('order-pro', 'request-pro', ?1, 'creem', 'test', 'pro_monthly', 'test-pro-monthly', 'sub-pro', 'completed', CURRENT_TIMESTAMP)`,
      ).bind(userId),
    ]);
    const firstStart = "2026-09-01T00:00:00.000Z";
    const secondStart = "2026-10-01T00:00:00.000Z";
    await applySubscriptionEvent(env, "event-first", "subscription.paid", {
      id: "sub-pro", product: "test-pro-monthly", current_period_start_date: firstStart,
      current_period_end_date: secondStart, transaction: { id: "txn-first", amount: 899, currency: "USD" },
    }, firstStart);
    await applySubscriptionEvent(env, "event-renewal", "subscription.paid", {
      id: "sub-pro", product: "test-pro-monthly", current_period_start_date: secondStart,
      current_period_end_date: "2026-11-01T00:00:00.000Z", transaction: { id: "txn-renewal", amount: 899, currency: "USD" },
    }, secondStart);
    assert.equal(await creditBalance(env, userId), 2400);
    const payments = await env.DB.prepare(`SELECT COUNT(*) AS count FROM subscription_payments WHERE user_id = ?1`).bind(userId).first<{ count: number }>();
    assert.equal(payments?.count, 2);
    await applyRefundEvent(env, { transaction: { id: "txn-renewal" } });
    assert.equal(await creditBalance(env, userId), 1200);
    const firstGrant = await env.DB.prepare(
      `SELECT credits_remaining FROM credit_grants WHERE source_id = ?1`,
    ).bind(`sub-pro:${firstStart}`).first<{ credits_remaining: number }>();
    assert.equal(firstGrant?.credits_remaining, 1200);
  } finally {
    await dispose();
  }
});
