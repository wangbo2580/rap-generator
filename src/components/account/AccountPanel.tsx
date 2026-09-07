"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type AccountData = {
  user: { email: string; name: string | null; credits: number } | null;
  subscription?: { status: string; currentPeriodEnd: string | null; cancelAtPeriodEnd: boolean } | null;
  hasBillingProfile?: boolean;
  checkoutEnabled?: boolean;
  recentGenerations?: Array<{ id: string; status: string; createdAt: string; completedAt: string | null }>;
};

function displayDate(value: string | null | undefined): string {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not available" : date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export function AccountPanel() {
  const [data, setData] = useState<AccountData | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const response = await fetch("/api/account", { cache: "no-store" });
    if (!response.ok) throw new Error("ACCOUNT_UNAVAILABLE");
    setData(await response.json() as AccountData);
  };

  useEffect(() => { void load().catch(() => setStatus("Account details could not be loaded. Please try again.")); }, []);

  const openPortal = async () => {
    setBusy(true); setStatus("");
    try {
      const response = await fetch("/api/billing/portal", { method: "POST" });
      const payload = await response.json() as { portalUrl?: string; error?: { message?: string } };
      if (!response.ok || !payload.portalUrl) throw new Error(payload.error?.message ?? "Billing portal could not be opened.");
      window.location.assign(payload.portalUrl);
    } catch (error) { setStatus(error instanceof Error ? error.message : "Billing portal could not be opened."); }
    finally { setBusy(false); }
  };

  const closeAccount = async () => {
    if (!window.confirm("Request account deletion? Your account enters a 30-day deletion window. Cancel an active subscription first.")) return;
    setBusy(true); setStatus("");
    try {
      const response = await fetch("/api/account", { method: "DELETE" });
      const payload = await response.json() as { error?: { message?: string } };
      if (!response.ok) throw new Error(payload.error?.message ?? "Account deletion could not be requested.");
      setStatus("Deletion requested. Your account is scheduled for deletion after the 30-day safety window.");
    } catch (error) { setStatus(error instanceof Error ? error.message : "Account deletion could not be requested."); }
    finally { setBusy(false); }
  };

  if (!data && !status) return <div className="account-loading" role="status">Loading your account…</div>;
  if (!data?.user) return <div className="account-empty"><h2>Sign in to manage your account.</h2><p>View credits, billing, downloads and privacy controls in one place.</p><Link className="button button-primary" href="/api/auth/login?returnTo=%2Faccount">Continue with Google</Link>{status ? <p className="account-status error">{status}</p> : null}</div>;

  const subscription = data.subscription;
  return <div className="account-grid">
    <section className="account-card account-summary"><p className="plain-eyebrow">Signed in</p><h2>{data.user.name || "Your account"}</h2><p>{data.user.email}</p><div className="credit-total"><strong>{data.user.credits.toLocaleString()}</strong><span>Studio Credits</span></div></section>
    <section className="account-card"><h2>Billing</h2>{subscription ? <><p className="account-state">{subscription.status.replaceAll("_", " ")}</p><p>{subscription.cancelAtPeriodEnd ? "Access ends" : "Current period ends"}: {displayDate(subscription.currentPeriodEnd)}</p></> : <p>No subscription is attached to this account.</p>}{data.hasBillingProfile && data.checkoutEnabled ? <button className="button button-secondary" type="button" onClick={openPortal} disabled={busy}>Manage billing</button> : null}<p className="account-help">Need billing, cancellation or refund help? Email <a href="mailto:support@rapgenerator.tools">support@rapgenerator.tools</a>. We aim to respond within 3 business days.</p></section>
    <section className="account-card"><h2>Your data</h2><p>Download the account and activity data associated with your sign-in.</p><a className="button button-secondary" href="/api/account/export" download>Export my data</a></section>
    <section className="account-card danger-card"><h2>Close account</h2><p>Active subscriptions must be canceled first. A deletion request has a 30-day safety window before stored account content is anonymized or deleted.</p><button className="button button-secondary" type="button" onClick={closeAccount} disabled={busy}>Request deletion</button></section>
    {status ? <p className="account-status" role="status">{status}</p> : null}
    <p className="account-legal"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/refund">Refunds</Link><Link href="/license">Usage rights</Link></p>
  </div>;
}
