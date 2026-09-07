"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { ANALYTICS_CONFIG, ANALYTICS_CONSENT_KEY } from "@/lib/analytics-config";

type Consent = "accepted" | "rejected" | null;

function readConsent(): Consent {
  if (typeof window === "undefined") return null;
  const value = window.localStorage.getItem(ANALYTICS_CONSENT_KEY);
  return value === "accepted" || value === "rejected" ? value : null;
}

export function AnalyticsAndConsent() {
  const pathname = usePathname();
  const [consent, setConsent] = useState<Consent>(null);
  const [open, setOpen] = useState(false);
  const gaId = ANALYTICS_CONFIG.ga4Id;
  const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID;
  const plausibleDomain = ANALYTICS_CONFIG.plausibleDomain;
  const ahrefsId = process.env.NEXT_PUBLIC_AHREFS_ANALYTICS_ID;

  useEffect(() => {
    if (pathname.startsWith("/admin/feedback")) return;
    const saved = readConsent();
    setConsent(saved);
    setOpen(saved === null);
    const reopen = () => setOpen(true);
    window.addEventListener("rap-generator:cookie-settings", reopen);
    return () => window.removeEventListener("rap-generator:cookie-settings", reopen);
  }, [pathname]);

  const choose = (value: Exclude<Consent, null>) => {
    const previous = readConsent();
    window.localStorage.setItem(ANALYTICS_CONSENT_KEY, value);
    setConsent(value);
    setOpen(false);
    void fetch("/api/consent", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ analytics: value === "accepted" }),
      keepalive: true,
    }).catch(() => undefined);
    if (previous === "accepted" && value === "rejected") window.location.reload();
  };

  if (pathname.startsWith("/admin/feedback")) return null;

  return (
    <>
      {consent === "accepted" && plausibleDomain ? <Script id="plausible-analytics" defer data-domain={plausibleDomain} src={ANALYTICS_CONFIG.plausibleScriptSrc} strategy="afterInteractive" /> : null}
      {consent === "accepted" && gaId ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga4-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${gaId}',{anonymize_ip:true});`}</Script>
        </>
      ) : null}
      {consent === "accepted" && clarityId ? <Script id="clarity-init" strategy="afterInteractive">{`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,'clarity','script','${clarityId}');`}</Script> : null}
      {consent === "accepted" && ahrefsId ? <Script src="https://analytics.ahrefs.com/analytics.js" data-key={ahrefsId} strategy="afterInteractive" /> : null}
      {open ? (
        <aside className="consent-banner" aria-label="Cookie choices">
          <div><strong>Your story stays private.</strong><p>Essential storage keeps the tool secure. Optional analytics only loads if you accept it.</p></div>
          <div className="consent-actions">
            <button type="button" className="button button-secondary" onClick={() => choose("rejected")}>Reject non-essential</button>
            <button type="button" className="button button-primary" onClick={() => choose("accepted")}>Accept analytics</button>
          </div>
        </aside>
      ) : null}
    </>
  );
}
