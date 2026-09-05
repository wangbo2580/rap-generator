import { CheckCircle, LockKey, PencilSimpleLine, ShieldCheck, SlidersHorizontal, Sparkle, Waveform } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";

import { FAQSection } from "./FAQSection";
import { TrackedLink } from "@/components/ui/TrackedLink";

const steps = [
  ["01", "Tell the moment", "Add the people, details, tone, and boundaries that should shape the lyrics."],
  ["02", "Edit every bar", "Keep your strongest lines and rewrite only the verse, hook, or punchline that misses."],
  ["03", "Add audio later", "Approve the complete lyric first. Then review credits and available rights before a render."],
];

const useCases = [
  ["Short-form creators", "Turn a clip idea into a hook and short verse that actually fits the moment."],
  ["Casual rappers", "Start from a guided brief instead of losing the verse to a blank page."],
  ["Friend-group tracks", "Bring birthdays, gaming nights, trips, and inside jokes into the bars."],
  ["Playful diss and roast", "Choose the intensity, name the boundaries, and keep real harm out of the joke."],
];

export function HomeSections() {
  return (
    <>
      <section className="how-section" id="how-it-works"><div className="section-heading"><p className="plain-eyebrow">One clear path</p><h2>Your story. Your bars. Your track.</h2><p>Nothing gets rendered before you have read and shaped the words.</p></div><div className="steps">{steps.map(([number, title, text]) => <article key={number}><strong>{number}</strong><h3>{title}</h3><p>{text}</p></article>)}</div></section>
      <section className="use-cases"><div className="section-heading align-left"><p className="plain-eyebrow">Made for real moments</p><h2>Start with something only your people know.</h2></div><div className="use-case-grid">{useCases.map(([title, text], index) => <article key={title}><span>{index + 1}</span><h3>{title}</h3><p>{text}</p></article>)}</div></section>
      <section className="why-section"><div className="why-copy"><p className="plain-eyebrow">Why this flow works</p><h2>Good lines stay. Weak lines move.</h2><p>A generic prompt gives you a generic rap. Start with the relationship and the actual moment, then work one section at a time.</p><ul><li><PencilSimpleLine size={23} />Rewrite one part without losing the rest</li><li><SlidersHorizontal size={23} />Control tone, intensity, and clean language</li><li><ShieldCheck size={23} />Set off-limits topics before the first bar</li><li><LockKey size={23} />Keep drafts private unless you choose to share</li></ul></div><div className="bars-card"><div className="bars-card-top"><span>Verse 01</span><span>Editable draft</span></div><p>We took the long route home, still laughing at the rain,</p><p>same old crew, new cities, but the timing stays the same.</p><div className="hook-block"><span>Hook</span><strong>Turn that little moment up for the whole crowd.</strong></div><div className="bar-actions"><span><Sparkle size={18} />Rewrite this section</span><span><CheckCircle size={18} weight="fill" />Keep these bars</span></div></div></section>
      <section className="sample-section"><div><p className="plain-eyebrow light">Honest launch state</p><h2>Real samples are being verified.</h2><p>Provider output will appear only after the same blind-test lyrics pass quality, cost, latency, and licensing checks. No invented tracks or reviews.</p><Link href="/examples">See the sample standard</Link></div><div className="sample-lock"><span><Waveform size={38} /></span><LockKey size={24} weight="fill" /><strong>Playback stays locked</strong><small>Until a provider output is verified</small></div></section>
      <section className="pricing-section" id="pricing"><div className="section-heading"><p className="plain-eyebrow">Lyrics first</p><h2>Write for free. Pay when the lyrics are ready.</h2><p>Audio remains unavailable until provider quality and usage rights are verified.</p></div><div className="pricing-grid"><article><span className="plan-kicker">Free</span><h3>$0</h3><p>Find the bars before you spend a credit.</p><ul><li>1 complete lyric project per day</li><li>5 section rewrites per day</li><li>Copy and edit your lyrics</li><li>No payment card required</li></ul><TrackedLink href="#studio" className="button button-secondary full" location="pricing_free" eventName="pricing_cta_click">Write for free</TrackedLink></article><article className="featured"><span className="plan-kicker">Starter Pack</span><h3>$4.99 <small>once</small></h3><p>For one track, event, or group joke.</p><ul><li>600 Studio Credits</li><li>About 6 planned standard renders</li><li>Purchased credits valid 12 months</li><li>Failed provider jobs return credits</li></ul><button className="button button-muted full" type="button" disabled>Opens after verification</button></article><article><span className="plan-kicker">Pro Monthly</span><h3>$8.99 <small>/ month</small></h3><p>For creators who keep writing.</p><ul><li>1,200 credits each month</li><li>About 12 planned standard renders</li><li>Monthly credits do not roll over</li><li>Cancel before the next renewal</li></ul><button className="button button-muted full" type="button" disabled>Opens after verification</button></article></div><p className="pricing-note">Credit costs and usage rights will be shown before every paid render. No annual plan at launch.</p></section>
      <FAQSection />
      <section className="final-cta"><ImageMark /><div><p className="plain-eyebrow light">Your story already has the details</p><h2>Keep what works. Change what doesn&apos;t.</h2><p>Make the song only when the words feel right.</p></div><TrackedLink href="#studio" className="button button-light" location="final_cta">Write My Rap — Free</TrackedLink></section>
    </>
  );
}

function ImageMark() { return <span className="final-mark" aria-hidden="true"><Sparkle size={26} weight="fill" /></span>; }
