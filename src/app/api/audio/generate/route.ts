import { currentUser } from "@/server/auth";
import { type UsageTier } from "@/server/audio-provider";
import { getEnv } from "@/server/env";
import { createAudioGeneration } from "@/server/generation";
import { errorJson, json, readJson, safeMessage } from "@/server/http";

export const dynamic = "force-dynamic";

type Body = { projectId?: string; lyricsVersionId?: string; usageTier?: UsageTier; style?: string; idempotencyKey?: string };

export async function POST(request: Request): Promise<Response> {
  const env = getEnv();
  const user = await currentUser(request, env);
  if (!user) return errorJson("AUTH_REQUIRED", "Sign in before creating audio.", 401);
  const body = await readJson<Body>(request).catch(() => null);
  if (!body?.projectId || !body.lyricsVersionId || !body.idempotencyKey || body.usageTier !== "standard") {
    return errorJson("INVALID_AUDIO_REQUEST", "Project, confirmed lyric version, standard audio option, and idempotency key are required.", 400);
  }
  try {
    const result = await createAudioGeneration(env, {
      userId: user.id,
      projectId: body.projectId,
      lyricsVersionId: body.lyricsVersionId,
      usageTier: body.usageTier,
      style: body.style?.trim().slice(0, 500) || null,
      idempotencyKey: body.idempotencyKey.slice(0, 120),
    });
    return json(result, 202);
  } catch (error) {
    const code = safeMessage(error);
    if (code === "AUDIO_PROVIDER_NOT_SELECTED") return errorJson(code, "Audio generation is temporarily unavailable.", 503);
    if (code === "LYRICS_NOT_CONFIRMED") return errorJson(code, "Confirm a lyric version before audio.", 409);
    if (code === "AUDIO_LYRICS_TOO_LONG") return errorJson(code, "Shorten the confirmed lyrics to 3,500 characters before audio.", 422);
    if (code === "AUDIO_LYRICS_BLOCKED") return errorJson(code, "These lyrics cross a safety boundary and cannot be rendered.", 400);
    if (code === "AUDIO_STYLE_BLOCKED") return errorJson(code, "Use an original style description without unsafe instructions.", 400);
    if (code === "INSUFFICIENT_CREDITS") return errorJson(code, "There are not enough active credits.", 402);
    console.error("audio generation failed", { code });
    return errorJson("AUDIO_GENERATION_FAILED", "Audio could not be started.", 502);
  }
}
