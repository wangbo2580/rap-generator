import ownerSettings from "../../lib/site-config.json";

export const ANALYTICS_CONSENT_KEY = "rg_analytics_consent_v1";

// This repository already owns these settings. Keep the supplied IDs in that
// one checked-in object; no platform-managed file or release-time sync is needed.
export function resolveClarityId(envValue?: string): string {
  return envValue?.trim() || ownerSettings.analyticsTags.clarity;
}

export const analyticsTags = {
  ...ownerSettings.analyticsTags,
  clarity: resolveClarityId(process.env.NEXT_PUBLIC_CLARITY_ID),
} as const;

export const ANALYTICS_TAGS = analyticsTags;

export const ANALYTICS_CONFIG = {
  analyticsTags,
  ga4Id: analyticsTags.ga4,
  clarityId: analyticsTags.clarity,
  plausibleDomain: analyticsTags.plausible.domain,
  plausibleScriptSrc: analyticsTags.plausible.src,
} as const;

export function productionAnalyticsEnabled(): boolean {
  if (typeof window === "undefined") return false;
  const build = process.env.NEXT_PUBLIC_BUILD_ENV;
  const host = window.location.hostname;
  const domain = analyticsTags.plausible.domain;
  return (!build || build === "production") && (host === domain || host === `www.${domain}`);
}
