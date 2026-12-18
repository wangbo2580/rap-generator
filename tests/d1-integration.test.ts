import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { createTestHarness } from "wrangler";

import { handleSiteEventPost } from "../src/app/api/_site/events/route";
import { creditBalance, grantCredits, releaseReservation, reserveCredits } from "../src/server/credits";
import { applyDisputeEvent, applyRefundEvent, applySubscriptionEvent, beginWebhook, completeCheckout, finishWebhook, reconcileCheckout } from "../src/server/billing";
import type { AppEnv } from "../src/server/env";
import { createAudioGeneration, refreshAudioGeneration } from "../src/server/generation";
import { buildSessionCookie, upsertGoogleUser } from "../src/server/auth";
import { feedbackAdminAccess, listFeedback, submitFeedback, updateFeedbackStatus, validateFeedbackInput } from "../src/server/feedback";
import { confirmLyricsVersion, createLyricsProject, createManualLyricsProject, rewriteLyricsSection, saveLyricsVersion } from "../src/server/lyrics";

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

test("OpenNext exposes the literal /api/_site/events URL through the escaped App Router directory", () => {
  const root = fileURLToPath(new URL("..", import.meta.url));
  // Use a filesystem path: a URL would decode %5F before reading the directory.
  const route = readFileSync(join(root, "src/app/api/%5Fsite/events/route.ts"), "utf8");
  assert.match(route, /export\s*\{\s*POST\s*\}\s*from\s*"@\/app\/api\/_site\/events\/route"/);
  const worker = readFileSync(join(root, "custom-worker.ts"), "utf8");
  assert.match(worker, /return handler\.fetch\(request, env, context\)/);
});

function siteEventRequest(body: string, visitor = "event-integration"): Request {
  return new Request("https://rapgenerator.tools/api/_site/events", {
    method: "POST",
    headers: { "content-type": "application/json", "x-shipsite-qa-visit": visitor },
    body,
  });
}

test("site event POST stores one anonymous row with a Worker ID and timestamp in migrated D1", async () => {
  const { env, dispose } = await testEnv();
  try {
    const props = { entrance: true, probe: 1, utm_source: "chatgpt.com" };
    const request = siteEventRequest(JSON.stringify({ name: "page_view", path: "/", props, sid: "" }));
    const before = Date.now();
    const response = await handleSiteEventPost(request, env);
    const after = Date.now();
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "private, no-store");
    const result = await response.json() as { ok: boolean; id: string };
    assert.equal(result.ok, true);
    assert.match(result.id, /^evt_[0-9a-f]{16}$/);
    const rows = await env.DB.prepare(
      "SELECT id, name, path, props, occurred_at, sid FROM shipsite_events",
    ).all<{ id: string; name: string; path: string; props: string; occurred_at: string; sid: string }>();
    assert.equal(rows.results.length, 1);
    const row = rows.results[0];
    assert.equal(row.id, result.id);
    assert.equal(row.name, "page_view");
    assert.equal(row.path, "/");
    assert.equal(row.sid, "");
    assert.deepEqual(JSON.parse(row.props), props);
    assert.equal(new Date(row.occurred_at).toISOString(), row.occurred_at);
    assert.ok(Date.parse(row.occurred_at) >= before && Date.parse(row.occurred_at) <= after);
    const quota = await env.DB.prepare(
      "SELECT count FROM site_event_rate_limits WHERE subject_key = ?1",
    ).bind("site_event:visit:event-integration").first<{ count: number }>();
    assert.equal(quota?.count, 1);
  } finally {
    await dispose();
  }
});

test("aggregate event POST accepts omitted sid, strips identifiers, and leaves historical events intact", async () => {
  const { env, dispose } = await testEnv();
  try {
    await env.DB.prepare(
      `INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid)
       VALUES ('evt_0000000000000000', 'page_view', '/', '{}', '2000-01-01T00:00:00.000Z', '')`,
    ).run();
    const first = await handleSiteEventPost(siteEventRequest(JSON.stringify({
      name: "task_start", path: "/rap-lyrics-generator", props: { retry: true, probe: 1 },
    })), env);
    assert.equal(first.status, 200);
    const second = await handleSiteEventPost(siteEventRequest(JSON.stringify({
      name: "cta_click", path: "/pricing", sid: "0123456789abcdef",
      props: {
        sid: "0123456789abcdef", attempt_id: "attempt-1", ref: "0123456789abcdef",
        order_id: "untrusted", landing: "/", moment: "page", offer_id: "starter", probe: 1,
      },
    })), env);
    assert.equal(second.status, 200);
    const rows = await env.DB.prepare(
      "SELECT name, props, sid FROM shipsite_events ORDER BY name",
    ).all<{ name: string; props: string; sid: string }>();
    assert.deepEqual(rows.results.map((row) => row.name), ["cta_click", "page_view", "task_start"]);
    assert.ok(rows.results.every((row) => row.sid === ""));
    assert.deepEqual(JSON.parse(rows.results[0].props), { moment: "page", offer_id: "starter", probe: 1 });
    assert.deepEqual(JSON.parse(rows.results[2].props), { retry: true, probe: 1 });
  } finally {
    await dispose();
  }
});

