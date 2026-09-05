import { currentUser } from "@/server/auth";
import { getEnv } from "@/server/env";
import { refreshAudioGeneration } from "@/server/generation";
import { errorJson, json } from "@/server/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  const env = getEnv();
  const user = await currentUser(request, env);
  if (!user) return errorJson("AUTH_REQUIRED", "Sign in to view this audio job.", 401);
  const { id } = await params;
  let job = await env.DB.prepare(
    `SELECT id, project_id, usage_tier, estimated_credits, settled_credits, status, asset_id, error_code,
       created_at, updated_at, completed_at FROM generations WHERE id = ?1 AND user_id = ?2`,
  ).bind(id, user.id).first();
  if (!job) return errorJson("JOB_NOT_FOUND", "Audio job not found.", 404);
  await refreshAudioGeneration(env, id);
  job = await env.DB.prepare(
    `SELECT id, project_id, usage_tier, estimated_credits, settled_credits, status, asset_id, error_code,
       created_at, updated_at, completed_at FROM generations WHERE id = ?1 AND user_id = ?2`,
  ).bind(id, user.id).first();
  return json({ job });
}
