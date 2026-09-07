import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";

export const metadata: Metadata = { title: "Pricing", description: "Write rap lyrics free and compare Rap Generator's Starter and Pro credit options." };

const plans = [
  { kicker: "Free", price: "$0", suffix: "", copy: "Find the bars before spending a credit.", items: ["1 complete lyric project per day", "5 section rewrites per day", "Edit and copy lyrics", "No payment card required"], live: true },
  { kicker: "Starter Pack", price: "$4.99", suffix: " once", copy: "For one track, event or group joke.", items: ["600 purchased credits", "About 6 complete audio renders", "Credits valid for 12 months", "Failed provider jobs return credits"], live: false },
  { kicker: "Pro Monthly", price: "$8.99", suffix: " / month", copy: "For creators who keep writing.", items: ["1,200 credits each month", "About 12 complete audio renders", "Monthly credits do not roll over", "Cancel before the next renewal"], live: false },
];

export default function PricingPage() {
  return <PageShell><main className="info-page"><header className="info-hero"><p className="plain-eyebrow">Pricing</p><h1>Write first. Pay only when audio is ready.</h1><div className="info-intro"><p>Lyrics are free, and real production-path audio samples are available now. A complete MP3 render costs 100 Studio Credits.</p></div></header><section className="pricing-grid pricing-page-grid">{plans.map((plan, index) => <article className={index === 1 ? "featured" : ""} key={plan.kicker}><span className="plan-kicker">{plan.kicker}</span><h3>{plan.price}<small>{plan.suffix}</small></h3><p>{plan.copy}</p><ul>{plan.items.map((item) => <li key={item}>{item}</li>)}</ul><Link className={`button ${plan.live ? "button-primary" : "button-secondary"} full`} href="/#studio">{plan.live ? "Write for free" : "Start with free lyrics"}</Link></article>)}</section><aside className="policy-notice"><strong>Billing terms</strong><div>Pro renews monthly until canceled. Cancel before renewal and access continues through the paid period. Purchased pack credits expire after 12 months; monthly credits do not roll over. Taxes may be added at checkout. See the <Link href="/refund">Refund Policy</Link>, <Link href="/terms">Terms</Link>, and <Link href="/license">Usage Rights</Link>. Paid checkout is currently unavailable while payment review is completed; contact <a href="mailto:support@rapgenerator.tools">support@rapgenerator.tools</a> for help.</div></aside></main></PageShell>;
}
