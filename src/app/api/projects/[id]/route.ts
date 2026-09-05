import { currentUser } from "@/server/auth";
import { getEnv } from "@/server/env";
import { errorJson, json, readJson, safeMessage } from "@/server/http";
import { saveLyricsVersion } from "@/server/lyrics";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  const env = getEnv();
  const user = await currentUser(request, env);
  if (!user) return errorJson("AUTH_REQUIRED", "Sign in to view this project.", 401);
  const { id } = await params;
  const project = await env.DB.prepare(
    `SELECT id, mode, title, brief_json, safety_state, status, confirmed_version_id, created_at, updated_at
     FROM lyrics_projects WHERE id = ?1 AND user_id = ?2 AND deleted_at IS NULL`,
  ).bind(id, user.id).first();
  if (!project) return errorJson("PROJECT_NOT_FOUND", "Project not found.", 404);
  const versions = await env.DB.prepare(
    `SELECT id, parent_version_id, source, lyrics_text, structure_json, provider, model, created_at
     FROM lyrics_versions WHERE project_id = ?1 ORDER BY created_at DESC`,
  ).bind(id).all();
  return json({ project, versions: versions.results });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  const env = getEnv();
  const user = await currentUser(request, env);
  if (!user) return errorJson("AUTH_REQUIRED", "Sign in to delete this project.", 401);
  const { id } = await params;
  const result = await env.DB.prepare(
    `UPDATE lyrics_projects SET status = 'deleted', brief_json = '{}', deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?1 AND user_id = ?2 AND status != 'deleted'`,
  ).bind(id, user.id).run();
  if (result.meta.changes !== 1) return errorJson("PROJECT_NOT_FOUND", "Project not found.", 404);
  await env.DB.prepare(`UPDATE lyrics_versions SET lyrics_text = '[deleted]', structure_json = '{}' WHERE project_id = ?1`).bind(id).run();
  return json({ ok: true });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  const env = getEnv();
  const user = await currentUser(request, env);
  if (!user) return errorJson("AUTH_REQUIRED", "Sign in before saving lyrics.", 401);
  const body = await readJson<{ parentVersionId?: string; lyrics?: string }>(request).catch(() => null);
  if (!body?.parentVersionId || typeof body.lyrics !== "string") {
    return errorJson("INVALID_MANUAL_LYRICS", "A parent version and lyrics are required.", 400);
  }
  const { id } = await params;
  try {
    return json(await saveLyricsVersion(env, user.id, {
      projectId: id,
      parentVersionId: body.parentVersionId,
      lyrics: body.lyrics,
    }), 201);
  } catch (error) {
    const code = safeMessage(error);
    if (code === "PROJECT_NOT_FOUND") return errorJson(code, "Project not found.", 404);
    if (code === "INVALID_MANUAL_LYRICS") return errorJson(code, "Use between 20 and 3,500 characters.", 400);
    if (code === "CONTENT_BLOCKED") return errorJson(code, "These lyrics cross a safety boundary.", 400);
    return errorJson("LYRICS_SAVE_FAILED", "The edited lyrics could not be saved.", 500);
  }
}
