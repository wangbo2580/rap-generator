"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { privacySignal, publicVisit, visitMode, clearMeasurementVisit } from "@/lib/analytics";
import { ANALYTICS_CONFIG, ANALYTICS_CONSENT_KEY } from "@/lib/analytics-config";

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
  const [replay, setReplay] = useState(false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    if (pathname.startsWith("/admin/feedback")) return;
    let active = true;
    setOpen(false);
    void visitMode().then(mode => {
      if (!active) return;
      setBlocked(privacySignal());
      if (publicVisit() && mode === "ask" && readConsent() === null) setOpen(true);
    });
    const reopen = () => {
      try { setReplay(localStorage.getItem("rg_replay_v1") === "yes"); } catch { setReplay(false); }
      setBlocked(privacySignal());
      setOpen(true);
    };
    window.addEventListener("rap-generator:cookie-settings", reopen);
    return () => { active = false; window.removeEventListener("rap-generator:cookie-settings", reopen); };
  }, [pathname]);

  const choose = (value: Exclude<Consent, null>) => {
    const wasAccepted = readConsent() === "accepted";
    try {
      window.localStorage.setItem(ANALYTICS_CONSENT_KEY, value);
      window.localStorage.setItem("rg_replay_v1", value === "accepted" && replay ? "yes" : "no");
      if (value === "rejected") {
        clearMeasurementVisit();
        const id = ANALYTICS_CONFIG.ga4Id;
        Reflect.set(window, "ga-disable-" + id, true);
        for (const name of ["_ga","_ga_" + id.slice(2),"_clck","_clsk"]) {
          for (const suffix of ["","; Domain=" + location.hostname]) document.cookie = name + "=; Path=/; Max-Age=0; Secure" + suffix;
        }
      }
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
    if (value === "rejected" || wasAccepted) window.location.reload();
    else window.dispatchEvent(new CustomEvent("shipsite:analytics-consent", { detail: true }));
  };

  if (pathname.startsWith("/admin/feedback")) return null;

  return open ? (
    <aside className="consent-banner" aria-label="Cookie choices">
      <div><strong>Cookie Settings</strong><p>{blocked ? "Your browser privacy signal keeps measurement off." : "Basic visit counts start automatically in some regions. Accept to include optional usage analytics, or reject to stop both."}</p>
        {!blocked && <label><input type="checkbox" checked={replay} onChange={event => setReplay(event.target.checked)} /> Also allow Microsoft Clarity session replay</label>}
      </div>
      <div className="consent-actions">
        <button type="button" className="button button-secondary" onClick={() => choose("rejected")}>Reject non-essential</button>
        {!blocked && <button type="button" className="button button-primary" onClick={() => choose("accepted")}>Accept analytics</button>}
      </div>
    </aside>
  ) : null;
}
