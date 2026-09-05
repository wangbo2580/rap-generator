import { currentUser, type UserRow } from "./auth";
import type { AppEnv } from "./env";
import { positiveInt } from "./env";
import { clientIp, hmacSha256Hex } from "./http";
import { guestIdentity } from "./identity";

export const FEEDBACK_CATEGORIES = ["bug", "result_quality", "improvement", "feature_request", "service_request", "praise_other"] as const;
export const FEEDBACK_STATUSES = ["new", "reviewed", "planned", "shipped", "declined", "resolved", "closed"] as const;
const FREQUENCIES = ["once", "monthly", "weekly", "daily"] as const;
const VALUE_SIGNALS = ["nice_to_have", "regular_need", "would_pay"] as const;
const SOURCES = ["site", "lyrics_result", "audio_result"] as const;

export type FeedbackCategory = typeof FEEDBACK_CATEGORIES[number];
export type FeedbackStatus = typeof FEEDBACK_STATUSES[number];
type Frequency = typeof FREQUENCIES[number];
type ValueSignal = typeof VALUE_SIGNALS[number];
type FeedbackSource = typeof SOURCES[number];

export type FeedbackInput = {
  category?: unknown;
  message?: unknown;
  reason?: unknown;
  usageFrequency?: unknown;
  valueSignal?: unknown;
  followUpConsent?: unknown;
  replyEmail?: unknown;
  source?: unknown;
  pagePath?: unknown;
  locale?: unknown;
  viewport?: unknown;
  taskId?: unknown;
  resultId?: unknown;
};

export type ValidFeedbackInput = {
  category: FeedbackCategory;
  message: string;
  reason: string | null;
  usageFrequency: Frequency | null;
  valueSignal: ValueSignal | null;
  followUpConsent: boolean;
  replyEmail: string | null;
  source: FeedbackSource;
  pagePath: string;
  locale: string | null;
  viewport: string | null;
  taskId: string | null;
  resultId: string | null;
};

export type FeedbackRow = {
  id: string;
  category: FeedbackCategory;
  message: string;
  reason: string | null;
  usage_frequency: Frequency | null;
  value_signal: ValueSignal | null;
  follow_up_consent: 0 | 1;
  reply_email: string | null;
  follow_up_state: "none" | "pending" | "contacted";
  source: FeedbackSource;
  page_path: string;
  plan: string;
  locale: string | null;
  viewport: string | null;
  task_id: string | null;
  result_id: string | null;
  status: FeedbackStatus;
  created_at: string;
  updated_at: string;
};

function isMember<T extends string>(values: readonly T[], value: unknown): value is T {
  return typeof value === "string" && values.includes(value as T);
}

function optionalText(value: unknown, max: number): string | null {
  if (value == null || value === "") return null;
  if (typeof value !== "string") throw new Error("INVALID_FEEDBACK");
  const normalized = value.trim();
  if (!normalized || normalized.length > max) throw new Error("INVALID_FEEDBACK");
  return normalized;
}

