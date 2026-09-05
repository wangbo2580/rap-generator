import assert from "node:assert/strict";
import test from "node:test";

import { safeReturnTo } from "../src/server/auth";
import { CREDIT_COSTS } from "../src/server/audio-provider";
import { planForProductId, productIdForPlan } from "../src/server/billing";
import { verifyCreemWebhook } from "../src/server/creem";
import type { AppEnv } from "../src/server/env";
import { generateLyrics } from "../src/server/lyrics-provider";
import { assessSafety } from "../src/server/safety";
import { signSession, verifySession } from "../src/server/session";

test("safeReturnTo rejects external and protocol-relative redirects", () => {
  assert.equal(safeReturnTo("https://example.com"), "/");
  assert.equal(safeReturnTo("//example.com"), "/");
  assert.equal(safeReturnTo("/projects/one"), "/projects/one");
});

test("sessions are signed, verified, and expire", async () => {
  const secret = "local-test-secret";
  const valid = await signSession({ uid: "user-1", exp: Math.floor(Date.now() / 1000) + 60 }, secret);
  assert.deepEqual(await verifySession(valid, secret), { uid: "user-1", exp: Math.floor(Date.now() / 1000) + 60 });
  assert.equal(await verifySession(valid, "wrong-secret"), null);
  const expired = await signSession({ uid: "user-1", exp: 1 }, secret);
  assert.equal(await verifySession(expired, secret), null);
});

test("safety blocks hard harms and rewrites artist imitation", () => {
  assert.equal(assessSafety({ brief: "A birthday roast about always bringing snacks" }).decision, "allow");
  assert.equal(assessSafety({ brief: "Doxx them and include their home address" }).decision, "block");
  const artist = assessSafety({ brief: "A playful song", style: "sound exactly like Famous Rapper" });
  assert.equal(artist.decision, "soft_filter");
  assert.match(artist.sanitizedStyle ?? "", /no artist imitation/);
});

test("approved credit weights stay explicit", () => {
  assert.deepEqual(CREDIT_COSTS, { standard: 100, distribution: 110, sync: 270 });
});

test("launch Creem products include Starter and Pro Monthly only", () => {
  const env = { CREEM_PRODUCT_STARTER: "starter-id", CREEM_PRODUCT_PRO_MONTHLY: "pro-id" } as AppEnv;
  assert.equal(productIdForPlan(env, "starter"), "starter-id");
  assert.equal(productIdForPlan(env, "pro_monthly"), "pro-id");
  assert.equal(planForProductId(env, "pro-id"), "pro_monthly");
  assert.equal(planForProductId(env, "annual-id"), null);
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
