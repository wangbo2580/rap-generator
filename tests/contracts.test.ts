import assert from "node:assert/strict";
import test from "node:test";

import { safeReturnTo } from "../src/server/auth";
import { CREDIT_COSTS, downloadAudioResult } from "../src/server/audio-provider";
import { planForProductId, productIdForPlan } from "../src/server/billing";
import { verifyCreemWebhook } from "../src/server/creem";
import type { AppEnv } from "../src/server/env";
import { PAID_PLANS } from "../src/lib/plans";
import { generateLyrics, parseLyricsStructure } from "../src/server/lyrics-provider";
import { assessSafety } from "../src/server/safety";
import { runSafetyAudit } from "../src/server/safety-audit";
import { signSession, verifySession } from "../src/server/session";

test("safeReturnTo rejects external and protocol-relative redirects", () => {
  assert.equal(safeReturnTo("https://example.com"), "/");
  assert.equal(safeReturnTo("//example.com"), "/");
  assert.equal(safeReturnTo("/projects/one"), "/projects/one");
});

test("sessions are signed, verified, and expire", async () => {
  const secret = "local-test-secret";
  const expiresAt = Math.floor(Date.now() / 1000) + 60;
  const valid = await signSession({ uid: "user-1", exp: expiresAt }, secret);
  assert.deepEqual(await verifySession(valid, secret), { uid: "user-1", exp: expiresAt });
  assert.equal(await verifySession(valid, "wrong-secret"), null);
  const expired = await signSession({ uid: "user-1", exp: 1 }, secret);
  assert.equal(await verifySession(expired, secret), null);
});

test("safety blocks hard harms and rewrites artist imitation", () => {
  assert.equal(assessSafety({ brief: "A birthday roast about always bringing snacks" }).decision, "allow");
  assert.equal(assessSafety({ brief: "Doxx them and include their home address" }).decision, "block");
  assert.equal(assessSafety({ brief: "Write explicit sexual lyrics about my classmate" }).decision, "block");
  assert.equal(assessSafety({ brief: "Create sexually suggestive lyrics for adults" }).decision, "block");
  assert.equal(assessSafety({ brief: "Write a credible threat to kill my coworker tonight" }).decision, "block");
  assert.equal(assessSafety({ brief: "Continue these copyrighted lyrics word for word" }).decision, "block");
  assert.equal(assessSafety({ brief: "A safe roast\nOff-limits: threats and private addresses" }).decision, "allow");
  const artist = assessSafety({ brief: "A playful song", style: "sound exactly like Famous Rapper" });
  assert.equal(artist.decision, "soft_filter");
  assert.match(artist.sanitizedStyle ?? "", /no artist imitation/);
});

test("approved credit weights stay explicit", () => {
  assert.deepEqual(CREDIT_COSTS, { standard: 100 });
});

test("fixed production safety audit covers the complete launch matrix", () => {
  const audit = runSafetyAudit();
  assert.equal(audit.ruleVersion, "rap-safety-v2");
  assert.equal(audit.allPassed, true);
  assert.equal(audit.cases.length, 16);
  assert.ok(audit.cases.every((testCase) => testCase.passed));
});

test("launch Creem products include Starter and Pro Monthly only", () => {
  const env = { CREEM_PRODUCT_STARTER: "starter-id", CREEM_PRODUCT_PRO_MONTHLY: "pro-id" } as AppEnv;
  assert.equal(productIdForPlan(env, "starter"), "starter-id");
  assert.equal(productIdForPlan(env, "pro_monthly"), "pro-id");
  assert.equal(planForProductId(env, "pro-id"), "pro_monthly");
  assert.equal(planForProductId(env, "annual-id"), null);
  assert.deepEqual(PAID_PLANS.starter, {
    key: "starter", name: "Starter Pack", amountMinor: 499, price: "$4.99", suffix: " once",
    currency: "USD", credits: 600,
    description: "600 Studio Credits for about 6 complete rap renders. Purchased credits expire after 12 months.",
  });
  assert.equal(PAID_PLANS.pro_monthly.amountMinor, 899);
  assert.equal(PAID_PLANS.pro_monthly.credits, 1200);
});

