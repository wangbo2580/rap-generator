import { getEnv } from "@/server/env";
import { errorJson, json } from "@/server/http";
import { runRetention } from "@/server/retention";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const env = getEnv();
  const authorization = request.headers.get("authorization");
  if (!env.MAINTENANCE_SECRET || authorization !== `Bearer ${env.MAINTENANCE_SECRET}`) {
    return errorJson("UNAUTHORIZED", "Maintenance authorization failed.", 401);
  }
  return json({ ok: true, ...(await runRetention(env)) });
}
