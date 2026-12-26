import { FieldGuide } from "@/components/sections/FieldGuide";
import { chapters } from "./notes";
import styles from "./estimate.module.css";
import { Estimate } from "./Estimate";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutButton } from "@/components/billing/CheckoutButton";
import { PageShell } from "@/components/layout/PageShell";
import { PAID_PLANS, type CheckoutPlan } from "@/lib/plans";

export const metadata: Metadata = { title: "Rap Generator Pricing & MP3 Credit Calculator", description: "Estimate Studio Credits for up to 12 MP3 renders. Compare one-time Starter Packs and Pro Monthly, including leftover credits and expiration.", alternates: { canonical: "/pricing" } };

const plans: Array<{ kicker: string; price: string; suffix: string; copy: string; items: string[]; plan?: CheckoutPlan }> = [
  { kicker: "Free", price: "$0", suffix: "", copy: "Find the bars before spending a credit.", items: ["1 complete lyric project per day", "5 verse rewrites per day", "Edit and copy lyrics", "No payment card required"] },
  { kicker: PAID_PLANS.starter.name, price: PAID_PLANS.starter.price, suffix: PAID_PLANS.starter.suffix, copy: "For one track, event or group joke.", items: ["600 purchased credits", "About 6 complete audio renders", "Credits valid for 12 months", "Failed provider jobs return credits"], plan: "starter" },
  { kicker: PAID_PLANS.pro_monthly.name, price: PAID_PLANS.pro_monthly.price, suffix: PAID_PLANS.pro_monthly.suffix, copy: "For creators who keep writing.", items: ["1,200 credits each month", "About 12 complete audio renders", "Monthly credits do not roll over", "Cancel before the next renewal"], plan: "pro_monthly" },
];

export default function PricingPage() {
  return <PageShell><main className="info-page pricing-page"><header className="info-hero"><p className="plain-eyebrow">Pricing</p><h1>Write lyrics free. Plan your MP3 budget.</h1><div className="info-intro"><p>We reserve 100 Studio Credits for each MP3 with vocals, beat and mix. If the provider fails, a safety check blocks the request or delivery fails, those credits are returned.</p></div></header>
    <Estimate className={styles.estimate} />
    <section className="pricing-grid pricing-page-grid">{plans.map((plan, index) => <article className={index === 1 ? "featured" : ""} key={plan.kicker}><span className="plan-kicker">{plan.kicker}</span><h3>{plan.price}<small>{plan.suffix}</small></h3><p>{plan.copy}</p><ul>{plan.items.map((item) => <li key={item}>{item}</li>)}</ul>{plan.plan ? <CheckoutButton plan={plan.plan} location={`pricing_page_${plan.plan}`}>{plan.plan === "starter" ? "Buy 600 credits" : "Get Pro Monthly"}</CheckoutButton> : <Link className="button button-secondary full" href="/#studio">Write for free</Link>}</article>)}</section><aside className="policy-notice"><strong>Billing terms</strong><div>Secure checkout, applicable taxes, receipts, refunds, and subscription management are handled by Creem. Pro renews monthly until canceled. Cancel before renewal and access continues through the paid period. Purchased pack credits expire after 12 months; monthly credits do not roll over. See the <Link href="/refund">Refund Policy</Link>, <Link href="/terms">Terms</Link>, and <Link href="/license">Usage Rights</Link>. Contact <a href="mailto:support@rapgenerator.tools">support@rapgenerator.tools</a> for help.</div></aside><FieldGuide title="What will your song actually cost?" chapters={chapters} back="#studio-budget" action="Recalculate my budget" />
</main></PageShell>;
}
