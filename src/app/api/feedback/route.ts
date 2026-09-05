import { getEnv } from "@/server/env";
import { submitFeedback, type FeedbackInput } from "@/server/feedback";
import { errorJson, json, readJson, safeMessage } from "@/server/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const env = getEnv();
  try {
    const body = await readJson<FeedbackInput>(request, 16_000);
    if (!body) return errorJson("INVALID_JSON", "Send valid feedback.", 400);
    const result = await submitFeedback(env, request, body);
    const response = json({ id: result.id, status: result.status }, 201);
    if (result.setCookie) response.headers.append("set-cookie", result.setCookie);
    return response;
  } catch (error) {
    const code = safeMessage(error);
    if (code === "PAYLOAD_TOO_LARGE") return errorJson(code, "Feedback is too large.", 413);
    if (code === "FEEDBACK_RATE_LIMIT") return errorJson(code, "Please wait before sending more feedback.", 429);
    if (code === "FEEDBACK_RATE_LIMIT_UNAVAILABLE" || code === "FEEDBACK_IDENTITY_FAILED") {
      return errorJson("FEEDBACK_UNAVAILABLE", "Feedback is temporarily unavailable.", 503);
    }
    if (code.startsWith("INVALID_FEEDBACK")) return errorJson(code, "Check the feedback fields and follow-up consent.", 400);
    console.error("feedback submission failed", { code });
    return errorJson("FEEDBACK_SAVE_FAILED", "Feedback could not be saved.", 500);
  }
}
