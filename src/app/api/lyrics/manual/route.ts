import { currentUser } from "@/server/auth";
import { getEnv } from "@/server/env";
import { errorJson, json, readJson, safeMessage } from "@/server/http";
import { createManualLyricsProject, type ManualLyricsInput } from "@/server/lyrics";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const env = getEnv();
  const user = await currentUser(request, env);
  if (!user) return errorJson("AUTH_REQUIRED", "Sign in before saving your own lyrics.", 401);
  const body = await readJson<ManualLyricsInput>(request).catch(() => null);
  if (!body) return errorJson("INVALID_JSON", "Send valid lyrics.", 400);
  try {
    return json(await createManualLyricsProject(env, user.id, body), 201);
  } catch (error) {
    const code = safeMessage(error);
    if (code === "INVALID_MANUAL_LYRICS") return errorJson(code, "Use between 20 and 3,500 characters.", 400);
    if (code === "CONTENT_BLOCKED") return errorJson(code, "These lyrics cross a safety boundary.", 400);
    return errorJson("MANUAL_LYRICS_FAILED", "Your lyrics could not be saved.", 500);
  }
}
