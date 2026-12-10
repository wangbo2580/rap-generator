"use client";

import { useEffect } from "react";

import siteConfig from "../../lib/site-config.json";

type GtagFn = (...args: unknown[]) => void;
type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[] };

type VendorWindow = Window & {
  dataLayer?: unknown[];
  gtag?: GtagFn;
  clarity?: ClarityFn;
};

function appendScript(src: string, attributes?: Record<string, string>): void {
  const script = document.createElement("script");
  script.src = src;
  script.async = true;
  script.dataset.shipsiteAnalytics = "true";
  if (attributes) {
    for (const [key, value] of Object.entries(attributes)) {
      script.setAttribute(key, value);
    }
  }
  document.head.appendChild(script);
}

export function AnalyticsLoader() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    if (window.location.pathname.startsWith("/admin/feedback")) return;
    if (document.head.querySelector('script[data-shipsite-analytics="true"]')) return;

    const tags = siteConfig.analyticsTags;
    const vendorWindow = window as VendorWindow;

    if (tags.ga4) {
      vendorWindow.dataLayer = vendorWindow.dataLayer || [];
      const gtag: GtagFn = function () {
        (vendorWindow.dataLayer as unknown[]).push(arguments);
      };
      vendorWindow.gtag = gtag;
      gtag("js", new Date());
      gtag("config", tags.ga4);
      appendScript(`https://www.googletagmanager.com/gtag/js?id=${tags.ga4}`);
    }

    if (tags.clarity) {
      if (!vendorWindow.clarity) {
        const clarity = function () {
          (clarity.q = clarity.q || []).push(arguments);
        } as ClarityFn;
        vendorWindow.clarity = clarity;
      }
      appendScript(`https://www.clarity.ms/tag/${tags.clarity}`);
    }

    if (tags.gtm) {
      vendorWindow.dataLayer = vendorWindow.dataLayer || [];
      (vendorWindow.dataLayer as unknown[]).push({ "gtm.start": Date.now(), event: "gtm.js" });
      appendScript(`https://www.googletagmanager.com/gtm.js?id=${tags.gtm}`);
    }

    if (tags.cloudflare) {
      appendScript("https://static.cloudflareinsights.com/beacon.min.js", {
        "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
      });
    }

    if (tags.plausible?.src && tags.plausible.domain) {
      appendScript(tags.plausible.src, { "data-domain": tags.plausible.domain });
    }
  }, []);

  return null;
}
