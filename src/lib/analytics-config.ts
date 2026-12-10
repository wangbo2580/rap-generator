import siteConfig from "../../lib/site-config.json";

export const ANALYTICS_CONSENT_KEY = "rg_analytics_consent_v1";

export const ANALYTICS_CONFIG = {
  ga4Id: siteConfig.analyticsTags.ga4,
  clarityId: siteConfig.analyticsTags.clarity,
  plausibleDomain: siteConfig.analyticsTags.plausible?.domain ?? "",
  plausibleScriptSrc: siteConfig.analyticsTags.plausible?.src ?? "",
} as const;
