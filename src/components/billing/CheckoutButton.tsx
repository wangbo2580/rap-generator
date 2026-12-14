"use client";

import { SpinnerGap } from "@phosphor-icons/react";
import { useState } from "react";

import { trackEvent } from "@/lib/analytics";
import type { CheckoutPlan } from "@/lib/plans";

type CheckoutResponse = {
  checkoutUrl?: string;
  error?: { code?: string; message?: string };
};

export function CheckoutButton({
  plan,
  children,
  className = "button button-primary full",
  location,
}: {
  plan: CheckoutPlan;
  children: React.ReactNode;
  className?: string;
  location: string;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const checkout = async () => {
    if (busy) return;
    setBusy(true);
    setMessage("");
    trackEvent("cta_click", { plan_id: plan, offer_id: plan, moment: "page", location });
    trackEvent("plan_select", { plan, location });
    try {
      const response = await fetch("/api/checkout/creem", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const payload = await response.json().catch(() => null) as CheckoutResponse | null;
      if (response.status === 401) {
        const returnTo = `${window.location.pathname}${window.location.search}${window.location.hash}`;
        window.location.assign(`/api/auth/login?returnTo=${encodeURIComponent(returnTo)}`);
        return;
      }
      if (!response.ok || !payload?.checkoutUrl) {
        throw new Error(payload?.error?.message ?? "Checkout could not be started.");
      }
      window.location.assign(payload.checkoutUrl);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Checkout could not be started.");
      setBusy(false);
    }
  };

  return <div className="checkout-action">
    <button className={className} type="button" onClick={checkout} disabled={busy}
      data-shipsite-checkout="" data-product={plan} data-shipsite-cta=""
      data-shipsite-moment="page" data-shipsite-offer={plan}>
      {busy ? <><SpinnerGap className="spin" size={19} />Opening secure checkout…</> : children}
    </button>
    {message ? <p className="checkout-error" role="status">{message}</p> : null}
  </div>;
}
