import { getEnv } from "@/server/env";
import { errorJson, sha256Hex } from "@/server/http";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }): Promise<Response> {
  const env = getEnv();
  const { token } = await params;
  if (!/^[a-f0-9]{64}$/i.test(token)) return errorJson("SHARE_NOT_FOUND", "Shared file not found.", 404);
  const tokenHash = await sha256Hex(token);
  const asset = await env.DB.prepare(
    `SELECT a.object_key, a.mime_type FROM share_links s
     JOIN assets a ON a.id = s.asset_id
     WHERE s.token_hash = ?1 AND s.revoked_at IS NULL AND datetime(s.expires_at) > CURRENT_TIMESTAMP
       AND a.visibility = 'shared'`,
  ).bind(tokenHash).first<{ object_key: string; mime_type: string }>();
  if (!asset) return errorJson("SHARE_NOT_FOUND", "Shared file not found.", 404);
  const object = await env.AUDIO.get(asset.object_key);
  if (!object?.body) return errorJson("ASSET_UNAVAILABLE", "Shared file is unavailable.", 503);
  return new Response(object.body, {
    headers: {
      "content-type": asset.mime_type,
      "cache-control": "private, no-store",
      "x-robots-tag": "noindex, nofollow, noarchive",
      "x-content-type-options": "nosniff",
    },
  });
}
