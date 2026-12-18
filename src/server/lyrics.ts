import { validFormat, type DraftFormat } from "../lib/draft-format";
import { currentUser } from "./auth";
import type { AppEnv } from "./env";
import { positiveInt } from "./env";
import { guestIdentity } from "./identity";
import { generateLyrics, parseLyricsStructure, type LyricsMode } from "./lyrics-provider";
import { claimDailyQuota } from "./quota";
import { assessSafety, SAFETY_RULE_VERSION } from "./safety";
import { sha256Hex } from "./http";

export type LyricsInput = {
  mode?: LyricsMode;
  brief?: string;
  tone?: string;
  clean?: boolean;
  format?: DraftFormat;
  structure?: "short" | "standard";
};

export type ManualLyricsInput = {
  mode?: LyricsMode;
  lyrics?: string;
};

function validateManualLyrics(env: AppEnv, input: ManualLyricsInput): { mode: LyricsMode; lyrics: string } {
  const mode = input.mode;
  const lyrics = input.lyrics?.trim() ?? "";
  const maxLyrics = Math.min(positiveInt(env.MAX_LYRICS_CHARS, 3500), 3500);
  if (!mode || !["rap", "diss", "roast"].includes(mode) || lyrics.length < 20 || lyrics.length > maxLyrics) {
    throw new Error("INVALID_MANUAL_LYRICS");
  }
  return { mode, lyrics };
}

export async function createManualLyricsProject(env: AppEnv, userId: string, input: ManualLyricsInput) {
  const { mode, lyrics } = validateManualLyrics(env, input);
  const safety = assessSafety({ brief: lyrics });
  if (safety.decision === "block") throw new Error("CONTENT_BLOCKED");
  const projectId = crypto.randomUUID();
  const versionId = crypto.randomUUID();
  const structure = parseLyricsStructure(lyrics);
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO lyrics_projects (id, user_id, mode, brief_json, safety_state, status)
       VALUES (?1, ?2, ?3, '{"origin":"manual"}', ?4, 'lyrics_ready')`,
    ).bind(projectId, userId, mode, safety.decision === "soft_filter" ? "soft_filtered" : "allowed"),
    env.DB.prepare(
      `INSERT INTO lyrics_versions
       (id, project_id, source, lyrics_text, structure_json, provider, model, prompt_version, input_chars, output_chars)
       VALUES (?1, ?2, 'user_edit', ?3, ?4, 'user', 'manual', 'manual-v1', ?5, ?5)`,
    ).bind(versionId, projectId, lyrics, JSON.stringify(structure), lyrics.length),
    env.DB.prepare(
      `INSERT INTO moderation_events (id, user_id, project_id, category, decision, rule_version, input_hash, details_json)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`,
    ).bind(crypto.randomUUID(), userId, projectId, safety.categories.join(",") || "none", safety.decision,
      SAFETY_RULE_VERSION, await sha256Hex(lyrics), JSON.stringify({ stage: "manual" })),
  ]);
  return { projectId, versionId, lyrics, structure, safety: safety.decision };
}

export async function saveLyricsVersion(
  env: AppEnv,
  userId: string,
  input: { projectId: string; parentVersionId: string; lyrics: string },
) {
  const lyrics = input.lyrics.trim();
  const maxLyrics = Math.min(positiveInt(env.MAX_LYRICS_CHARS, 3500), 3500);
  if (lyrics.length < 20 || lyrics.length > maxLyrics) throw new Error("INVALID_MANUAL_LYRICS");
  const parent = await env.DB.prepare(
    `SELECT v.lyrics_text FROM lyrics_versions v JOIN lyrics_projects p ON p.id = v.project_id
     WHERE p.id = ?1 AND v.id = ?2 AND p.user_id = ?3 AND p.deleted_at IS NULL`,
  ).bind(input.projectId, input.parentVersionId, userId).first<{ lyrics_text: string }>();
  if (!parent) throw new Error("PROJECT_NOT_FOUND");
  if (parent.lyrics_text === lyrics) {
    return { projectId: input.projectId, versionId: input.parentVersionId, lyrics, structure: parseLyricsStructure(lyrics), unchanged: true };
  }
  const safety = assessSafety({ brief: lyrics });
  if (safety.decision === "block") throw new Error("CONTENT_BLOCKED");
  const versionId = crypto.randomUUID();
  const structure = parseLyricsStructure(lyrics);
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO lyrics_versions
       (id, project_id, parent_version_id, source, lyrics_text, structure_json, provider, model, prompt_version, input_chars, output_chars)
       VALUES (?1, ?2, ?3, 'user_edit', ?4, ?5, 'user', 'manual-edit', 'user-edit-v1', ?6, ?6)`,
    ).bind(versionId, input.projectId, input.parentVersionId, lyrics, JSON.stringify(structure), lyrics.length),
    env.DB.prepare(
      `UPDATE lyrics_projects SET status = 'lyrics_ready', confirmed_version_id = NULL, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?1 AND user_id = ?2`,
    ).bind(input.projectId, userId),
    env.DB.prepare(
      `INSERT INTO moderation_events (id, user_id, project_id, category, decision, rule_version, input_hash, details_json)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`,
    ).bind(crypto.randomUUID(), userId, input.projectId, safety.categories.join(",") || "none", safety.decision,
      SAFETY_RULE_VERSION, await sha256Hex(lyrics), JSON.stringify({ stage: "user_edit", parentVersionId: input.parentVersionId })),
  ]);
  return { projectId: input.projectId, versionId, lyrics, structure, unchanged: false };
}

