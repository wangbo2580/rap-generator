"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { canMeasure, clearMeasurementVisit, trackEvent, trackPageView } from "@/lib/analytics";
import { ANALYTICS_CONFIG, ANALYTICS_CONSENT_KEY, productionAnalyticsEnabled } from "@/lib/analytics-config";

type VendorWindow = Window & { dataLayer?: unknown[] };

function appendScript(src: string, attributes: Record<string, string> = {}): void {
  try {
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.dataset.shipsiteAnalytics = "true";
    for (const [key, value] of Object.entries(attributes)) script.setAttribute(key, value);
    document.head.appendChild(script);
  } catch {
    // A blocked vendor must not disable the site's event record.
  }
}

let tagsLoaded = false;

function injectAnalyticsTags(): void {
  if (tagsLoaded || !productionAnalyticsEnabled() || !canMeasure()) return;
  tagsLoaded = true;
  const tags = ANALYTICS_CONFIG.analyticsTags;
  const vendor = window as VendorWindow;
  if (tags.ga4 || tags.gtm) vendor.dataLayer ??= [];
  if (tags.ga4) {
    vendor.gtag ??= function () { vendor.dataLayer?.push(arguments); };
    vendor.gtag("js", new Date());
    vendor.gtag("config", tags.ga4, {
      send_page_view: false,
      page_location: window.location.origin + window.location.pathname,
    });
    appendScript(`https://www.googletagmanager.com/gtag/js?id=${tags.ga4}`);
  }
  if (tags.clarity) {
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
      if (canMeasure()) {
        try { injectAnalyticsTags(); } catch { /* Vendor globals may be blocked. */ }
      }
      trackPageView();
    };
    const consentChanged = () => {
      if (!canMeasure()) clearMeasurementVisit();
      sync();
    };
    const storageChanged = (event: StorageEvent) => {
      if (event.key === ANALYTICS_CONSENT_KEY || event.key === null) consentChanged();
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
    sync();
    if (pathname.startsWith("/admin/feedback")) return;
    window.addEventListener("shipsite:analytics-consent", consentChanged);
    window.addEventListener("storage", storageChanged);
    window.addEventListener("pageshow", restored);
    document.addEventListener("click", exported);
    return () => {
      window.removeEventListener("shipsite:analytics-consent", consentChanged);
      window.removeEventListener("storage", storageChanged);
      window.removeEventListener("pageshow", restored);
      document.removeEventListener("click", exported);
    };
  }, [pathname]);

  return null;
}