export function validateFeedbackInput(input: FeedbackInput): ValidFeedbackInput {
  if (!isMember(FEEDBACK_CATEGORIES, input.category)) throw new Error("INVALID_FEEDBACK_CATEGORY");
  if (typeof input.message !== "string") throw new Error("INVALID_FEEDBACK");
  const message = input.message.trim();
  if (message.length < 10 || message.length > 4000) throw new Error("INVALID_FEEDBACK");
  const reason = optionalText(input.reason, 120);
  const discoveryCategory = ["improvement", "feature_request", "service_request"].includes(input.category);
  const usageFrequency = input.usageFrequency == null || input.usageFrequency === ""
    ? null : isMember(FREQUENCIES, input.usageFrequency) ? input.usageFrequency : (() => { throw new Error("INVALID_FEEDBACK"); })();
  const valueSignal = input.valueSignal == null || input.valueSignal === ""
    ? null : isMember(VALUE_SIGNALS, input.valueSignal) ? input.valueSignal : (() => { throw new Error("INVALID_FEEDBACK"); })();
  if (!discoveryCategory && (usageFrequency || valueSignal)) throw new Error("INVALID_FEEDBACK");
  if (typeof input.followUpConsent !== "boolean") throw new Error("INVALID_FEEDBACK_CONSENT");
  const replyEmail = optionalText(input.replyEmail, 254)?.toLowerCase() ?? null;
  if (replyEmail && !input.followUpConsent) throw new Error("INVALID_FEEDBACK_CONSENT");
  if (replyEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(replyEmail)) throw new Error("INVALID_FEEDBACK_EMAIL");
  const source = input.source == null ? "site" : isMember(SOURCES, input.source) ? input.source : (() => { throw new Error("INVALID_FEEDBACK"); })();
  const pagePath = typeof input.pagePath === "string" && input.pagePath.startsWith("/") && !input.pagePath.startsWith("//")
    ? input.pagePath.slice(0, 300) : "/";
  const locale = optionalText(input.locale, 40);
  const viewport = optionalText(input.viewport, 30);
  if (viewport && !/^\d{2,5}x\d{2,5}$/.test(viewport)) throw new Error("INVALID_FEEDBACK");
  return {
    category: input.category,
    message,
    reason,
    usageFrequency,
    valueSignal,
    followUpConsent: input.followUpConsent,
    replyEmail,
    source,
    pagePath,
    locale,
    viewport,
    taskId: optionalText(input.taskId, 100),
    resultId: optionalText(input.resultId, 100),
  };
}

async function claimHourlyFeedbackQuota(env: AppEnv, subjectKey: string, limit: number): Promise<boolean> {
  const row = await env.DB.prepare(
    `INSERT INTO feedback_rate_limits (subject_key, window_start, count)
     VALUES (?1, strftime('%Y-%m-%dT%H:00:00Z', 'now'), 1)
     ON CONFLICT(subject_key, window_start) DO UPDATE SET count = count + 1, updated_at = CURRENT_TIMESTAMP
     WHERE count < ?2 RETURNING count`,
  ).bind(subjectKey, limit).first<{ count: number }>();
  return Boolean(row);
}

async function feedbackPlan(env: AppEnv, userId: string | null): Promise<string> {
  if (!userId) return "guest";
  const subscription = await env.DB.prepare(
    `SELECT 1 AS found FROM subscriptions WHERE user_id = ?1 AND status IN ('active', 'trialing', 'scheduled_cancel', 'past_due') LIMIT 1`,
  ).bind(userId).first<{ found: number }>();
  if (subscription) return "pro_monthly";
  const starter = await env.DB.prepare(
    `SELECT 1 AS found FROM orders WHERE user_id = ?1 AND plan = 'starter' AND status = 'completed' LIMIT 1`,
  ).bind(userId).first<{ found: number }>();
  return starter ? "starter" : "free";
}

