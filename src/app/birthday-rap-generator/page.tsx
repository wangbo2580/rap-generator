import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { FAQSection } from "@/components/sections/FAQSection";
import { FieldGuide } from "@/components/sections/FieldGuide";
import { birthdayGuide } from "./guide";
import { OccasionStudio } from "@/components/sections/OccasionStudio";
import { RelatedTools, ToolPageHero } from "@/components/sections/ToolLanding";
import { boundaryAnswer, lyricsThenAudioAnswer } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Birthday Rap Generator — A Rap Track for the Day",
  description: "Write a birthday rap from real memories, or switch to a tribute or friend-group occasion. Edit the lyrics free, and make one MP3 for 100 credits.",
  alternates: { canonical: "/birthday-rap-generator" },
};

const faqs = [
  ["What does this birthday rap generator make?", "It makes a birthday rap: original lyrics with a hook and verses about a person and a memory, then an optional MP3. The service is for people 18 or older, so write it for an adult."],
  ["Can I write a tribute or a friend-group rap here?", "Yes. Use the occasion switch for Birthday, Tribute, or Friend group. A tribute thanks someone for a moment you can describe. A friend-group rap is about the hangout itself."],
  ["Is this a sung happy-birthday greeting?", "This page writes a rap track for a birthday. A sung greeting, a jingle, or a non-rap birthday song is a different product and is outside this site."],
  ["How much is one birthday track?", "The lyrics are inside the free daily project. The MP3 is 100 Studio Credits. The Starter Pack is $4.99 once for 600 credits, about 6 tracks, valid for 12 months, which covers one event track and a few alternates."],
  ["Can I mention a famous artist in the birthday rap?", "You can mention that someone likes a style of music. Impersonating an artist, cloning a voice, or continuing that artist's lyrics is unavailable."],
  lyricsThenAudioAnswer,
  boundaryAnswer,
] as const;

export default function Page() {
  return (
    <PageShell>
      <main>
        <ToolPageHero eyebrow="One occasion rap · Lyrics first" title="Birthday Rap Generator" description="Turn a specific memory into a birthday rap with a hook and verses. Switch to Tribute or Friend group when the occasion is thanks or the whole hangout." href="#studio" cta="Start writing — free" note="Lyrics are free · One MP3 is 100 credits" />
        <OccasionStudio />
        <section className="task-section">
          <div><p className="plain-eyebrow">Built for this task</p><h2>A birthday rap needs a memory, not a greeting-card chorus.</h2><p>This page writes a birthday rap: bars about a person you know, a hook they would recognize, and a full MP3 after you approve the lyrics. It fits the one-track path on the Starter Pack — $4.99 once, 600 credits, about 6 tracks, valid for 12 months — because one event track costs 100 credits. Switch to Tribute when the song is thanks, and Friend group when the whole hangout is the subject.</p></div>
          <div className="task-points">
            <article><span>01</span><h3>Name the adult and the memory</h3><p>A pancake ritual, a running joke, or a trip beats a list of generic wishes.</p></article>
            <article><span>02</span><h3>Set the off-limits list</h3><p>Leave out family stress, work problems, and anything the person would not want played out loud.</p></article>
            <article><span>03</span><h3>Make one track for the event</h3><p>Edit the birthday rap, then render the MP3. One song is 100 Studio Credits.</p></article>
          </div>
        </section>
        <section className="tool-proof-section">
          <div className="tool-proof-copy">
            <p className="plain-eyebrow">A day they would recognize</p>
            <h2>Put one object from their year in the hook.</h2>
            <p>The rap lands when the room can tell who it is for in the first few lines. Ask for a scene you were part of, and keep the language fit for the people who will hear it.</p>
            <ul>
              <li>The hook names a ritual, not a generic wish.</li>
              <li>The person is an adult friend.</li>
              <li>The draft is a rap the host can edit before the party.</li>
            </ul>
          </div>
          <div className="tool-proof-example">
            <div><span>Example birthday brief</span><p>A birthday rap for my adult friend Nia, who hosts Sunday pancakes and still loses the same card game. Mention the blue spatula. Keep family stress and work off-limits. Playful and warm.</p></div>
            <div><span>Example of a birthday hook</span><pre>{"[Hook]\nSunday stack, blue spatula, one more year in the room.\n\n[Verse]\nShe deals the cards like the week can wait,\nthen laughs when the playlist gives her away."}</pre></div>
          </div>
        </section>
        <FieldGuide title="How to write a birthday rap people can perform together" chapters={birthdayGuide} back="#studio" action="Try the four lines" />
        <FAQSection faqs={faqs} title="About the birthday rap generator" />
        <section className="tool-paths"><p className="plain-eyebrow">From this page</p><h2>Choose the next rap task</h2><div>
          <Link href="/">Write a full lyric draft</Link>
          <Link href="/diss-track-generator">Diss track generator</Link>
          <Link href="/pricing">Pricing</Link>
        </div></section>
        <RelatedTools />
      </main>
    </PageShell>
  );
}