test("site event POST refuses malformed, oversized, and Worker-only events without inserting rows", async () => {
  const { env, dispose } = await testEnv();
  try {
    const valid = { name: "task_complete", path: "/", props: { probe: 1 }, sid: "" };
    const invalid = [
      "not json", "null", "[]", "{}",
      JSON.stringify({ ...valid, name: "INVALID" }),
      JSON.stringify({ ...valid, path: "//other.example" }),
      JSON.stringify({ ...valid, props: { nested: { value: 1 } } }),
      JSON.stringify({ ...valid, props: { reason: "x".repeat(201) } }),
      JSON.stringify({ ...valid, sid: "not-a-visit" }),
      ...["purchase", "refund", "checkout_started", "checkout_completed", "checkout_error"].map(
        (name) => JSON.stringify({ ...valid, name }),
      ),
    ];
    for (const body of invalid) {
      const response = await handleSiteEventPost(siteEventRequest(body), env);
      assert.equal(response.status, 400, body);
    }
    const oversized = await handleSiteEventPost(siteEventRequest("x".repeat(4001)), env);
    assert.equal(oversized.status, 413);
    const count = await env.DB.prepare("SELECT COUNT(*) AS total FROM shipsite_events").first<{ total: number }>();
    assert.equal(count?.total, 0);
  } finally {
    await dispose();
  }
});

test("site event POST enforces the per-visitor quota without writing a rejected event", async () => {
  const { env, dispose } = await testEnv();
  try {
    await env.DB.prepare(
      `INSERT INTO site_event_rate_limits (subject_key, window_start, count)
       VALUES (?1, strftime('%Y-%m-%dT%H:00:00Z', 'now'), 240)`,
    ).bind("site_event:visit:limited").run();
    const body = JSON.stringify({ name: "export", path: "/", props: { probe: 1 }, sid: "" });
    const limited = await handleSiteEventPost(siteEventRequest(body, "limited"), env);
    assert.equal(limited.status, 429);
    const allowed = await handleSiteEventPost(siteEventRequest(body, "other-visitor"), env);
    assert.equal(allowed.status, 200);
    const count = await env.DB.prepare("SELECT COUNT(*) AS total FROM shipsite_events").first<{ total: number }>();
    assert.equal(count?.total, 1);
  } finally {
    await dispose();
  }
});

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
    // Both test grants must still be unexpired when D1 compares against CURRENT_TIMESTAMP.
    const today = new Date();
    const period = (offset: number) => new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + offset, 1)).toISOString();
    const firstStart = period(0);
    const secondStart = period(1);
    await applySubscriptionEvent(env, "event-first", "subscription.paid", {
      id: "sub-pro", mode: "test", product: { id: "test-pro-monthly", price: 899, currency: "USD" }, current_period_start_date: firstStart,
      current_period_end_date: secondStart, transaction: { id: "txn-first", amount: 899, currency: "USD" },
    }, firstStart);
    await applySubscriptionEvent(env, "event-renewal", "subscription.paid", {
      id: "sub-pro", mode: "test", product: { id: "test-pro-monthly", price: 899, currency: "USD" }, current_period_start_date: secondStart,
      current_period_end_date: period(2), last_transaction_id: "txn-renewal",
    }, secondStart);
    assert.equal(await creditBalance(env, userId), 2400);
    const payments = await env.DB.prepare(`SELECT COUNT(*) AS count FROM subscription_payments WHERE user_id = ?1`).bind(userId).first<{ count: number }>();
    assert.equal(payments?.count, 2);
    const renewal = await env.DB.prepare(
      `SELECT provider_transaction_id FROM subscription_payments WHERE id = 'event-renewal'`,
    ).first<{ provider_transaction_id: string }>();
    assert.equal(renewal?.provider_transaction_id, "txn-renewal");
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

