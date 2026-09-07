"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function BillingSuccess({ requestId }: { requestId: string | null }) {
  const [state, setState] = useState<"checking" | "complete" | "pending" | "error">(requestId ? "checking" : "error");
  const [message, setMessage] = useState(requestId ? "Confirming the purchase with Creem…" : "This return link is missing its purchase reference.");

  useEffect(() => {
    if (!requestId) return;
    void fetch("/api/billing/reconcile", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ requestId }) })
      .then(async (response) => {
        const payload = await response.json() as { status?: string; plan?: string; error?: { message?: string } };
        if (!response.ok) throw new Error(payload.error?.message ?? "The purchase could not be confirmed yet.");
        if (payload.status === "completed") {
          setState("complete");
          setMessage(payload.plan === "pro_monthly" ? "Payment confirmed. Subscription credits may take a moment to appear while the signed payment event is processed." : "Payment confirmed. Your Studio Credits are ready.");
        } else {
          setState("pending");
          setMessage("Creem has not marked this checkout complete yet. Refresh shortly or contact support if it remains pending.");
        }
      })
      .catch((error) => { setState("error"); setMessage(error instanceof Error ? error.message : "The purchase could not be confirmed yet."); });
  }, [requestId]);

  return <section className={`billing-result ${state}`} aria-live="polite"><p className="plain-eyebrow">Payment return</p><h1>{state === "complete" ? "Purchase confirmed." : state === "checking" ? "Checking your purchase." : "Purchase needs attention."}</h1><p>{message}</p><div><Link className="button button-primary" href="/account">Open account</Link><Link className="button button-secondary" href="/#studio">Return to studio</Link></div><small>Need help? Email <a href="mailto:support@rapgenerator.tools">support@rapgenerator.tools</a> with the purchase email and time. Never send full card details.</small></section>;
}
