import { getCloudflareContext } from "@opennextjs/cloudflare";

export type ProviderMode = "disabled" | "fixture" | "fal";

export interface AppEnv {
  DB: D1Database;
  AUDIO: R2Bucket;
  APP_ORIGIN: string;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
  GOOGLE_REDIRECT_URI: string;
  SESSION_SECRET: string;
  RATE_LIMIT_SECRET: string;
  FEEDBACK_ADMIN_EMAILS: string;
  FEEDBACK_SUBMISSIONS_PER_HOUR: string;
  CREEM_MODE: "test" | "prod";
  CREEM_API_KEY: string;
  CREEM_WEBHOOK_SECRET: string;
  CREEM_PRODUCT_STARTER: string;
  CREEM_PRODUCT_PRO_MONTHLY: string;
  PAYMENT_CHECKOUT_ENABLED: string;
  LYRICS_PROVIDER_MODE: ProviderMode;
  AUDIO_PROVIDER_MODE: ProviderMode;
  FAL_KEY: string;
  FAL_LYRICS_MODEL: string;
  FAL_AUDIO_MODEL: string;
  FAL_AUDIO_COST_MICROUSD: string;
  MAX_PROVIDER_AUDIO_BYTES: string;
  AUDIO_RESERVATION_TTL_MINUTES: string;
  PROVIDER_WEBHOOK_SECRET: string;
  MAINTENANCE_SECRET: string;
  FREE_FULL_DRAFTS_PER_DAY: string;
  FREE_REWRITES_PER_DAY: string;
  STARTER_CREDITS: string;
  PRO_MONTHLY_CREDITS: string;
  PURCHASE_CREDIT_TTL_DAYS: string;
  MAX_BRIEF_CHARS: string;
  MAX_LYRICS_CHARS: string;
  NODE_ENV?: string;
}

export function getEnv(): AppEnv {
  return getCloudflareContext().env as unknown as AppEnv;
}

export function positiveInt(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function isFixtureAllowed(env: AppEnv): boolean {
  return env.NODE_ENV !== "production";
}