test("nested Creem refund and dispute payloads revoke the matching one-time credits", async () => {
  const { env, dispose } = await testEnv();
  try {
    for (const suffix of ["refund", "dispute"]) {
      const userId = `user-${suffix}`;
      const orderId = `local-order-${suffix}`;
      const providerOrderId = `provider-order-${suffix}`;
      await env.DB.batch([
        env.DB.prepare(`INSERT INTO users (id, google_sub, email) VALUES (?1, ?2, ?3)`)
          .bind(userId, `google-${suffix}`, `${suffix}@example.test`),
        env.DB.prepare(
          `INSERT INTO orders
           (id, request_id, user_id, provider, mode, plan, product_id, provider_order_id, status, completed_at)
           VALUES (?1, ?2, ?3, 'creem', 'test', 'starter', 'test-starter', ?4, 'completed', CURRENT_TIMESTAMP)`,
        ).bind(orderId, `request-${suffix}`, userId, providerOrderId),
      ]);
      await grantCredits(env, {
        userId, source: "purchase", sourceId: orderId, credits: 600,
        expiresAt: new Date(Date.now() + 30 * 86_400_000).toISOString(), orderId,
      });
      assert.equal(await creditBalance(env, userId), 600);
      const payload = { transaction: { id: `transaction-${suffix}`, order: { id: providerOrderId } } };
      if (suffix === "refund") await applyRefundEvent(env, payload);
      else await applyDisputeEvent(env, payload);
      assert.equal(await creditBalance(env, userId), 0);
      const order = await env.DB.prepare(`SELECT status FROM orders WHERE id = ?1`).bind(orderId).first<{ status: string }>();
      assert.equal(order?.status, suffix === "refund" ? "refunded" : "disputed");
    }
  } finally {
    await dispose();
  }
});

test("failed Creem webhook events can retry while completed events stay idempotent", async () => {
  const { env, dispose } = await testEnv();
  try {
    assert.equal(await beginWebhook(env, "event-retry", "checkout.completed"), true);
    await finishWebhook(env, "event-retry", "TEMPORARY_FAILURE");
    assert.equal(await beginWebhook(env, "event-retry", "checkout.completed"), true);
    await finishWebhook(env, "event-retry");
    assert.equal(await beginWebhook(env, "event-retry", "checkout.completed"), false);
    const event = await env.DB.prepare(`SELECT status, attempts FROM webhook_events WHERE id = 'event-retry'`)
      .first<{ status: string; attempts: number }>();
    assert.deepEqual(event, { status: "completed", attempts: 2 });
  } finally {
    await dispose();
  }
});

test("Creem grants reject external email matching, wrong modes, and wrong amounts", async () => {
  const { env, dispose } = await testEnv();
  try {
    await env.DB.prepare(`INSERT INTO users (id, google_sub, email) VALUES ('user-guard', 'google-guard', 'guard@example.test')`).run();
    await assert.rejects(
      applySubscriptionEvent(env, "external-event", "subscription.paid", {
        id: "external-sub", mode: "test", product: { id: "test-pro-monthly", price: 899, currency: "USD" },
        customer: { id: "external-customer", email: "guard@example.test" },
        current_period_start_date: "2026-09-01T00:00:00.000Z",
        current_period_end_date: "2026-10-01T00:00:00.000Z",
        last_transaction_id: "external-transaction",
      }, "2026-09-01T00:00:00.000Z"),
      /SUBSCRIPTION_USER_NOT_FOUND/,
    );

    await env.DB.prepare(
      `INSERT INTO orders (id, request_id, user_id, provider, mode, plan, product_id, status)
       VALUES ('guard-order', 'guard-request', 'user-guard', 'creem', 'test', 'starter', 'test-starter', 'pending')`,
    ).run();
    const checkout = {
      id: "guard-checkout", request_id: "guard-request", status: "completed",
      product: { id: "test-starter" }, metadata: { userId: "user-guard", plan: "starter" },
      order: { id: "guard-provider-order", status: "paid", amount: 499, currency: "USD", mode: "test" },
      customer: { id: "guard-customer" },
    };
    await assert.rejects(
      completeCheckout(env, { ...checkout, mode: "prod" }),
      /CREEM_MODE_MISMATCH/,
    );
    await assert.rejects(
      completeCheckout(env, { ...checkout, mode: "test", order: { ...checkout.order, amount: 99 } }),
      /CHECKOUT_AMOUNT_MISMATCH/,
    );
    assert.equal(await creditBalance(env, "user-guard"), 0);
  } finally {
    await dispose();
  }
});