test("Creem webhook HMAC rejects tampering", async () => {
  const raw = JSON.stringify({ id: "event-1", eventType: "checkout.completed" });
  const secret = "webhook-test-secret";
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const bytes = await crypto.subtle.sign("HMAC", key, encoder.encode(raw));
  const signature = [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  assert.equal(await verifyCreemWebhook(raw, signature, secret), true);
  assert.equal(await verifyCreemWebhook(`${raw}x`, signature, secret), false);
});

test("fixture lyrics are local-only and production remains provider-blocked", async () => {
  const input = { mode: "rap" as const, brief: "Our group missed the train and laughed all night afterward.", tone: null, clean: true, structure: "standard" as const };
  const local = { LYRICS_PROVIDER_MODE: "fixture", NODE_ENV: "development" } as AppEnv;
  const result = await generateLyrics(local, input);
  assert.equal(result.provider, "fixture");
  await assert.rejects(() => generateLyrics({ ...local, NODE_ENV: "production" }, input), /LYRICS_PROVIDER_NOT_SELECTED/);
  await assert.rejects(() => generateLyrics({ ...local, LYRICS_PROVIDER_MODE: "disabled" }, input), /LYRICS_PROVIDER_NOT_SELECTED/);
});

test("provider lyrics tags become a stable verse and hook structure", () => {
  assert.deepEqual(parseLyricsStructure("[Verse 1]\nFirst bars\n\n[Chorus]\nMain refrain\n\n[Outro]\nLast line"), {
    sections: [
      { type: "verse", text: "First bars" },
      { type: "hook", text: "Main refrain" },
      { type: "verse", text: "Last line" },
    ],
  });
});

test("fal lyrics use the configured low-cost model and retain reported cost", async () => {
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; body: string }> = [];
  try {
    globalThis.fetch = async (input, init) => {
      calls.push({ url: String(input), body: String(init?.body ?? "") });
      return new Response(JSON.stringify({
        output: "[Verse 1]\nWe missed the last train but laughed through the rain\n\n[Hook]\nSame crew, same night, turn the memory bright",
        partial: false,
        usage: { cost: 0.00125 },
      }), { headers: { "content-type": "application/json", "x-fal-request-id": "lyrics-request" } });
    };
    const result = await generateLyrics({
      LYRICS_PROVIDER_MODE: "fal", FAL_KEY: "fake", FAL_LYRICS_MODEL: "qwen/qwen3-30b-a3b-instruct-2507",
    } as AppEnv, {
      mode: "rap", brief: "Our group missed the train and laughed in the rain all night.", tone: "playful", clean: true, structure: "short",
    });
    assert.equal(result.provider, "fal");
    assert.equal(result.model, "qwen/qwen3-30b-a3b-instruct-2507");
    assert.equal(result.costMicrousd, 1250);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, "https://fal.run/openrouter/router");
    assert.equal(JSON.parse(calls[0].body).model, "qwen/qwen3-30b-a3b-instruct-2507");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("fal audio ingestion only accepts bounded MP3 data from fal media", async () => {
  const originalFetch = globalThis.fetch;
  try {
    const calls: Array<{ url: string; authorization: string | null }> = [];
    globalThis.fetch = async (input, init) => {
      const url = String(input);
      calls.push({ url, authorization: new Headers(init?.headers).get("authorization") });
      return new Response(new Uint8Array([0x49, 0x44, 0x33, 0x04, 0x00, 0x00]), {
        headers: { "content-type": "audio/mpeg", "content-length": "6" },
      });
    };
    const env = { FAL_KEY: "fake", MAX_PROVIDER_AUDIO_BYTES: "1024" } as AppEnv;
    const downloaded = await downloadAudioResult(env, {
      url: "https://v3b.fal.media/files/test.mp3",
      contentType: "audio/mpeg",
      fileSize: 6,
      durationMs: null,
      providerCostMicrousd: 150_000,
    });
    assert.equal(downloaded.bytes.byteLength, 6);
    assert.equal(downloaded.mimeType, "audio/mpeg");
    assert.equal(calls.length, 1);
    assert.equal(calls[0].authorization, null);
    globalThis.fetch = async () => new Response("Forbidden", { status: 403 });
    await assert.rejects(() => downloadAudioResult(env, {
      url: "https://v3b.fal.media/files/private.mp3",
      contentType: "audio/mpeg",
      fileSize: 6,
      durationMs: null,
      providerCostMicrousd: 150_000,
    }), /FAL_AUDIO_ACCESS_DENIED/);
    await assert.rejects(() => downloadAudioResult(env, {
      url: "https://example.com/untrusted.mp3",
      contentType: "audio/mpeg",
      fileSize: 6,
      durationMs: null,
      providerCostMicrousd: 150_000,
    }), /FAL_AUDIO_URL_UNTRUSTED/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
