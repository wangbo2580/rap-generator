import { currentUser } from "@/server/auth";
import { creditBalance } from "@/server/credits";
import { getEnv } from "@/server/env";
import { json } from "@/server/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const env = getEnv();
  const user = await currentUser(request, env);
  return json({
    user: user ? {
      id: user.id,
      email: user.email,
      name: user.name,
      credits: await creditBalance(env, user.id),
    } : null,
  });
}