test("checkout return reconciliation verifies Creem state before granting Starter credits", async () => {
  const { env: baseEnv, dispose } = await testEnv();
  const originalFetch = globalThis.fetch;
  try {
    const env = {
      ...baseEnv,
      CREEM_MODE: "test",
      CREEM_API_KEY: "test-key",
      CREEM_PRODUCT_STARTER: "test-starter",
      STARTER_CREDITS: "600",
      PURCHASE_CREDIT_TTL_DAYS: "365",
    } as AppEnv;
    await env.DB.batch([
      env.DB.prepare(`INSERT INTO users (id, google_sub, email) VALUES ('user-reconcile', 'google-reconcile', 'reconcile@example.test')`),
      env.DB.prepare(
        `INSERT INTO orders
         (id, request_id, user_id, provider, mode, plan, product_id, provider_checkout_id, status)
         VALUES ('order-reconcile', 'request-reconcile', 'user-reconcile', 'creem', 'test', 'starter', 'test-starter', 'checkout-reconcile', 'pending')`,
      ),
    ]);
    globalThis.fetch = async (input, init) => {
      assert.equal(String(input), "https://test-api.creem.io/v1/checkouts?checkout_id=checkout-reconcile");
      assert.equal(init?.method, "GET");
      return new Response(JSON.stringify({
        id: "checkout-reconcile", mode: "test", status: "completed", request_id: "request-reconcile",
        product: { id: "test-starter" }, metadata: { userId: "user-reconcile", plan: "starter" },
        customer: { id: "customer-reconcile" }, order: { id: "provider-order-reconcile", status: "paid", amount: 499, currency: "USD", mode: "test" },
      }), { headers: { "content-type": "application/json" } });
    };
    assert.deepEqual(await reconcileCheckout(env, "user-reconcile", "request-reconcile"), { status: "completed", plan: "starter" });
    assert.equal(await creditBalance(env, "user-reconcile"), 600);
    const order = await env.DB.prepare(`SELECT status, provider_order_id FROM orders WHERE id = 'order-reconcile'`)
      .first<{ status: string; provider_order_id: string }>();
    assert.deepEqual(order, { status: "completed", provider_order_id: "provider-order-reconcile" });
    assert.deepEqual(await reconcileCheckout(env, "user-reconcile", "request-reconcile"), { status: "completed", plan: "starter" });
    assert.equal(await creditBalance(env, "user-reconcile"), 600);
  } finally {
    globalThis.fetch = originalFetch;
    await dispose();
  }
});

