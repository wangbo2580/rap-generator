import { currentUser } from "./auth";
import type { AppEnv } from "./env";
import { positiveInt } from "./env";
import { guestIdentity } from "./identity";
import { generateLyrics, type LyricsMode } from "./lyrics-provider";
import { claimDailyQuota } from "./quota";
import { assessSafety } from "./safety";
import { sha256Hex } from "./http";

export type LyricsInput = {
  mode?: LyricsMode;
  brief?: string;
  tone?: string;
  clean?: boolean;
  structure?: "short" | "standard";
};

export async function createLyricsProject(env: AppEnv, request: Request, input: LyricsInput) {
  const mode = input.mode;
  const brief = input.brief?.trim() ?? "";
  const maxBrief = positiveInt(env.MAX_BRIEF_CHARS, 6000);
  if (!mode || !["rap", "diss", "roast"].includes(mode) || brief.length < 20 || brief.length > maxBrief) {
    throw new Error("INVALID_LYRICS_INPUT");
  }
  const user = await currentUser(request, env);
  const guest = user ? null : await guestIdentity(env, request, true);
  if (!user && !guest) throw new Error("GUEST_IDENTITY_FAILED");
  const subject = user ? `user:${user.id}` : `guest:${guest!.subjectHash}`;
  const limit = positiveInt(env.FREE_FULL_DRAFTS_PER_DAY, 1);
  if (await claimDailyQuota(env, subject, "lyrics_draft", limit) === null) throw new Error("DAILY_DRAFT_LIMIT");
  if (guest && await claimDailyQuota(env, `ip:${guest.ipHash}`, "lyrics_draft", limit) === null) throw new Error("DAILY_DRAFT_LIMIT");
  const safety = assessSafety({ brief, style: input.tone });
  const inputHash = await sha256Hex(`${brief}\n${input.tone ?? ""}`);
  const projectId = crypto.randomUUID();
  const inputModerationId = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO moderation_events (id, user_id, project_id, category, decision, rule_version, input_hash, details_json)
     VALUES (?1, ?2, NULL, ?3, ?4, 'rap-safety-v1', ?5, ?6)`,
  ).bind(inputModerationId, user?.id ?? null, safety.categories.join(",") || "none", safety.decision, inputHash,
    JSON.stringify({ categories: safety.categories })).run();
  if (safety.decision === "block") throw new Error("CONTENT_BLOCKED");
  const result = await generateLyrics(env, {
    mode,
    brief,
    tone: safety.sanitizedStyle,
    clean: input.clean !== false,
    structure: input.structure ?? "standard",
  });
  if (result.lyrics.length > positiveInt(env.MAX_LYRICS_CHARS, 12000)) throw new Error("LYRICS_OUTPUT_TOO_LARGE");
  const outputSafety = assessSafety({ brief: result.lyrics });
  if (outputSafety.decision === "block") {
    await env.DB.prepare(
      `INSERT INTO moderation_events (id, user_id, category, decision, rule_version, input_hash, details_json)
       VALUES (?1, ?2, ?3, 'block', 'rap-output-safety-v1', ?4, ?5)`,
    ).bind(crypto.randomUUID(), user?.id ?? null, outputSafety.categories.join(","), await sha256Hex(result.lyrics),
      JSON.stringify({ stage: "output", categories: outputSafety.categories })).run();
    throw new Error("UNSAFE_PROVIDER_OUTPUT");
  }
  const versionId = crypto.randomUUID();
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO lyrics_projects
       (id, user_id, anonymous_subject_hash, mode, brief_json, safety_state, status)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, 'lyrics_ready')`,
    ).bind(projectId, user?.id ?? null, guest?.subjectHash ?? null, mode,
      JSON.stringify({ brief, tone: input.tone ?? null, clean: input.clean !== false, structure: input.structure ?? "standard" }),
      safety.decision === "soft_filter" ? "soft_filtered" : "allowed"),
    env.DB.prepare(
      `INSERT INTO lyrics_versions
       (id, project_id, source, lyrics_text, structure_json, provider, model, prompt_version, input_chars, output_chars, provider_cost_microusd)
       VALUES (?1, ?2, 'initial', ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)`,
    ).bind(versionId, projectId, result.lyrics, JSON.stringify(result.structure), result.provider, result.model,
      result.promptVersion, brief.length, result.lyrics.length, result.costMicrousd),
    env.DB.prepare(
      `UPDATE moderation_events SET project_id = ?2 WHERE id = ?1`,
    ).bind(inputModerationId, projectId),
  ]);
  return {
    projectId,
    versionId,
    lyrics: result.lyrics,
    structure: result.structure,
    safety: safety.decision,
    setCookie: guest?.setCookie ?? null,
  };
}

