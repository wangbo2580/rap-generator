import { currentUser } from "@/server/auth";
import { getEnv } from "@/server/env";
import { errorJson, json, readJson } from "@/server/http";
import { guestIdentity } from "@/server/identity";

export const dynamic = "force-dynamic";
const POLICY_VERSION = "2026-09-07";

export async function POST(request: Request): Promise<Response> {
  const env = getEnv();
  const body = await readJson<{ analytics?: boolean }>(request).catch(() => null);
  if (typeof body?.analytics !== "boolean") return errorJson("INVALID_CONSENT", "Choose whether optional analytics may load.", 400);
  const user = await currentUser(request, env);
  const guest = user ? null : await guestIdentity(env, request, true);
  if (!user && !guest) return errorJson("CONSENT_IDENTITY_FAILED", "Cookie choice could not be saved.", 500);
  const expiresAt = new Date(Date.now() + 730 * 86_400_000).toISOString();
  await env.DB.prepare(
    `INSERT INTO consent_records
     (id, user_id, anonymous_subject_hash, analytics, marketing, policy_version, expires_at)
     VALUES (?1, ?2, ?3, ?4, 0, ?5, ?6)`,
  ).bind(crypto.randomUUID(), user?.id ?? null, guest?.subjectHash ?? null, body.analytics ? 1 : 0, POLICY_VERSION, expiresAt).run();
  return json({ ok: true, analytics: body.analytics, expiresAt }, 200, guest?.setCookie ? { "set-cookie": guest.setCookie } : undefined);
}
