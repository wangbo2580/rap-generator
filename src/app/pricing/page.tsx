import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";

export const metadata: Metadata = { title: "Pricing", description: "Write rap lyrics free. Review the planned Starter and Pro credit options before paid audio opens." };

const plans = [
  { kicker: "Free", price: "$0", suffix: "", copy: "Find the bars before spending a credit.", items: ["1 complete lyric project per day", "5 section rewrites per day", "Edit and copy lyrics", "No payment card required"], live: true },
  { kicker: "Starter Pack", price: "$4.99", suffix: " once", copy: "For one track, event or group joke.", items: ["600 purchased credits", "About 6 planned standard renders", "Credits valid for 12 months", "Failed provider jobs return credits"], live: false },
  { kicker: "Pro Monthly", price: "$8.99", suffix: " / month", copy: "For creators who keep writing.", items: ["1,200 credits each month", "About 12 planned standard renders", "Monthly credits do not roll over", "Cancel before the next renewal"], live: false },
];

export default function PricingPage() {
  return <PageShell><main className="info-page"><header className="info-hero"><p className="plain-eyebrow">Pricing</p><h1>Write first. Pay only when audio is ready.</h1><div className="info-intro"><p>Lyrics are free at launch, and real audio samples are available now. Paid generation stays closed until sign-in, checkout, and final rights configuration are complete.</p></div></header><section className="pricing-grid pricing-page-grid">{plans.map((plan, index) => <article className={index === 1 ? "featured" : ""} key={plan.kicker}><span className="plan-kicker">{plan.kicker}</span><h3>{plan.price}<small>{plan.suffix}</small></h3><p>{plan.copy}</p><ul>{plan.items.map((item) => <li key={item}>{item}</li>)}</ul>{plan.live ? <Link className="button button-primary full" href="/#studio">Write for free</Link> : <button type="button" className="button button-muted full" disabled>Opens after launch setup</button>}</article>)}</section><aside className="policy-notice"><strong>No annual plan at launch</strong><div>Credit cost and available usage rights will be shown before each paid render. Checkout is intentionally disabled until launch configuration is complete.</div></aside></main></PageShell>;
}
