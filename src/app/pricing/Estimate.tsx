"use client";

import Link from "next/link";
import { useState } from "react";
import { PAID_PLANS } from "@/lib/plans";
import { trackEvent } from "@/lib/analytics";


const { starter, pro_monthly: monthly } = PAID_PLANS;
export const creditsPerMp3 = 100;

export function estimateRenders(count: number) {
  const cost = count * creditsPerMp3;
  const packs = Math.ceil(cost / starter.credits);
  return { cost, packs, packTotal: (packs * starter.amountMinor / 100).toFixed(2),
    packBalance: packs * starter.credits - cost, monthlyBalance: monthly.credits - cost };
}

export function Estimate({ className }: { className?: string }) {
  const [count, setCount] = useState(1);
  const { cost, packs, packTotal, packBalance, monthlyBalance } = estimateRenders(count);
  return (
    <section className={className}>
      <div>
        <h2>How many MP3s will you make this month?</h2>
        <p>Count each finished version separately. Two songs with three different takes each means six renders.</p>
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
            <p>Starting with zero credits, before tax</p>
            <p>{packs} Starter {packs === 1 ? "Pack" : "Packs"} · ${packTotal} once · {packBalance} credits left. Each pack expires after 12 months.</p>
            <p>Pro · {monthly.price}/month · {monthlyBalance} credits left this month. Renews until canceled. Unused monthly credits expire.</p>
          </>}
        </div>
        <Link href="/examples">Hear four samples</Link> · <Link href="/rap-song-generator">Draft a song</Link>
      </div>
    </section>
  );
}
