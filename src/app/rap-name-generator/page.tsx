import { LyricStudio } from "@/components/sections/LyricStudio";
import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { FieldGuide } from "@/components/sections/FieldGuide";
import { chapters } from "./notes";
import { FAQSection } from "@/components/sections/FAQSection";
import { RapNameGenerator } from "@/components/sections/RapNameGenerator";
import { RelatedTools, ToolPageHero } from "@/components/sections/ToolLanding";

export const metadata: Metadata = {
  title: "Rap Name Generator — Generate 6 Rapper Names Free",
  description: "Generate six rap names from your style, personality, and story. Compare short personas, copy a favorite, and turn it into an intro bar.",
  alternates: { canonical: "/rap-name-generator" },
};

const faqs = [
  ["Is this rap name generator free?", "Yes. Generate six names and short personas without a card or a legal name."],
  ["How does the rap name generator work?", "It combines the personality and theme you enter with a curated set of stage-name patterns. The result stays in your browser until you choose to use a name in a lyric project."],
  ["Can I use a generated rapper name?", "You can use a result as a creative starting point, but check artist names, trademarks, usernames, and platform conflicts before releasing music under it."],
  ["Can the name become part of a rap?", "Yes. Choose a favorite result and send it into the lyric studio as the starting identity for an editable rap draft."],
] as const;

export default function Page() {
  return <PageShell><main>
    <ToolPageHero eyebrow="Six names · Six personas · Free" title="Rap Name Generator With Persona and Intro Bars" description="Create rapper names from your sound, personality, story, and favorite themes—then carry your favorite into an editable rap." href="#name-tool" cta="Generate 6 rap names" note="No legal name required · Results stay in your browser" />
    <LyricStudio direct compact starter={<RapNameGenerator />} />
    <section className="task-section">
      <div><p className="plain-eyebrow">More than random words</p><h2>Build a rap name around a point of view.</h2><p>A memorable name should fit the way you write and perform. Start with the personality people hear in your bars, then add one image or theme that gives the name a world of its own.</p></div>
      <div className="task-points">
        <article><span>01</span><h3>Describe the sound</h3><p>Use traits such as sharp, warm, funny, reflective, fast, or understated instead of entering private details.</p></article>
        <article><span>02</span><h3>Add one theme</h3><p>City lights, old friends, late shifts, skate parks, or another recurring image gives the names a consistent direction.</p></article>
        <article><span>03</span><h3>Test the persona</h3><p>Say the name aloud, read its one-line persona, and use the strongest option in an intro bar before you commit.</p></article>
      </div>
    </section>
    <section className="tool-proof-section">
      <div className="tool-proof-copy"><p className="plain-eyebrow">From traits to identity</p><h2>Choose the name that already suggests a first line.</h2><p>A usable rapper name is easy to say, distinct enough to search, and connected to a voice you can keep writing from.</p><ul><li>Generate six directions from the same brief.</li><li>Compare a persona, not just spelling.</li><li>Check artist and trademark conflicts before release.</li></ul></div>
      <div className="tool-proof-example"><div><span>Example input</span><p>Quick wordplay, calm confidence, night buses, city lights.</p></div><div><span>How to test a result</span><pre>{`Name: Nightline\nPersona: Calm observer turning the last ride home into sharp, compact bars.\n\nIntro test:\nLast bus, low light, whole map in my sight—`}</pre></div></div>
    </section>
    <FieldGuide title="How to choose a rapper name you can perform with" chapters={chapters} back="#name-tool" action="Try your own intro" />
    <FAQSection faqs={faqs} title="About the rap name generator" />
    <RelatedTools />
  </main></PageShell>;
}
