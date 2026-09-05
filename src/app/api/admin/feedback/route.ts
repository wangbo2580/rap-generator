import { getEnv } from "@/server/env";
import { feedbackAdminAccess, listFeedback, updateFeedbackStatus } from "@/server/feedback";
import { errorJson, json, readJson, safeMessage } from "@/server/http";

export const dynamic = "force-dynamic";

const privateHeaders = {
  "cache-control": "private, no-store, max-age=0",
  "x-robots-tag": "noindex, nofollow, noarchive",
  "x-frame-options": "DENY",
  "referrer-policy": "no-referrer",
};

async function authorize(request: Request) {
  return feedbackAdminAccess(getEnv(), request);
}

export async function GET(request: Request): Promise<Response> {
  const env = getEnv();
  const access = await authorize(request);
  if (!access.ok) return errorJson(access.code, access.message, access.status, privateHeaders);
  return json({ ...(await listFeedback(env)), dataMode: env.NODE_ENV === "production" ? "live" : "local" }, 200, privateHeaders);
}

export async function PATCH(request: Request): Promise<Response> {
  const env = getEnv();
  const access = await authorize(request);
  if (!access.ok) return errorJson(access.code, access.message, access.status, privateHeaders);
  const body = await readJson<{ id?: string; status?: unknown }>(request, 8_000).catch(() => null);
  if (!body?.id) return errorJson("INVALID_FEEDBACK_STATUS", "Feedback id and status are required.", 400, privateHeaders);
  try {
    if (!await updateFeedbackStatus(env, body.id, body.status)) {
      return errorJson("FEEDBACK_NOT_FOUND", "Feedback was not found.", 404, privateHeaders);
    }
    return json({ ok: true, id: body.id, status: body.status }, 200, privateHeaders);
  } catch (error) {
    const code = safeMessage(error);
    if (code === "INVALID_FEEDBACK_STATUS") return errorJson(code, "Choose a supported lifecycle status.", 400, privateHeaders);
    return errorJson("FEEDBACK_UPDATE_FAILED", "The feedback status could not be updated.", 500, privateHeaders);
  }
}
