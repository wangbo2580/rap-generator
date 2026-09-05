import { currentUser } from "@/server/auth";
import { getEnv } from "@/server/env";
import { errorJson, json, sha256Hex } from "@/server/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  const env = getEnv();
  const user = await currentUser(request, env);
  if (!user) return errorJson("AUTH_REQUIRED", "Sign in to share this file.", 401);
  const { id } = await params;
  const asset = await env.DB.prepare(
    `SELECT id FROM assets WHERE id = ?1 AND user_id = ?2 AND visibility != 'deleted'`,
  ).bind(id, user.id).first();
  if (!asset) return errorJson("ASSET_NOT_FOUND", "File not found.", 404);
  const token = `${crypto.randomUUID()}${crypto.randomUUID()}`.replaceAll("-", "");
  const tokenHash = await sha256Hex(token);
  const shareId = crypto.randomUUID();
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO share_links (id, asset_id, user_id, token_hash, expires_at)
       VALUES (?1, ?2, ?3, ?4, datetime('now', '+90 days'))`,
    ).bind(shareId, id, user.id, tokenHash),
    env.DB.prepare(`UPDATE assets SET visibility = 'shared' WHERE id = ?1 AND user_id = ?2`).bind(id, user.id),
  ]);
  return json({ shareUrl: `${env.APP_ORIGIN}/api/share/${token}`, expiresInDays: 90 }, 201);
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  const env = getEnv();
  const user = await currentUser(request, env);
  if (!user) return errorJson("AUTH_REQUIRED", "Sign in to revoke sharing.", 401);
  const { id } = await params;
  await env.DB.batch([
    env.DB.prepare(
      `UPDATE share_links SET revoked_at = CURRENT_TIMESTAMP
       WHERE asset_id = ?1 AND user_id = ?2 AND revoked_at IS NULL`,
    ).bind(id, user.id),
    env.DB.prepare(
      `UPDATE assets SET visibility = 'private'
       WHERE id = ?1 AND user_id = ?2 AND visibility = 'shared'`,
    ).bind(id, user.id),
  ]);
  return json({ ok: true });
}
