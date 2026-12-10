import siteConfig from "../../lib/site-config.json";

export const ANALYTICS_CONSENT_KEY = "rg_analytics_consent_v1";

// The Clarity project id comes from the owner's analyticsTags config (Shipsite keeps it
// current, so an id change needs no code); an explicit NEXT_PUBLIC_CLARITY_ID env
// override wins only when one is set.
export function resolveClarityId(envValue?: string): string {
  const fromEnv = envValue?.trim();
  return fromEnv || siteConfig.analyticsTags.clarity;
}

export const ANALYTICS_CONFIG = {
  ga4Id: siteConfig.analyticsTags.ga4,
  clarityId: resolveClarityId(process.env.NEXT_PUBLIC_CLARITY_ID),
  plausibleDomain: siteConfig.analyticsTags.plausible?.domain ?? "",
  plausibleScriptSrc: siteConfig.analyticsTags.plausible?.src ?? "",
} as const;
