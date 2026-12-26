import { FieldGuide } from "@/components/sections/FieldGuide";
import { chapters } from "./home-notes";
import type { Metadata } from "next";
import styles from "@/components/sections/workshop.module.css";
import { TrackedLink } from "@/components/ui/TrackedLink";
import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { HeroSection } from "@/components/sections/HeroSection";
import { HomeSections } from "@/components/sections/HomeSections";
import { HomeStudio } from "@/components/sections/HomeStudio";

export const metadata: Metadata = {
  title: { absolute: "Free Rap Generator — AI Rap Lyrics and Song Drafts" },
  description: "Use this rap generator to write editable rap lyrics, plan a full rap song, or start from your own text. Keep the lines you like before you decide on audio.",
};

export default function HomePage() {
  return <><link rel="canonical" href="https://rapgenerator.tools/" /><Header /><main><HeroSection /><HomeStudio />
    <section className={styles.home}>
      <h2>Can you beat this comeback?</h2>
      <p><strong>Max</strong>　One spin around the plate and every bite is hot.</p>
      <p><strong>Sam</strong>　Every bite? That ice cube in the middle disagrees.</p>
      <div className={styles.actions}>
        <TrackedLink location="home_round" className={styles.primary} href="/rap-battle-generator">Edit this rap battle</TrackedLink>
        <TrackedLink location="home_round" href="/rap-line-generator">Write a verse or next line</TrackedLink>
        <TrackedLink location="home_round" href="/freestyle-rap-generator">Practice freestyle</TrackedLink>
        <TrackedLink location="home_round" href="/diss-track-generator">Hear a playful diss</TrackedLink>
      </div>
    </section>
    <HomeSections /><div className="section-heading home-prompt-link" style={{ padding: "0 24px" }}><p>Need a shorter writing job? The <Link href="/rap-line-generator">rap line generator</Link> switches between a verse, hook, punchline, bars, next line, or prompt. For timed practice, open the <Link href="/freestyle-rap-generator">freestyle rap generator</Link>. A stage name can start on the <Link href="/rap-name-generator">rap name generator</Link>. Occasion tracks live on the <Link href="/birthday-rap-generator">birthday rap generator</Link>.</p></div><FieldGuide title="How to turn a story into rap lyrics" chapters={chapters} back="#writing-job" action="Choose a writing mode" />
</main><Footer /></>;
}
