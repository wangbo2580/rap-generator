import { getEnv } from "@/server/env";
import { json } from "@/server/http";

export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const env = getEnv();
  return json({
    ok: true,
    stage: "ship-backend",
    provider: { lyrics: env.LYRICS_PROVIDER_MODE, audio: env.AUDIO_PROVIDER_MODE },
    paymentCheckoutEnabled: env.PAYMENT_CHECKOUT_ENABLED === "true",
  });
}