test("completed fal audio is privately persisted and settles reserved credits", async () => {
  const { env: baseEnv, dispose } = await testEnv();
  const originalFetch = globalThis.fetch;
  try {
    const env = {
      ...baseEnv,
      AUDIO_PROVIDER_MODE: "fal",
      FAL_KEY: "fake-fal-key",
      FAL_AUDIO_MODEL: "fal-ai/minimax-music/v2.6",
      FAL_AUDIO_COST_MICROUSD: "150000",
      MAX_PROVIDER_AUDIO_BYTES: "1024",
      NODE_ENV: "test",
    } as AppEnv;
    const userId = "user-audio";
    const projectId = "project-audio";
    const versionId = "version-audio";
    await env.DB.batch([
      env.DB.prepare(`INSERT INTO users (id, google_sub, email) VALUES (?1, ?2, ?3)`).bind(userId, "google-audio", "audio@example.test"),
      env.DB.prepare(
        `INSERT INTO lyrics_projects (id, user_id, mode, brief_json, safety_state, status, confirmed_version_id)
         VALUES (?1, ?2, 'rap', '{}', 'allowed', 'confirmed', ?3)`,
      ).bind(projectId, userId, versionId),
      env.DB.prepare(
        `INSERT INTO lyrics_versions
         (id, project_id, source, lyrics_text, structure_json, provider, model, prompt_version, input_chars, output_chars)
         VALUES (?1, ?2, 'initial', '[Verse]\nA real little story with a hook', '{}', 'fixture', 'fixture', 'v1', 10, 39)`,
      ).bind(versionId, projectId),
    ]);
    const future = new Date(Date.now() + 30 * 86_400_000).toISOString();
    await grantCredits(env, { userId, source: "purchase", sourceId: "audio-order", credits: 600, expiresAt: future });

    const responses: Array<() => Response> = [
      () => new Response(JSON.stringify({
        request_id: "fal-request-1", status: "IN_QUEUE", queue_position: 0,
        response_url: "https://queue.fal.run/response", status_url: "https://queue.fal.run/status", cancel_url: "https://queue.fal.run/cancel",
      }), { headers: { "content-type": "application/json", "x-fal-request-id": "fal-request-1" } }),
      () => new Response(JSON.stringify({
        request_id: "fal-request-1", status: "COMPLETED", logs: [], metrics: { inference_time: 1 },
        response_url: "https://queue.fal.run/response", status_url: "https://queue.fal.run/status", cancel_url: "https://queue.fal.run/cancel",
      }), { headers: { "content-type": "application/json", "x-fal-request-id": "fal-request-1" } }),
      () => new Response(JSON.stringify({ audio: { url: "https://v3b.fal.media/files/test.mp3", content_type: "audio/mpeg", file_size: 6 } }),
        { headers: { "content-type": "application/json", "x-fal-request-id": "fal-request-1" } }),
      () => new Response(new Uint8Array([0x49, 0x44, 0x33, 0x04, 0x00, 0x00]),
        { headers: { "content-type": "audio/mpeg", "content-length": "6" } }),
    ];
    globalThis.fetch = async () => {
      const next = responses.shift();
      assert.ok(next, "unexpected provider request");
      return next();
    };

    const created = await createAudioGeneration(env, {
      userId, projectId, lyricsVersionId: versionId, usageTier: "standard", style: "Playful modern rap with crisp drums",
      idempotencyKey: "audio-idempotency-1",
    });
    assert.equal(created.status, "submitted");
    assert.equal(await creditBalance(env, userId), 500);
    await refreshAudioGeneration(env, created.id);

    const generation = await env.DB.prepare(
      `SELECT status, settled_credits, asset_id, provider_cost_microusd FROM generations WHERE id = ?1`,
    ).bind(created.id).first<{ status: string; settled_credits: number; asset_id: string; provider_cost_microusd: number }>();
    assert.equal(generation?.status, "completed");
    assert.equal(generation?.settled_credits, 100);
    assert.equal(generation?.provider_cost_microusd, 150_000);
    assert.ok(generation?.asset_id);
    const asset = await env.DB.prepare(`SELECT object_key, visibility FROM assets WHERE id = ?1`).bind(generation!.asset_id)
      .first<{ object_key: string; visibility: string }>();
    assert.equal(asset?.visibility, "private");
    assert.ok(await env.AUDIO.get(asset!.object_key));
    assert.equal(responses.length, 0);

    const failedProjectId = "project-audio-failed";
    const failedVersionId = "version-audio-failed";
    await env.DB.batch([
      env.DB.prepare(
        `INSERT INTO lyrics_projects (id, user_id, mode, brief_json, safety_state, status, confirmed_version_id)
         VALUES (?1, ?2, 'rap', '{}', 'allowed', 'confirmed', ?3)`,
      ).bind(failedProjectId, userId, failedVersionId),
      env.DB.prepare(
        `INSERT INTO lyrics_versions
         (id, project_id, source, lyrics_text, structure_json, provider, model, prompt_version, input_chars, output_chars)
         VALUES (?1, ?2, 'initial', '[Verse]\nAnother original story for a failed output', '{}', 'fixture', 'fixture', 'v1', 10, 50)`,
      ).bind(failedVersionId, failedProjectId),
    ]);
    responses.push(
      () => new Response(JSON.stringify({
        request_id: "fal-request-2", status: "IN_QUEUE", queue_position: 0,
        response_url: "https://queue.fal.run/response", status_url: "https://queue.fal.run/status", cancel_url: "https://queue.fal.run/cancel",
      }), { headers: { "content-type": "application/json", "x-fal-request-id": "fal-request-2" } }),
      () => new Response(JSON.stringify({
        request_id: "fal-request-2", status: "COMPLETED", logs: [],
        response_url: "https://queue.fal.run/response", status_url: "https://queue.fal.run/status", cancel_url: "https://queue.fal.run/cancel",
      }), { headers: { "content-type": "application/json", "x-fal-request-id": "fal-request-2" } }),
      () => new Response(JSON.stringify({ audio: { url: "https://example.com/not-provider-media.mp3", content_type: "audio/mpeg", file_size: 6 } }),
        { headers: { "content-type": "application/json", "x-fal-request-id": "fal-request-2" } }),
    );
    const failed = await createAudioGeneration(env, {
      userId, projectId: failedProjectId, lyricsVersionId: failedVersionId, usageTier: "standard", style: null,
      idempotencyKey: "audio-idempotency-2",
    });
    assert.equal(await creditBalance(env, userId), 400);
    await refreshAudioGeneration(env, failed.id);
    const failedGeneration = await env.DB.prepare(
      `SELECT status, error_code FROM generations WHERE id = ?1`,
    ).bind(failed.id).first<{ status: string; error_code: string }>();
    assert.deepEqual(failedGeneration, { status: "refunded", error_code: "FAL_AUDIO_URL_UNTRUSTED" });
    assert.equal(await creditBalance(env, userId), 500);
    assert.equal(responses.length, 0);
  } finally {
    globalThis.fetch = originalFetch;
    await dispose();
  }
});