export async function submitFeedback(env: AppEnv, request: Request, raw: FeedbackInput) {
  const input = validateFeedbackInput(raw);
  if (!env.RATE_LIMIT_SECRET) throw new Error("FEEDBACK_RATE_LIMIT_UNAVAILABLE");
  const user = await currentUser(request, env);
  const guest = user ? null : await guestIdentity(env, request, true);
  if (!user && !guest) throw new Error("FEEDBACK_IDENTITY_FAILED");
  const limit = Math.min(positiveInt(env.FEEDBACK_SUBMISSIONS_PER_HOUR, 5), 20);
  const subjectKey = user ? `user:${user.id}` : `guest:${guest!.subjectHash}`;
  const ipKey = `ip:${await hmacSha256Hex(env.RATE_LIMIT_SECRET, clientIp(request))}`;
  if (!await claimHourlyFeedbackQuota(env, subjectKey, limit) || !await claimHourlyFeedbackQuota(env, ipKey, limit)) {
    throw new Error("FEEDBACK_RATE_LIMIT");
  }
  const id = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO feedback_submissions
     (id, user_id, category, message, reason, usage_frequency, value_signal, follow_up_consent, reply_email,
      follow_up_state, source, page_path, plan, locale, viewport, task_id, result_id)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17)`,
  ).bind(
    id, user?.id ?? null, input.category, input.message, input.reason, input.usageFrequency, input.valueSignal,
    input.followUpConsent ? 1 : 0, input.replyEmail, input.followUpConsent ? "pending" : "none", input.source,
    input.pagePath, await feedbackPlan(env, user?.id ?? null), input.locale, input.viewport, input.taskId, input.resultId,
  ).run();
  return { id, status: "new" as const, setCookie: guest?.setCookie ?? null };
}

export type FeedbackAdminAccess =
  | { ok: true; user: UserRow }
  | { ok: false; status: 401 | 403 | 503; code: string; message: string };

export async function feedbackAdminAccess(env: AppEnv, request: Request): Promise<FeedbackAdminAccess> {
  const allowlist = (env.FEEDBACK_ADMIN_EMAILS ?? "").split(",").map((value) => value.trim().toLowerCase()).filter(Boolean);
  if (allowlist.length === 0) return { ok: false, status: 503, code: "FEEDBACK_ADMIN_NOT_CONFIGURED", message: "The feedback inbox allowlist is not configured." };
  const user = await currentUser(request, env);
  if (!user) return { ok: false, status: 401, code: "AUTH_REQUIRED", message: "Sign in to the owner account." };
  if (!allowlist.includes(user.email.trim().toLowerCase())) {
    return { ok: false, status: 403, code: "FEEDBACK_ADMIN_FORBIDDEN", message: "This account is not allowed to open the feedback inbox." };
  }
  return { ok: true, user };
}

export async function listFeedback(env: AppEnv): Promise<{ items: FeedbackRow[]; counts: Record<string, number> }> {
  const [items, counts] = await Promise.all([
    env.DB.prepare(
      `SELECT f.id, f.category, f.message, f.reason, f.usage_frequency, f.value_signal, f.follow_up_consent,
       CASE WHEN f.follow_up_consent = 1 THEN COALESCE(f.reply_email, u.email) ELSE NULL END AS reply_email,
       f.follow_up_state, f.source, f.page_path, f.plan, f.locale, f.viewport, f.task_id, f.result_id,
       f.status, f.created_at, f.updated_at
       FROM feedback_submissions f LEFT JOIN users u ON u.id = f.user_id
       ORDER BY f.created_at DESC LIMIT 200`,
    ).all<FeedbackRow>(),
    env.DB.prepare(
      `SELECT COUNT(*) AS total,
       SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS new_count,
       SUM(CASE WHEN category IN ('improvement', 'feature_request') THEN 1 ELSE 0 END) AS idea_count,
       SUM(CASE WHEN category = 'service_request' THEN 1 ELSE 0 END) AS service_count,
       SUM(CASE WHEN follow_up_consent = 1 THEN 1 ELSE 0 END) AS follow_up_count
       FROM feedback_submissions`,
    ).first<{ total: number; new_count: number; idea_count: number; service_count: number; follow_up_count: number }>(),
  ]);
  return {
    items: items.results,
    counts: {
      total: counts?.total ?? 0,
      new: counts?.new_count ?? 0,
      ideas: counts?.idea_count ?? 0,
      services: counts?.service_count ?? 0,
      followUp: counts?.follow_up_count ?? 0,
    },
  };
}

export async function updateFeedbackStatus(env: AppEnv, id: string, status: unknown): Promise<boolean> {
  if (!id || id.length > 100 || !isMember(FEEDBACK_STATUSES, status)) throw new Error("INVALID_FEEDBACK_STATUS");
  const result = await env.DB.prepare(
    `UPDATE feedback_submissions SET status = ?2, updated_at = CURRENT_TIMESTAMP WHERE id = ?1`,
  ).bind(id, status).run();
  return result.meta.changes === 1;
}
