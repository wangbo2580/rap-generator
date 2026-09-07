import { getEnv } from "@/server/env";
import { errorJson, json } from "@/server/http";
import { runSafetyAudit } from "@/server/safety-audit";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const env = getEnv();
  const authorization = request.headers.get("authorization");
  if (!env.MAINTENANCE_SECRET || authorization !== `Bearer ${env.MAINTENANCE_SECRET}`) {
    return errorJson("UNAUTHORIZED", "Maintenance authorization failed.", 401);
  }
  const audit = runSafetyAudit();
  return json({ ok: audit.allPassed, ...audit }, audit.allPassed ? 200 : 503);
}