export async function createLyricsProject(env: AppEnv, request: Request, input: LyricsInput) {
  const mode = input.mode;
  const brief = input.brief?.trim() ?? "";
  const maxBrief = positiveInt(env.MAX_BRIEF_CHARS, 6000);
  if (!mode || !["rap", "diss", "roast"].includes(mode) || (input.format !== undefined && !validFormat(input.format, mode)) || brief.length < 20 || brief.length > maxBrief) {
    throw new Error("INVALID_LYRICS_INPUT");
  }
  const user = await currentUser(request, env);
  const guest = user ? null : await guestIdentity(env, request, true);
  if (!user && !guest) throw new Error("GUEST_IDENTITY_FAILED");
  const safety = assessSafety({ brief, style: input.tone });
  const inputHash = await sha256Hex(`${brief}\n${input.tone ?? ""}`);
  const inputModerationId = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO moderation_events (id, user_id, project_id, category, decision, rule_version, input_hash, details_json)
     VALUES (?1, ?2, NULL, ?3, ?4, ?5, ?6, ?7)`,
  ).bind(inputModerationId, user?.id ?? null, safety.categories.join(",") || "none", safety.decision, SAFETY_RULE_VERSION, inputHash,
    JSON.stringify({ stage: "input", categories: safety.categories })).run();
  if (safety.decision === "block") throw new Error("CONTENT_BLOCKED");

  // Rejected content must not consume the user's free draft or trigger a provider call.
  const subject = user ? `user:${user.id}` : `guest:${guest!.subjectHash}`;
  const limit = positiveInt(env.FREE_FULL_DRAFTS_PER_DAY, 1);
  if (await claimDailyQuota(env, subject, "lyrics_draft", limit) === null) throw new Error("DAILY_DRAFT_LIMIT");
  if (guest && await claimDailyQuota(env, `ip:${guest.ipHash}`, "lyrics_draft", limit) === null) throw new Error("DAILY_DRAFT_LIMIT");
  const projectId = crypto.randomUUID();
  const result = await generateLyrics(env, {
    mode,
    brief,
    tone: safety.sanitizedStyle,
    clean: input.clean !== false,
    format: input.format,
    structure: input.structure ?? "standard",
  });
  const maxLyrics = Math.min(positiveInt(env.MAX_LYRICS_CHARS, 3500), 3500);
  if (result.lyrics.length > maxLyrics) throw new Error("LYRICS_OUTPUT_TOO_LARGE");
  const outputSafety = assessSafety({ brief: result.lyrics });
  if (outputSafety.decision === "block") {
    await env.DB.prepare(
      `INSERT INTO moderation_events (id, user_id, category, decision, rule_version, input_hash, details_json)
       VALUES (?1, ?2, ?3, 'block', ?4, ?5, ?6)`,
    ).bind(crypto.randomUUID(), user?.id ?? null, outputSafety.categories.join(","), SAFETY_RULE_VERSION, await sha256Hex(result.lyrics),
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
      JSON.stringify({ brief, tone: input.tone ?? null, clean: input.clean !== false, format: input.format, structure: input.structure ?? "standard" }),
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
  const safety = assessSafety({ brief: input.instruction });
  await env.DB.prepare(
    `INSERT INTO moderation_events (id, user_id, project_id, category, decision, rule_version, input_hash, details_json)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`,
  ).bind(crypto.randomUUID(), user?.id ?? null, input.projectId, safety.categories.join(",") || "none", safety.decision,
    SAFETY_RULE_VERSION, await sha256Hex(input.instruction), JSON.stringify({ stage: "rewrite_instruction" })).run();
  if (safety.decision === "block") throw new Error("CONTENT_BLOCKED");
  const subject = user ? `user:${user.id}` : `guest:${guest!.subjectHash}`;
  const limit = positiveInt(env.FREE_REWRITES_PER_DAY, 5);
  if (await claimDailyQuota(env, subject, "section_rewrite", limit) === null) throw new Error("DAILY_REWRITE_LIMIT");
  const brief = `Rewrite only the ${input.section} section. Instruction: ${input.instruction}. Existing lyrics: ${row.lyrics_text}`;
  const result = await generateLyrics(env, { mode: row.mode, brief, tone: safety.sanitizedStyle, clean: true, structure: "short" });
  const maxLyrics = Math.min(positiveInt(env.MAX_LYRICS_CHARS, 3500), 3500);
  if (result.lyrics.length > maxLyrics) throw new Error("LYRICS_OUTPUT_TOO_LARGE");
  const outputSafety = assessSafety({ brief: result.lyrics });
  await env.DB.prepare(
    `INSERT INTO moderation_events (id, user_id, project_id, category, decision, rule_version, input_hash, details_json)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`,
  ).bind(crypto.randomUUID(), user?.id ?? null, input.projectId, outputSafety.categories.join(",") || "none", outputSafety.decision,
    SAFETY_RULE_VERSION, await sha256Hex(result.lyrics), JSON.stringify({ stage: "rewrite_output" })).run();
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
