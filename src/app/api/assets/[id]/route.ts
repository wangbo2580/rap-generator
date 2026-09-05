import { currentUser } from "@/server/auth";
import { getEnv } from "@/server/env";
import { errorJson } from "@/server/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  const env = getEnv();
  const user = await currentUser(request, env);
  if (!user) return errorJson("AUTH_REQUIRED", "Sign in to download this file.", 401);
  const { id } = await params;
  const asset = await env.DB.prepare(
    `SELECT object_key, mime_type FROM assets WHERE id = ?1 AND user_id = ?2 AND visibility != 'deleted'`,
  ).bind(id, user.id).first<{ object_key: string; mime_type: string }>();
  if (!asset) return errorJson("ASSET_NOT_FOUND", "File not found.", 404);
  const object = await env.AUDIO.get(asset.object_key);
  if (!object?.body) return errorJson("ASSET_UNAVAILABLE", "File is temporarily unavailable.", 503);
  return new Response(object.body, {
    headers: {
      "content-type": asset.mime_type,
      "content-disposition": `attachment; filename="rap-generator-${id}.mp3"`,
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
