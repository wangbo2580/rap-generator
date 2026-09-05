import { getEnv } from "@/server/env";
import { errorJson, json, readJson, safeMessage } from "@/server/http";
import { rewriteLyricsSection } from "@/server/lyrics";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  const body = await readJson<{ versionId?: string; section?: string; instruction?: string }>(request).catch(() => null);
  if (!body?.versionId || !body.section || !body.instruction) return errorJson("INVALID_REWRITE_INPUT", "Version, section, and instruction are required.", 400);
  const { id } = await params;
  try {
    return json(await rewriteLyricsSection(getEnv(), request, {
      projectId: id,
      versionId: body.versionId,
      section: body.section,
      instruction: body.instruction,
    }), 201);
  } catch (error) {
    const code = safeMessage(error);
    if (code === "PROJECT_NOT_FOUND") return errorJson(code, "Project not found.", 404);
    if (code === "DAILY_REWRITE_LIMIT") return errorJson(code, "Today’s free rewrites are already used.", 429);
    if (code === "CONTENT_BLOCKED") return errorJson(code, "This rewrite crosses the safety boundary.", 400);
    if (code === "LYRICS_OUTPUT_TOO_LARGE") return errorJson(code, "The rewritten lyrics were too long for a complete audio render.", 502);
    if (code === "LYRICS_PROVIDER_NOT_SELECTED" || code === "UNSAFE_PROVIDER_OUTPUT") return errorJson(code, "Rewrite generation is being verified.", 503);
    return errorJson("REWRITE_FAILED", "This section could not be rewritten.", 500);
  }
}
