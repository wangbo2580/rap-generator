export const ANALYTICS_CONSENT_KEY = "rg_analytics_consent_v1";

export const ANALYTICS_CONFIG = {
  ga4Id: process.env.NEXT_PUBLIC_GA4_ID || "G-VWYBYWFJFN",
  plausibleDomain: process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN || "rapgenerator.tools",
  plausibleScriptSrc: "https://plausible.shipsolo.io/js/script.js",
} as const;