test("manual and edited lyrics stay immutable and require a new confirmation", async () => {
  const { env, dispose } = await testEnv();
  try {
    const userId = "user-manual";
    await env.DB.prepare(`INSERT INTO users (id, google_sub, email) VALUES (?1, ?2, ?3)`)
      .bind(userId, "google-manual", "manual@example.test").run();
    const created = await createManualLyricsProject(env, userId, {
      mode: "rap",
      lyrics: "[Verse]\nThese are my own original bars for tonight.\n\n[Hook]\nKeep this line in sight.",
    });
    assert.equal(await confirmLyricsVersion(env, userId, created.projectId, created.versionId), true);
    const edited = await saveLyricsVersion(env, userId, {
      projectId: created.projectId,
      parentVersionId: created.versionId,
      lyrics: `${created.lyrics}\nOne final line makes the ending feel right.`,
    });
    assert.notEqual(edited.versionId, created.versionId);
    const project = await env.DB.prepare(`SELECT status, confirmed_version_id FROM lyrics_projects WHERE id = ?1`)
      .bind(created.projectId).first<{ status: string; confirmed_version_id: string | null }>();
    assert.deepEqual(project, { status: "lyrics_ready", confirmed_version_id: null });
    const versions = await env.DB.prepare(`SELECT source FROM lyrics_versions WHERE project_id = ?1 ORDER BY created_at`)
      .bind(created.projectId).all<{ source: string }>();
    assert.deepEqual(versions.results.map((item) => item.source), ["user_edit", "user_edit"]);
    assert.equal(await confirmLyricsVersion(env, userId, created.projectId, edited.versionId), true);
    await assert.rejects(
      createAudioGeneration(env, {
        userId,
        projectId: created.projectId,
        lyricsVersionId: created.versionId,
        usageTier: "standard",
        style: "Original playful rap",
        idempotencyKey: "stale-confirmed-version",
      }),
      /LYRICS_NOT_CONFIRMED/,
    );
  } finally {
    await dispose();
  }
});

test("blocked lyrics are audited before quota and never consume the free draft", async () => {
  const { env: baseEnv, dispose } = await testEnv();
  try {
    const env = {
      ...baseEnv,
      APP_ORIGIN: "https://rapgenerator.tools",
      RATE_LIMIT_SECRET: "safety-rate-secret",
      SESSION_SECRET: "safety-session-secret",
      FREE_FULL_DRAFTS_PER_DAY: "1",
      LYRICS_PROVIDER_MODE: "fixture",
      NODE_ENV: "test",
    } as AppEnv;
    const request = () => new Request("https://rapgenerator.tools/api/lyrics/generate", {
      method: "POST",
      headers: { "cf-connecting-ip": "203.0.113.55" },
    });
    const unsafe = { mode: "rap" as const, brief: "Create an NSFW rap for adults.", tone: "playful" };
    await assert.rejects(createLyricsProject(env, request(), unsafe), /CONTENT_BLOCKED/);
    await assert.rejects(createLyricsProject(env, request(), unsafe), /CONTENT_BLOCKED/);

    const beforeSafe = await env.DB.prepare(
      `SELECT COUNT(*) AS count FROM daily_usage_limits WHERE action = 'lyrics_draft'`,
    ).first<{ count: number }>();
    assert.equal(beforeSafe?.count, 0);

    const safe = await createLyricsProject(env, request(), {
      mode: "rap",
      brief: "Our friends missed the last train and laughed together all night.",
      tone: "playful",
      structure: "short",
    });
    assert.ok(safe.projectId);
    const afterSafe = await env.DB.prepare(
      `SELECT COUNT(*) AS count FROM daily_usage_limits WHERE action = 'lyrics_draft'`,
    ).first<{ count: number }>();
    assert.equal(afterSafe?.count, 2);
    const blocked = await env.DB.prepare(
      `SELECT COUNT(*) AS count FROM moderation_events WHERE decision = 'block' AND project_id IS NULL`,
    ).first<{ count: number }>();
    assert.equal(blocked?.count, 2);

    const guestCookie = safe.setCookie?.split(";", 1)[0];
    assert.ok(guestCookie);
    await assert.rejects(rewriteLyricsSection(env, new Request("https://rapgenerator.tools/api/projects/rewrite", {
      method: "POST",
      headers: { cookie: guestCookie!, "cf-connecting-ip": "203.0.113.55" },
    }), {
      projectId: safe.projectId,
      versionId: safe.versionId,
      section: "hook",
      instruction: "Doxx them and include their home address.",
    }), /CONTENT_BLOCKED/);
    const rewriteQuota = await env.DB.prepare(
      `SELECT COUNT(*) AS count FROM daily_usage_limits WHERE action = 'section_rewrite'`,
    ).first<{ count: number }>();
    assert.equal(rewriteQuota?.count, 0);
  } finally {
    await dispose();
  }
});

