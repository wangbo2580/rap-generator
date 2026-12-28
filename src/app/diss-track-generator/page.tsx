import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { DissRoastStudio } from "@/components/sections/DissRoastStudio";
import { FAQSection } from "@/components/sections/FAQSection";
import { FieldGuide } from "@/components/sections/FieldGuide";
import { RelatedTools, ToolPageHero } from "@/components/sections/ToolLanding";
import { boundaryAnswer, lyricsThenAudioAnswer } from "@/lib/plans";
import { chapters } from "./notes";

export const metadata: Metadata = {
  title: { absolute: "Diss Track Generator | Hear a Sample and Write Your Own" },
  description: "Turn one harmless habit into a playful rap for a fictional rival or consenting adult. Switch between a diss track and a short roast, then edit the lyrics free.",
  alternates: { canonical: "/diss-track-generator" },
};

const faqs = [
  ["How do I keep a diss rap generator playful?", "Give it one shared incident and a list of topics to avoid. Read the hook aloud. If the person would feel singled out, change the line before you approve it."],
  ["Is the diss track generator free?", "The lyric project is free: 1 complete lyric project per day and 5 verse rewrites per day, with no payment card. The full MP3 costs 100 Studio Credits."],
  ["Can I make a diss track for a friend?", "Yes, when the joke is consensual and stays within the boundaries you set. The service is for people 18 or older."],
  ["What content is blocked?", "Real threats, doxxing, hate, harassment, non-consensual intimate content, and content targeting minors are blocked. A blocked request does not spend audio credits."],
  ["How is a diss rap different from a battle or a roast?", "This page writes one directed track, or a shorter roast you can keep in the same editor. The rap battle generator writes labeled turns for both sides."],
  ["Will it copy a rapper?", "No. Named-artist imitation and voice cloning are unavailable. Ask for a competitive or playful tone instead of a named artist."],
  lyricsThenAudioAnswer,
  boundaryAnswer,
] as const;

export default function Page() {
  return (
    <PageShell>
      <main>
        <ToolPageHero eyebrow="One directed diss · Lyrics before audio" title="Diss Track Generator" description="Turn one harmless habit into a playful rap for a fictional rival or consenting adult. Choose Diss track or Short roast, set your limits, and edit the lyrics free." href="#studio" cta="Start my own diss" note="Lyrics are free · A full MP3 is 100 credits" />
        <DissRoastStudio />
        <section className="task-section">
          <div><p className="plain-eyebrow">Built for this task</p><h2>A diss track is one joke with a boundary.</h2><p>Use the rap diss track generator to build one joke across two verses. In the birthday example, start with the candles burning down, repeat the late arrival in the hook, then reveal the slice everyone saved. Switch to Short roast when you only need a four-bar tease.</p></div>
          <div className="task-points">
            <article><span>01</span><h3>Name the relationship</h3><p>A friend, a teammate, or a fictional rival. The generator needs to know why the joke is allowed.</p></article>
            <article><span>02</span><h3>Aim at the habit</h3><p>A missed call, a loud promise, a paused match. Choose one detail everyone involved is comfortable laughing about.</p></article>
            <article><span>03</span><h3>Set the limit, then the song</h3><p>Threats, doxxing, hate, harassment, and content targeting minors are blocked. The approved lyrics can become a full MP3.</p></article>
          </div>
        </section>
        <section className="tool-proof-section">
          <div className="tool-proof-copy">
            <p className="plain-eyebrow">A joke with context</p>
            <h2>Turn a gaming boast into a verse.</h2>
            <p>A playful diss has a recognizable setup and a boundary. The generator needs the shared behavior friends already laugh about, plus a clear list of subjects it must leave alone.</p>
            <ul>
              <li>The target is a shared gaming habit.</li>
              <li>The relationship and tone are explicit.</li>
              <li>Sensitive personal categories are excluded before generation.</li>
            </ul>
          </div>
          <div className="tool-proof-example">
            <div><span>Example roast fuel</span><p>For my adult friend Jay, who promises to carry our team and then goes silent when the match starts. Competitive but friendly. Keep family, appearance, money, and private life off-limits.</p></div>
            <div><span>Example of a bounded angle</span><pre>{"[Verse]\nCaptain in the lobby, then the signal gets weak—\nBig speech on Monday, disappearing by the weekend."}</pre></div>
          </div>
        </section>
        <FieldGuide title="How to write a diss track your friend can laugh at" chapters={chapters} back="#studio" action="Try the four-bar workshop" />
        <FAQSection faqs={faqs} title="About the diss track generator" />
        <section className="tool-paths"><p className="plain-eyebrow">From this page</p><h2>Choose the next rap task</h2><div>
          <Link href="/rap-battle-generator">Rap battle generator</Link>
          <Link href="/birthday-rap-generator">Birthday rap generator</Link>
          <Link href="/">Rap generator home</Link>
          <Link href="/pricing">Pricing</Link>
        </div></section>
        <RelatedTools />
      </main>
    </PageShell>
  );
}
