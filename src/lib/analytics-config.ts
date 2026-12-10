import siteConfig from "../../lib/site-config.json";

export const ANALYTICS_CONSENT_KEY = "rg_analytics_consent_v1";

// The ids live in lib/site-config.json, the one settings file this site keeps itself
// (nothing platform-managed keeps them current); an explicit NEXT_PUBLIC_CLARITY_ID env
// override still wins when one is set.
export function resolveClarityId(envValue?: string): string {
  const fromEnv = envValue?.trim();
  return fromEnv || siteConfig.analyticsTags.clarity;
}

// Every analytics id the components load, exactly as the owner's own settings file
// holds them; no id is hardcoded anywhere else.
export const ANALYTICS_TAGS = siteConfig.analyticsTags;

export const ANALYTICS_CONFIG = {
  ga4Id: siteConfig.analyticsTags.ga4,
  clarityId: resolveClarityId(process.env.NEXT_PUBLIC_CLARITY_ID),
  plausibleDomain: siteConfig.analyticsTags.plausible?.domain ?? "",
  plausibleScriptSrc: siteConfig.analyticsTags.plausible?.src ?? "",
} as const;