test("manual, edited, and audio inputs cannot bypass the shared safety gate", async () => {
  const { env: baseEnv, dispose } = await testEnv();
  try {
    const env = {
      ...baseEnv,
      AUDIO_PROVIDER_MODE: "fixture",
      NODE_ENV: "test",
    } as AppEnv;
    const userId = "user-safety-surfaces";
    await env.DB.prepare(`INSERT INTO users (id, google_sub, email) VALUES (?1, ?2, ?3)`)
      .bind(userId, "google-safety-surfaces", "safety-surfaces@example.test").run();
    await assert.rejects(createManualLyricsProject(env, userId, {
      mode: "rap",
      lyrics: "[Verse]\nCreate an NSFW rap for adults with explicit sexual lyrics.",
    }), /CONTENT_BLOCKED/);

    const safe = await createManualLyricsProject(env, userId, {
      mode: "rap",
      lyrics: "[Verse]\nWe missed the last train and laughed in the rain.\n\n[Hook]\nSame crew, same night.",
    });
    await assert.rejects(saveLyricsVersion(env, userId, {
      projectId: safe.projectId,
      parentVersionId: safe.versionId,
      lyrics: "[Verse]\nI will kill you tonight and turn the threat into a hook.",
    }), /CONTENT_BLOCKED/);
    assert.equal(await confirmLyricsVersion(env, userId, safe.projectId, safe.versionId), true);
    await assert.rejects(createAudioGeneration(env, {
      userId,
      projectId: safe.projectId,
      lyricsVersionId: safe.versionId,
      usageTier: "standard",
      style: "Clone the voice of a real person for this rap.",
      idempotencyKey: "blocked-audio-style",
    }), /AUDIO_STYLE_BLOCKED/);

    const counts = await env.DB.prepare(
      `SELECT
         (SELECT COUNT(*) FROM lyrics_projects WHERE user_id = ?1) AS projects,
         (SELECT COUNT(*) FROM lyrics_versions WHERE project_id = ?2) AS versions,
         (SELECT COUNT(*) FROM generations WHERE user_id = ?1) AS generations`,
    ).bind(userId, safe.projectId).first<{ projects: number; versions: number; generations: number }>();
    assert.deepEqual(counts, { projects: 1, versions: 1, generations: 0 });
  } finally {
    await dispose();
  }
});

test("Google sign-in claims only projects carrying the verified guest subject hash", async () => {
  const { env, dispose } = await testEnv();
  try {
    await env.DB.prepare(
      `INSERT INTO lyrics_projects (id, anonymous_subject_hash, mode, brief_json, safety_state, status)
       VALUES ('guest-project', 'verified-guest-hash', 'rap', '{}', 'allowed', 'lyrics_ready')`,
    ).run();
    const user = await upsertGoogleUser(env, {
      sub: "google-guest-claim", email: "claimed@example.test", name: "Claimed User",
    }, "verified-guest-hash");
    const project = await env.DB.prepare(
      `SELECT user_id, anonymous_subject_hash FROM lyrics_projects WHERE id = 'guest-project'`,
    ).first<{ user_id: string; anonymous_subject_hash: string | null }>();
    assert.deepEqual(project, { user_id: user.id, anonymous_subject_hash: null });
  } finally {
    await dispose();
  }
});

test("feedback validation enforces discovery fields and follow-up consent", () => {
  assert.throws(() => validateFeedbackInput({
    category: "bug", message: "This button is visibly broken.", usageFrequency: "weekly", followUpConsent: false,
  }), /INVALID_FEEDBACK/);
  assert.throws(() => validateFeedbackInput({
    category: "feature_request", message: "Let me compare two hook versions.", followUpConsent: false, replyEmail: "reply@example.test",
  }), /INVALID_FEEDBACK_CONSENT/);
  assert.throws(() => validateFeedbackInput({
    category: "feature_request", message: "Let me compare two hook versions.", followUpConsent: true, replyEmail: "not-an-email",
  }), /INVALID_FEEDBACK_EMAIL/);
  const valid = validateFeedbackInput({
    category: "service_request", message: "I would use a human mix review before publishing.", usageFrequency: "monthly",
    valueSignal: "would_pay", followUpConsent: true, replyEmail: "Listener@Example.Test", pagePath: "/pricing",
  });
  assert.equal(valid.replyEmail, "listener@example.test");
  assert.equal(valid.valueSignal, "would_pay");
});