export async function confirmLyricsVersion(env: AppEnv, userId: string, projectId: string, versionId: string): Promise<boolean> {
  const result = await env.DB.prepare(
    `UPDATE lyrics_projects SET confirmed_version_id = ?3, status = 'confirmed', updated_at = CURRENT_TIMESTAMP
     WHERE id = ?1 AND user_id = ?2 AND status IN ('lyrics_ready', 'confirmed')
       AND EXISTS (SELECT 1 FROM lyrics_versions WHERE id = ?3 AND project_id = ?1)`,
  ).bind(projectId, userId, versionId).run();
  return result.meta.changes === 1;
}

export async function rewriteLyricsSection(
  env: AppEnv,
  request: Request,
  input: { projectId: string; versionId: string; section: string; instruction: string },
) {
  if (!input.section.trim() || !input.instruction.trim() || input.instruction.length > 1000) throw new Error("INVALID_REWRITE_INPUT");
  const user = await currentUser(request, env);
  const guest = user ? null : await guestIdentity(env, request, false);
  if (!user && !guest) throw new Error("PROJECT_NOT_FOUND");
  const row = await env.DB.prepare(
    `SELECT p.mode, p.brief_json, v.lyrics_text FROM lyrics_projects p
     JOIN lyrics_versions v ON v.project_id = p.id
     WHERE p.id = ?1 AND v.id = ?2 AND p.deleted_at IS NULL
       AND ((?3 IS NOT NULL AND p.user_id = ?3) OR (?4 IS NOT NULL AND p.anonymous_subject_hash = ?4))`,
  ).bind(input.projectId, input.versionId, user?.id ?? null, guest?.subjectHash ?? null)
    .first<{ mode: LyricsMode; brief_json: string; lyrics_text: string }>();
  if (!row) throw new Error("PROJECT_NOT_FOUND");
  const subject = user ? `user:${user.id}` : `guest:${guest!.subjectHash}`;
  const limit = positiveInt(env.FREE_REWRITES_PER_DAY, 5);
  if (await claimDailyQuota(env, subject, "section_rewrite", limit) === null) throw new Error("DAILY_REWRITE_LIMIT");
  const safety = assessSafety({ brief: input.instruction });
  if (safety.decision === "block") throw new Error("CONTENT_BLOCKED");
  const brief = `Rewrite only the ${input.section} section. Instruction: ${input.instruction}. Existing lyrics: ${row.lyrics_text}`;
  const result = await generateLyrics(env, { mode: row.mode, brief, tone: safety.sanitizedStyle, clean: true, structure: "short" });
  const outputSafety = assessSafety({ brief: result.lyrics });
  if (outputSafety.decision === "block") throw new Error("UNSAFE_PROVIDER_OUTPUT");
  const versionId = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO lyrics_versions
     (id, project_id, parent_version_id, source, lyrics_text, structure_json, provider, model, prompt_version, input_chars, output_chars, provider_cost_microusd)
     VALUES (?1, ?2, ?3, 'rewrite', ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)`,
  ).bind(versionId, input.projectId, input.versionId, result.lyrics, JSON.stringify(result.structure), result.provider,
    result.model, result.promptVersion, brief.length, result.lyrics.length, result.costMicrousd).run();
  await env.DB.prepare(`UPDATE lyrics_projects SET updated_at = CURRENT_TIMESTAMP WHERE id = ?1`).bind(input.projectId).run();
  return { versionId, lyrics: result.lyrics, structure: result.structure };
}
