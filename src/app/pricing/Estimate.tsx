"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PAID_PLANS } from "@/lib/plans";
import { trackEvent } from "@/lib/analytics";


const { starter, pro_monthly: monthly } = PAID_PLANS;
export const creditsPerMp3 = 100;

export function estimateRenders(count: number, balance = 0) {
  const cost = count * creditsPerMp3;
  const packs = Math.ceil(Math.max(0, cost - balance) / starter.credits);
  return { cost, packs, packTotal: (packs * starter.amountMinor / 100).toFixed(2),
    packBalance: balance + packs * starter.credits - cost, monthlyBalance: balance + monthly.credits - cost };
}

export function Estimate({ className }: { className?: string }) {
  const [count, setCount] = useState(1);
  const [credits, setCredits] = useState<number | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [fromStudio, setFromStudio] = useState(false);
  useEffect(() => {
    let current: AbortController | undefined;
    async function refresh() {
      current?.abort();
      const controller = current = new AbortController();
      setFromStudio(location.hash === "#studio-budget");
      try {
        const response = await fetch("/api/auth/me", { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw Error();
        const {user} = await response.json() as { user: { credits: number } | null };
        if (user !== null && (!Number.isSafeInteger(user?.credits) || user.credits < 0)) throw Error();
        if (!controller.signal.aborted) { setCredits(user?.credits ?? null); setUnavailable(false); }
      } catch {
        if (!controller.signal.aborted) { setCredits(null); setUnavailable(true); }
      }
    }
    void refresh();
    window.addEventListener("focus", refresh);
    return () => { current?.abort(); window.removeEventListener("focus", refresh); };
  }, []);
  const balance = credits ?? 0;
  const { cost, packs, packTotal, packBalance, monthlyBalance } = estimateRenders(count, balance);
  return (
    <section id="studio-budget" style={{scrollMarginTop:100}} className={className}>
      <div>
        <h2>How many MP3s will you make this month?</h2>
        <p>Count each finished version separately. Two songs with three different takes each means six renders.</p>
        {fromStudio && <p>Opened this from your draft? Close this tab to return to the original editor.</p>}
        <label>Completed renders
          <select value={count} onChange={event => {
            const next = Number(event.target.value);
            setCount(next);
            trackEvent("render_estimate", { variant: String(next) });
          }}>
            {Array.from({ length: 13 }, (_, n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      </div>
      <div>
        <div aria-live="polite" aria-atomic="true">
          <strong>{cost.toLocaleString("en-US")} Studio Credits</strong>
          {count === 0 ? <p>Lyrics only? Write and edit for free within the daily limits.</p> : <>
            <p>{credits === null ? (unavailable ? "Balance unavailable. Estimating from zero." : "Guest estimate from zero credits.") : "Available now: " + credits + " credits."} Before tax.</p>
            {cost <= balance ? <p>Your balance covers these renders. {balance - cost} credits left. No purchase needed.</p> : <>
            <p>Shortfall: {cost - balance} credits</p>
            <p>{packs} Starter {packs === 1 ? "Pack" : "Packs"} · ${packTotal} once · {packBalance} credits left. Each pack expires after 12 months.</p>
            <p>Pro · {monthly.price}/month · {monthlyBalance} credits left this month. Renews until canceled. Unused monthly credits expire. Assumes existing credits stay valid.</p></>}
          </>}
        </div>
        <Link href="/examples">Hear four samples</Link> · <Link href="/#studio">Draft a song</Link>
      </div>
    </section>
  );
}
