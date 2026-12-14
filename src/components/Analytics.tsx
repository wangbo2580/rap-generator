"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { ANALYTICS_CONSENT_KEY } from "@/lib/analytics-config";

type Consent = "accepted" | "rejected" | null;

function readConsent(): Consent {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(ANALYTICS_CONSENT_KEY);
    return value === "accepted" || value === "rejected" ? value : null;
  } catch {
    return null;
  }
}

export function AnalyticsAndConsent() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (pathname.startsWith("/admin/feedback")) return;
    const saved = readConsent();
    setOpen(saved === null);
    const reopen = () => setOpen(true);
    window.addEventListener("rap-generator:cookie-settings", reopen);
    return () => window.removeEventListener("rap-generator:cookie-settings", reopen);
  }, [pathname]);

  const choose = (value: Exclude<Consent, null>) => {
    try {
      window.localStorage.setItem(ANALYTICS_CONSENT_KEY, value);
      window.dispatchEvent(new CustomEvent("shipsite:analytics-consent", { detail: value === "accepted" }));
    } catch {
      // Storage may be unavailable; never assume analytics permission.
    }
    setOpen(false);
    void fetch("/api/consent", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ analytics: value === "accepted" }),
      keepalive: true,
    }).catch(() => undefined);
  };

  if (pathname.startsWith("/admin/feedback")) return null;

  return open ? (
    <aside className="consent-banner" aria-label="Cookie choices">
      <div><strong>Your story stays private.</strong><p>Essential storage keeps the tool secure. Optional analytics only loads if you accept it.</p></div>
      <div className="consent-actions">
        <button type="button" className="button button-secondary" onClick={() => choose("rejected")}>Reject non-essential</button>
        <button type="button" className="button button-primary" onClick={() => choose("accepted")}>Accept analytics</button>
      </div>
    </aside>
  ) : null;
}
