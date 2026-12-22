"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { visitMode, canCountPage, canMeasure, clearMeasurementVisit, trackEvent, trackPageView } from "@/lib/analytics";
import { ANALYTICS_CONFIG, ANALYTICS_CONSENT_KEY, productionAnalyticsEnabled } from "@/lib/analytics-config";

type VendorWindow = Window & { dataLayer?: unknown[] };

function appendScript(src: string, attributes: Record<string, string> = {}): void {
  try {
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.referrerPolicy = "no-referrer";
    script.dataset.shipsiteAnalytics = "true";
    for (const [key, value] of Object.entries(attributes)) script.setAttribute(key, value);
    document.head.appendChild(script);
  } catch {
    // A blocked vendor must not disable the site's event record.
  }
}

let tagsLoaded = false;
let optionalLoaded = false;

function injectAnalyticsTags(): void {
  if (!productionAnalyticsEnabled() || !canCountPage()) return;
  const tags = ANALYTICS_CONFIG.analyticsTags;
  const vendor = window as VendorWindow;
  if (tags.ga4 || tags.gtm) vendor.dataLayer ??= [];
  if (tags.ga4 && !tagsLoaded) {
    tagsLoaded = true;
    vendor.gtag ??= function () { vendor.dataLayer?.push(arguments); };
    vendor.gtag("consent", "default", { ad_storage:"denied", ad_user_data:"denied", ad_personalization:"denied", analytics_storage:"granted" });
    // Suppress the implicit hit before config, including with consent defaults.
    const page: Record<string, string> = {page_location: window.location.origin + window.location.pathname, page_referrer:""};
    const params = new URLSearchParams(window.location.search);
    for (const field of ["source","medium","campaign"]) {
      const value = params.get("utm_" + field);
      if (value && /^[a-z0-9][a-z0-9_.-]{0,49}$/i.test(value)) page[field === "campaign" ? "campaign_name" : "campaign_" + field] = value;
    }
    vendor.gtag("set", {...page, send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false});
    vendor.gtag("js", new Date());
    vendor.gtag("config", tags.ga4, {
      ...page, send_page_view: false, cookie_expires: 2592000, cookie_update: false,
      allow_google_signals: false, allow_ad_personalization_signals: false,
    });
    appendScript(`https://www.googletagmanager.com/gtag/js?id=${tags.ga4}`);
  }
  if (!canMeasure() || optionalLoaded) return;
  optionalLoaded = true;
  if (tags.clarity && window.localStorage.getItem("rg_replay_v1") === "yes") {
    if (!vendor.clarity) {
      const clarity = function () { (clarity.q ??= []).push(arguments); } as NonNullable<Window["clarity"]> & { q?: unknown[] };
      vendor.clarity = clarity;
    }
    appendScript(`https://www.clarity.ms/tag/${tags.clarity}`);
  }
  if (tags.gtm) {
    vendor.dataLayer?.push({ "gtm.start": Date.now(), event: "gtm.js" });
    appendScript(`https://www.googletagmanager.com/gtm.js?id=${tags.gtm}`);
  }
  if (tags.cloudflare) {
    appendScript("https://static.cloudflareinsights.com/beacon.min.js", {
      "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
    });
  }
  if (tags.plausible?.src && tags.plausible.domain) {
    if (!vendor.plausible) {
      const plausible = function () { (plausible.q ??= []).push(arguments); } as NonNullable<Window["plausible"]> & { q?: unknown[] };
      vendor.plausible = plausible;
    }
    appendScript(tags.plausible.src, { "data-domain": tags.plausible.domain });
  }
}

// The shared layout mounts this once. Next's committed pathname is the sole
// navigation signal; importing the helper must never start another observer.
export function AnalyticsLoader() {
  const pathname = usePathname();

  useEffect(() => {
    const sync = () => {
      if (canCountPage()) {
        try { injectAnalyticsTags(); } catch { /* Vendor globals may be blocked. */ }
      }
      trackPageView();
    };
    const consentChanged = () => {
      if (!canMeasure()) clearMeasurementVisit();
      if (!canCountPage() && tagsLoaded) {
        Reflect.set(window, "ga-disable-" + ANALYTICS_CONFIG.ga4Id, true);
        window.location.reload();
        return;
      }
      sync();
    };
    const storageChanged = (event: StorageEvent) => {
      if (event.key === "rg_replay_v1" && optionalLoaded) window.location.reload();
      else if (event.key === ANALYTICS_CONSENT_KEY || event.key === null) consentChanged();
    };
    const restored = (event: PageTransitionEvent) => {
      if (event.persisted) trackPageView(true);
    };
    const exported = (event: MouseEvent) => {
      if (event.defaultPrevented || !(event.target instanceof Element)) return;
      const control = event.target.closest("a[download], [data-shipsite-export]");
      if (!control || control.matches(":disabled, [aria-disabled=true]")) return;
      const format = control.getAttribute("data-shipsite-export");
      trackEvent("export", format === "mp3" ? { format } : {});
    };
    if (pathname.startsWith("/admin/feedback")) return;
    let active = true;
    void visitMode().then(() => { if (active) sync(); });
    window.addEventListener("shipsite:analytics-consent", consentChanged);
    window.addEventListener("storage", storageChanged);
    window.addEventListener("pageshow", restored);
    document.addEventListener("click", exported);
    return () => {
      active = false;
      window.removeEventListener("shipsite:analytics-consent", consentChanged);
      window.removeEventListener("storage", storageChanged);
      window.removeEventListener("pageshow", restored);
      document.removeEventListener("click", exported);
    };
  }, [pathname]);

  return null;
}
