import { getEnv } from "@/server/env";
import { json } from "@/server/http";

export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const env = getEnv();
  return json({
    ok: true,
    stage: "frontend-provider-flow",
    provider: { lyrics: env.LYRICS_PROVIDER_MODE, audio: env.AUDIO_PROVIDER_MODE },
    authConfigured: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.GOOGLE_REDIRECT_URI),
    paymentCheckoutEnabled: env.PAYMENT_CHECKOUT_ENABLED === "true",
  });
}
