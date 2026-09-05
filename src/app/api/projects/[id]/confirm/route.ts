import { currentUser } from "@/server/auth";
import { getEnv } from "@/server/env";
import { errorJson, json, readJson } from "@/server/http";
import { confirmLyricsVersion } from "@/server/lyrics";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  const env = getEnv();
  const user = await currentUser(request, env);
  if (!user) return errorJson("AUTH_REQUIRED", "Sign in before confirming lyrics for audio.", 401);
  const body = await readJson<{ versionId?: string }>(request).catch(() => null);
  if (!body?.versionId) return errorJson("VERSION_REQUIRED", "Choose a lyric version.", 400);
  const { id } = await params;
  if (!await confirmLyricsVersion(env, user.id, id, body.versionId)) return errorJson("PROJECT_NOT_FOUND", "The project or version was not found.", 404);
  return json({ ok: true, projectId: id, versionId: body.versionId });
}
