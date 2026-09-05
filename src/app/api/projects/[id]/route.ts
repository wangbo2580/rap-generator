import { currentUser } from "@/server/auth";
import { getEnv } from "@/server/env";
import { errorJson, json } from "@/server/http";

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
