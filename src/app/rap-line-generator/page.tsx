import { BarCount } from "./BarCount";
import { FieldGuide } from "@/components/sections/FieldGuide";
import { chapters } from "./notes";
import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { FAQSection } from "@/components/sections/FAQSection";
import { LineModeStudio } from "@/components/sections/LineModeStudio";
import { RelatedTools } from "@/components/sections/ToolLanding";
import styles from "./line.module.css";

export const metadata: Metadata = {
  title: "Rap Line Generator – Verse, Hook, Punchline, Bars, and Next Line",
  description: "Write a verse, hook, punchline, bar run, next line, or prompt starter. Switch modes, edit every line, and keep the draft free.",
  alternates: { canonical: "/rap-line-generator" },
};

const faqs = [
  ["Is the rap line generator free?", "Yes. One complete lyric project per day and 5 verse rewrites per day are available without a payment card, and you can edit or copy the result."],
  ["What can I write on this page?", "Use Verse for 8, 16, or 24 bars, Hook for a repeatable chorus, Punchline for a setup and landing line, Bars for a cue-word run, Next Line to finish a couplet, or Prompt when you need a starter scene."],
  ["Is a rap line the same as a bar?", "People often use the terms interchangeably. This studio treats each displayed lyric line as one bar-sized writing unit."],
  ["How do I get just the next line?", "Choose Next Line and paste your last bar. A familiar last word such as train can select an end sound for you. Otherwise, choose a sound from the list. A and B give you two editable examples. Change one, try the other, then switch back to compare. Use Copy just the ending to paste one new line under the verse in your notes. Copy both lines includes your setup too."],
  ["Does this generate a full song?", "No. It stays on partial lyrics. Use the homepage studio when you want a complete verse-and-hook draft or a full song plan."],
] as const;

const opening = [
  "Last train home, I take my seat.",
  "My work boots tap to the wheels’ backbeat.",
  "We roll past the shop where I worked till ten.",
];

const endings = [
  {
    label: "A · Image",
    beforePause: "One square of light,",
    afterPause: "then dark again.",
    cue: "Hold for a beat after “light.” The lit shop window hangs in view for a moment before the train carries it into the dark.",
  },
  {
    label: "B · Punchline",
    beforePause: "My feet clock out,",
    afterPause: "then clock back in.",
    cue: "Stop just long enough after “out” to make it sound like the shift is over. Snap back on “in” and the tapping boots are suddenly working overtime.",
  },
];

export default function Page() {
  return (
    <PageShell>
      <main>
        <header className={styles.intro}>
          <h1>Rap Line Generator for Focused Bars</h1>
          <div className={styles.links}>
            <a href="#studio">Start writing free</a>
            <a href="#bar-count">Count my lines</a>
          </div>
        </header>
        <LineModeStudio />
        <BarCount />
        <section className="task-section">
          <div><p className="plain-eyebrow">Built for this task</p><h2>Write the bars you need, then stop.</h2><p>Use this page when the job is smaller than a full song. Pick the mode that matches the missing piece, generate a compact draft, and read it out loud before you keep it.</p></div>
          <div className="task-points">
            <article><span>01</span><h3>Match the mode to the gap</h3><p>A missing chorus needs Hook. A stalled couplet needs Next Line. A full section needs Verse or Bars.</p></article>
            <article><span>02</span><h3>Keep the output short</h3><p>Short drafts are easier to test out loud and rewrite quickly than a full song you have to cut down.</p></article>
            <article><span>03</span><h3>Move up only when it works</h3><p>When a line, hook, or verse holds, take the same scene to the homepage studio for a complete lyric draft.</p></article>
          </div>
        </section>
        <div className="how-section">
          <div className="info-content">
            <section>
              <h2>One scene, two endings</h2>
              <div>
                {endings.map(({ label, beforePause, afterPause }) => (
                  <div key={label}>
                    <h3>{label}</h3>
                    <blockquote style={{ whiteSpace: "pre-line" }}>
                      {[...opening, `${beforePause} ${afterPause}`].join("\n")}
                    </blockquote>
                  </div>
                ))}
                <p>Switch to Punchline above and try the boots as your setup. The landing line should change the meaning, then you can keep the pair.</p>
              </div>
            </section>
            <section>
              <h2>Read it aloud: where to pause</h2>
              <div>
                <p>Read the first three bars at the same pace both times. In each final bar, pause at the slash (/).</p>
                {endings.map(({ label, beforePause, afterPause, cue }) => (
                  <div key={label}>
                    <h3>{label}</h3>
                    <blockquote>{beforePause} / {afterPause}</blockquote>
                    <p>{cue}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
        <FAQSection faqs={faqs} title="About the rap line generator" />
        <FieldGuide title="Write the missing bar" chapters={chapters} back="#studio" action="Open the line studio" />
<section className="tool-paths"><p className="plain-eyebrow">From this page</p><h2>Choose the next rap task</h2><div>
          <Link href="/">Write a full lyric draft</Link>
          <Link href="/freestyle-rap-generator">Practice freestyle</Link>
          <Link href="/rap-battle-generator">Write both sides of a battle</Link>
        </div></section>
        <RelatedTools />
      </main>
    </PageShell>
  );
}
