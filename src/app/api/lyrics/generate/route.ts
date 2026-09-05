import { getEnv } from "@/server/env";
import { errorJson, json, readJson, safeMessage } from "@/server/http";
import { createLyricsProject, type LyricsInput } from "@/server/lyrics";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const env = getEnv();
  try {
    const input = await readJson<LyricsInput>(request);
    if (!input) return errorJson("INVALID_JSON", "Send a valid JSON brief.", 400);
    const result = await createLyricsProject(env, request, input);
    const response = json({ projectId: result.projectId, versionId: result.versionId, lyrics: result.lyrics, structure: result.structure, safety: result.safety }, 201);
    if (result.setCookie) response.headers.append("set-cookie", result.setCookie);
    return response;
  } catch (error) {
    const code = safeMessage(error);
    if (code === "PAYLOAD_TOO_LARGE") return errorJson(code, "The brief is too large.", 413);
    if (code === "INVALID_LYRICS_INPUT") return errorJson(code, "Add a real moment in 20–6,000 characters.", 400);
    if (code === "DAILY_DRAFT_LIMIT") return errorJson(code, "Today’s free lyric draft is already used.", 429);
    if (code === "CONTENT_BLOCKED") return errorJson(code, "This request crosses the safety boundary.", 400);
    if (code === "UNSAFE_PROVIDER_OUTPUT") return errorJson(code, "The generated result did not pass the output safety check.", 503);
    if (code === "LYRICS_OUTPUT_TOO_LARGE") return errorJson(code, "The generated lyrics were too long for a complete audio render. Try a shorter draft.", 502);
    if (code === "LYRICS_PROVIDER_NOT_SELECTED") return errorJson(code, "Lyrics generation is being connected.", 503);
    if (["FAL_KEY_MISSING", "LYRICS_PROVIDER_FAILED", "LYRICS_PROVIDER_INVALID_OUTPUT"].includes(code)) {
      return errorJson("LYRICS_PROVIDER_UNAVAILABLE", "Lyrics generation is temporarily unavailable.", 502);
    }
    console.error("lyrics generation failed", { code });
    return errorJson("LYRICS_GENERATION_FAILED", "Lyrics could not be generated.", 500);
  }
}
