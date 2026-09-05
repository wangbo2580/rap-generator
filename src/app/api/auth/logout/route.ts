import { clearSessionCookie } from "@/server/auth";
import { getEnv } from "@/server/env";
import { json } from "@/server/http";

export async function POST(): Promise<Response> {
  const response = json({ ok: true });
  response.headers.set("set-cookie", clearSessionCookie(getEnv()));
  return response;
}
