import { CheckCircle, LockKey, PencilSimpleLine, ShieldCheck, SlidersHorizontal, Sparkle } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import type { ReactNode } from "react";

import { FAQSection } from "./FAQSection";
import { SampleShowcase } from "./SampleShowcase";
import { CheckoutButton } from "@/components/billing/CheckoutButton";
import { TrackedLink } from "@/components/ui/TrackedLink";
import { PAID_PLANS } from "@/lib/plans";

const steps: ReadonlyArray<readonly [string, string, ReactNode]> = [
  ["01", "Tell the moment", "Add the people, details, tone, and boundaries that should shape the lyrics."],
  ["02", "Edit every bar", <>Keep your strongest lines and change only the verse, hook, or punchline that misses. Try a new couplet with the <Link href="/rap-line-generator" className="text-button">rap line generator</Link>.</>],
  ["03", "Add audio later", "Approve the complete lyric first. Then review credits and available rights before a render."],
];

const useCases: ReadonlyArray<readonly [string, ReactNode]> = [
  ["Short-form creators", "Turn a clip idea into a hook and short verse that actually fits the moment."],
  ["Casual rappers", <>Start from a guided brief on the <Link href="/ai-rap-generator">AI rap generator</Link> instead of losing the verse to a blank page.</>],
  ["Friend-group tracks", <>Bring <Link href="/birthday-rap-generator">birthdays</Link>, <Link href="/tribute-rap-generator">tributes</Link>, gaming nights, and <Link href="/friend-group-rap-generator">group jokes</Link> into the bars.</>],
  ["Playful diss and roast", <>Choose the intensity on the <Link href="/diss-track-generator">diss track generator</Link>, name the boundaries, and keep real harm out of the joke.</>],
];

export function HomeSections() {
  return (
    <>
      <section className="how-section" id="how-it-works"><div className="section-heading"><p className="plain-eyebrow">One clear path</p><h2>Your story. Your bars. Your track.</h2><p>Nothing gets rendered before you have read and shaped the words. Call it a rap generator, a rap maker, or a rap writer — the flow is the same: your moment first, your edits second, audio only after you approve.</p></div><div className="steps">{steps.map(([number, title, text]) => <article key={number}><strong>{number}</strong><h3>{title}</h3><p>{text}</p></article>)}</div></section>
      <section className="use-cases"><div className="section-heading align-left"><p className="plain-eyebrow">Made for real moments</p><h2>Start with something only your people know.</h2><p>For a complete track, use the <Link href="/rap-song-generator">rap song generator</Link> or the <Link href="/ai-rap-song-generator">AI rap song generator</Link>. Write the lyrics free, then spend 100 Studio Credits on the MP3. To make a rap with no plan at all, hand the <Link href="/ai-rap-generator">ai rap generator</Link> one true detail and let it run as a random rap generator — the draft comes back editable, so nothing reaches the track until you keep it.</p></div><div className="use-case-grid">{useCases.map(([title, text], index) => <article key={title}><span>{index + 1}</span><h3>{title}</h3><p>{text}</p></article>)}</div></section>
      <section className="why-section"><div className="why-copy"><p className="plain-eyebrow">Why this flow works</p><h2>Good lines stay. Weak lines move.</h2><p>A generic prompt gives you a generic rap. Start with the relationship and the actual moment, then work one section at a time in the <Link href="/rap-lyrics-generator">rap lyrics generator</Link>.</p><ul><li><PencilSimpleLine size={23} />Edit one part without losing the rest</li><li><SlidersHorizontal size={23} />Control tone, intensity, and clean language</li><li><ShieldCheck size={23} />Set off-limits topics before the first bar</li><li><LockKey size={23} />Keep drafts private unless you choose to share</li></ul></div><div className="bars-card"><div className="bars-card-top"><span>Verse 01</span><span>Editable draft</span></div><p>We took the long route home, still laughing at the rain,</p><p>same old crew, new cities, but the timing stays the same.</p><div className="hook-block"><span>Hook</span><strong>Turn that little moment up for the whole crowd.</strong></div><div className="bar-actions"><span><PencilSimpleLine size={18} />Edit this section</span><span><CheckCircle size={18} weight="fill" />Keep these bars</span></div></div></section>
      <SampleShowcase />
      <section className="pricing-section" id="pricing"><div className="section-heading"><p className="plain-eyebrow">Lyrics first</p><h2>Write for free. Pay when the lyrics are ready.</h2><p>Listen to verified samples now. A complete MP3 render costs 100 Studio Credits.</p></div><div className="pricing-grid"><article><span className="plan-kicker">Free</span><h3>$0</h3><p>Find the bars before you spend a credit.</p><ul><li>1 complete lyric project per day</li><li>Structured verses and a hook</li><li>Copy and edit your lyrics</li><li>No payment card required</li></ul><TrackedLink href="#studio" className="button button-secondary full" location="pricing_free" eventName="pricing_cta_click">Write for free</TrackedLink></article><article className="featured"><span className="plan-kicker">Starter Pack</span><h3>{PAID_PLANS.starter.price} <small>{PAID_PLANS.starter.suffix}</small></h3><p>For one track, event, or group joke.</p><ul><li>600 Studio Credits</li><li>About 6 complete audio renders</li><li>Purchased credits valid 12 months</li><li>Failed provider jobs return credits</li></ul><CheckoutButton plan="starter" location="home_pricing_starter">Buy 600 credits</CheckoutButton></article><article><span className="plan-kicker">Pro Monthly</span><h3>{PAID_PLANS.pro_monthly.price} <small>{PAID_PLANS.pro_monthly.suffix}</small></h3><p>For creators who keep writing.</p><ul><li>1,200 credits each month</li><li>About 12 complete audio renders</li><li>Monthly credits do not roll over</li><li>Cancel before the next renewal</li></ul><CheckoutButton plan="pro_monthly" location="home_pricing_pro">Get Pro Monthly</CheckoutButton></article></div><p className="pricing-note">Secure checkout, taxes, receipts, refunds, and subscription management are handled by Creem. Pro renews monthly until canceled. Purchased credits expire after 12 months. See <a href="/refund">refund terms</a> and <a href="/license">usage rights</a>.</p></section>
      <FAQSection />
      <section className="final-cta"><ImageMark /><div><p className="plain-eyebrow light">Your story already has the details</p><h2>Keep what works. Change what doesn&apos;t.</h2><p>Make the song only when the words feel right.</p></div><TrackedLink href="#studio" className="button button-light" location="final_cta">Write My Rap — Free</TrackedLink></section>
    </>
  );
}

function ImageMark() { return <span className="final-mark" aria-hidden="true"><Sparkle size={26} weight="fill" /></span>; }
