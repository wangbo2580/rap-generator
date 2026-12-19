import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { FAQSection, type homeFaqs } from "@/components/sections/FAQSection";

export const metadata: Metadata = { title: "FAQ", description: "Answers about free lyric drafts, edits, audio credits, rights, privacy and playful diss or roast content.", alternates: { canonical: "/faq" } };

// homeFaqs is a client export. Check this page-local copy against its exact text at build time.
const [[freeQuestion, freeAnswer], ...otherFaqs]: typeof homeFaqs = [
  ["Is the rap lyric generator free?", "Yes. You can create one complete lyric project per day without a payment card, then edit the draft in your browser. Audio generation uses Studio Credits and is optional."],
  ["Can I edit one line or section?", "Yes. The generated lyrics stay editable, so you can keep the bars that work and change a verse, hook, or punchline before approval."],
  ["What does a finished song include?", "A complete audio render includes generated vocals, a beat, a mix, private playback, and an MP3 download. It costs 100 Studio Credits."],
  ["Can I fine-tune the finished audio?", "Not inside Rap Generator. You can change the lyrics or direction and create a complete new version. For precise waveform, stem, mixing, or mastering changes, download the MP3 and continue in a professional audio tool."],
  ["What happens if generation fails?", "Reserved credits are returned when the provider fails, a safety check blocks the request, or the finished asset cannot be delivered."],
  ["Can I use the song in a video or release it commercially?", "Yes, for personal or commercial projects that comply with the Terms, Acceptable Use Policy and third-party platform rules. Rights are non-exclusive, and originality, copyrightability and platform acceptance are not guaranteed."],
  ["Are my lyrics and inside jokes public?", "No. Drafts and results are private by default. A share page is created only when you choose to share, and its link can be revoked."],
  ["What is the refund policy?", "A first subscription or one-time pack is refundable within seven calendar days when no paid credits were used. An unused renewal is refundable when requested within 48 hours."],
];

// FAQSection renders answers directly inside a paragraph; allow inline markup on this page only.
const PageFAQSection = FAQSection as (props: {
  faqs?: readonly (readonly [string, ReactNode])[];
}) => ReturnType<typeof FAQSection>;

const freeDraftAnswer = (
  <>
    {freeAnswer}
    <br /><br />
    <strong>Example prompt:</strong> Write a rap about practicing my first verse in a laundromat at midnight. Tell it in first person and repeat “Let the dryers keep time” in the hook.
    <br />
    Copy this prompt and paste it into the <a href="/ai-rap-generator" className="text-button">AI Rap Generator</a> to start your draft.
    <br /><br />
    If you want the AI to direct the narrator and delivery instead, the <a href="/ai-rap-lyrics-generator" className="text-button">ai rap lyrics generator</a> is the guided version. When your text is already written and you want a finished track, the <a href="/ai-rap-song-generator" className="text-button">ai rap song generator</a> turns it into a full song.
  </>
);

export default function FAQPage() {
  return (
    <PageShell>
      <main className="standalone-faq">
        <header className="info-hero">
          <p className="plain-eyebrow">Rap Generator help</p>
          <h1>Frequently Asked Questions</h1>
          <div className="info-intro"><p>Clear answers about free lyric drafts, editing, audio credits, usage rights, privacy, and refunds.</p></div>
        </header>
        <PageFAQSection faqs={[[freeQuestion, freeDraftAnswer], ...otherFaqs]} />
      </main>
    </PageShell>
  );
}
