"use client";

import { CaretDown } from "@phosphor-icons/react";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { trackEvent } from "@/lib/analytics";

export const homeFaqs = [
  ["Is the rap lyric generator free?", "Yes. You can create one complete lyric project per day without a payment card, then edit the draft in your browser. Audio generation uses Studio Credits and is optional."],
  ["Can I edit one line or section?", "Yes. The generated lyrics stay editable, so you can keep the bars that work and change a verse, hook, or punchline before approval."],
  ["What does a finished song include?", "A complete audio render includes generated vocals, a beat, a mix, private playback, and an MP3 download. It costs 100 Studio Credits."],
  ["Can I fine-tune the finished audio?", "Not inside Rap Generator. You can change the lyrics or direction and create a complete new version. For precise waveform, stem, mixing, or mastering changes, download the MP3 and continue in a professional audio tool."],
  ["What happens if generation fails?", "Reserved credits are returned when the provider fails, a safety check blocks the request, or the finished asset cannot be delivered."],
  ["Can I use the song in a video or release it commercially?", "Yes, for personal or commercial projects that comply with the Terms, Acceptable Use Policy and third-party platform rules. Rights are non-exclusive, and originality, copyrightability and platform acceptance are not guaranteed."],
  ["Are my lyrics and inside jokes public?", "No. Drafts and results are private by default. A share page is created only when you choose to share, and its link can be revoked."],
  ["What is the refund policy?", "A first subscription or one-time pack is refundable within seven calendar days when no paid credits were used. An unused renewal is refundable when requested within 48 hours."],
  ["What is an example prompt I can start from?", <>Yes — copy this one: Write a rap about practicing my first verse in a laundromat at midnight. Tell it in first person and repeat “Let the dryers keep time” in the hook. Paste it into the <Link href="/ai-rap-generator">AI Rap Generator</Link> to start your draft. If you want the AI to direct the narrator and delivery instead, the <Link href="/ai-rap-lyrics-generator">ai rap lyrics generator</Link> is the guided version, and the <Link href="/ai-rap-song-generator">ai rap song generator</Link> turns already-written text into a full song.</>],
] as const;

export function FAQSection({ faqs = homeFaqs, title = "Questions before you write?" }: { faqs?: readonly (readonly [string, ReactNode])[]; title?: string }) {
  const [open, setOpen] = useState<number | null>(0);
  return <section className="faq-section" id="faq"><div className="section-heading"><p className="plain-eyebrow">Good to know</p><h2>{title}</h2></div><div className="faq-list">{faqs.map(([question, answer], index) => { const active = open === index; return <article className={active ? "faq-item open" : "faq-item"} key={question}><h3><button type="button" aria-expanded={active} onClick={() => { setOpen(active ? null : index); if (!active) trackEvent("faq_open", { question, page: window.location.pathname }); }}><span>{question}</span><CaretDown size={20} weight="bold" /></button></h3>{active ? <p>{answer}</p> : null}</article>; })}</div></section>;
}
