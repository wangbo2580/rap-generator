import { currentUser } from "@/server/auth";
import { getEnv } from "@/server/env";
import { errorJson, json } from "@/server/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const env = getEnv();
  const user = await currentUser(request, env);
  if (!user) return errorJson("AUTH_REQUIRED", "Sign in to view saved projects.", 401);
  const rows = await env.DB.prepare(
    `SELECT id, mode, title, safety_state, status, confirmed_version_id, created_at, updated_at
     FROM lyrics_projects WHERE user_id = ?1 AND deleted_at IS NULL ORDER BY updated_at DESC LIMIT 50`,
  ).bind(user.id).all();
  return json({ projects: rows.results });
}