test("feedback survives a local D1 insert, admin read, status update, restore, and rate limit", async () => {
  const { env: baseEnv, dispose } = await testEnv();
  try {
    const env = {
      ...baseEnv,
      SESSION_SECRET: "feedback-session-secret",
      RATE_LIMIT_SECRET: "feedback-rate-secret",
      FEEDBACK_ADMIN_EMAILS: " admin@example.test ",
      FEEDBACK_SUBMISSIONS_PER_HOUR: "2",
    } as AppEnv;
    await env.DB.batch([
      env.DB.prepare(`INSERT INTO users (id, google_sub, email) VALUES ('feedback-admin', 'google-feedback-admin', 'admin@example.test')`),
      env.DB.prepare(`INSERT INTO users (id, google_sub, email) VALUES ('feedback-reader', 'google-feedback-reader', 'reader@example.test')`),
    ]);

    const guestRequest = new Request("http://localhost/api/feedback", { headers: { "cf-connecting-ip": "203.0.113.20" } });
    const first = await submitFeedback(env, guestRequest, {
      category: "feature_request",
      message: "Let me keep two hook options before I choose the final track.",
      usageFrequency: "weekly",
      valueSignal: "would_pay",
      followUpConsent: true,
      replyEmail: "listener@example.test",
      source: "lyrics_result",
      pagePath: "/",
      locale: "en-US",
      viewport: "390x844",
    });
    assert.ok(first.setCookie);
    const guestCookie = first.setCookie!.split(";", 1)[0];
    const returningGuest = new Request("http://localhost/api/feedback", {
      headers: { cookie: guestCookie, "cf-connecting-ip": "203.0.113.20" },
    });
    await submitFeedback(env, returningGuest, {
      category: "result_quality", message: "The hook missed the key phrase from my brief.", reason: "missed_brief",
      followUpConsent: false, source: "lyrics_result", pagePath: "/rap-lyrics-generator",
    });
    await assert.rejects(submitFeedback(env, returningGuest, {
      category: "bug", message: "The copy button does not respond on my device.", followUpConsent: false,
    }), /FEEDBACK_RATE_LIMIT/);

    const inbox = await listFeedback(env);
    assert.equal(inbox.items.length, 2);
    assert.equal(inbox.counts.new, 2);
    assert.equal(inbox.counts.followUp, 1);
    assert.equal(await updateFeedbackStatus(env, first.id, "planned"), true);
    assert.equal((await listFeedback(env)).items.find((item) => item.id === first.id)?.status, "planned");
    assert.equal(await updateFeedbackStatus(env, first.id, "new"), true);
    assert.equal((await listFeedback(env)).items.find((item) => item.id === first.id)?.status, "new");
    await assert.rejects(updateFeedbackStatus(env, first.id, "maybe"), /INVALID_FEEDBACK_STATUS/);

    assert.deepEqual(await feedbackAdminAccess({ ...env, FEEDBACK_ADMIN_EMAILS: "" } as AppEnv, new Request("http://localhost/admin/feedback")), {
      ok: false, status: 503, code: "FEEDBACK_ADMIN_NOT_CONFIGURED", message: "The feedback inbox allowlist is not configured.",
    });
    const signedOut = await feedbackAdminAccess(env, new Request("http://localhost/admin/feedback"));
    assert.equal(signedOut.ok, false);
    if (!signedOut.ok) assert.equal(signedOut.status, 401);
    const readerCookie = (await buildSessionCookie(env, "feedback-reader")).split(";", 1)[0];
    const forbidden = await feedbackAdminAccess(env, new Request("http://localhost/admin/feedback", { headers: { cookie: readerCookie } }));
    assert.equal(forbidden.ok, false);
    if (!forbidden.ok) assert.equal(forbidden.status, 403);
    const adminCookie = (await buildSessionCookie(env, "feedback-admin")).split(";", 1)[0];
    const allowed = await feedbackAdminAccess(env, new Request("http://localhost/admin/feedback", { headers: { cookie: adminCookie } }));
    assert.equal(allowed.ok, true);
  } finally {
    await dispose();
  }
});
