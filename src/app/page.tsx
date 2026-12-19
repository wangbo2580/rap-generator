import type { Metadata } from "next";
import styles from "@/components/sections/workshop.module.css";
import { TrackedLink } from "@/components/ui/TrackedLink";
import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { HeroSection } from "@/components/sections/HeroSection";
import { HomeSections } from "@/components/sections/HomeSections";
import { LyricStudio } from "@/components/sections/LyricStudio";

export const metadata: Metadata = {
  title: { absolute: "Free Rap Generator — Write and Edit Your Own Lyrics" },
  description: "Turn a real moment into a verse and hook, or start with your own lyrics. Keep the lines you like and edit the rest before you decide on audio.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return <><Header /><main><HeroSection /><LyricStudio />
    <section className={styles.home}>
      <h2>Can you beat this comeback?</h2>
      <p><strong>Max</strong>　One spin around the plate and every bite is hot.</p>
      <p><strong>Sam</strong>　Every bite? That ice cube in the middle disagrees.</p>
      <div className={styles.actions}>
        <TrackedLink location="home_round" className={styles.primary} href="/rap-battle-generator">Edit this rap battle</TrackedLink>
        <TrackedLink location="home_round" href="/rap-lyrics-generator">Write 8 or 16 bars</TrackedLink>
        <TrackedLink location="home_round" href="/freestyle-rap-generator">Practice freestyle</TrackedLink>
        <TrackedLink location="home_round" href="/diss-track-generator">Hear a playful diss</TrackedLink>
      </div>
    </section>
    <HomeSections /><div className="section-heading home-prompt-link" style={{ padding: "0 24px" }}><p>Stuck for a topic? The <Link href="/rap-prompt-generator">rap prompt generator</Link> hands you copy-ready scenes, moods, styles, and rhyme starters, the <Link href="/rap-punchline-generator">rap punchline generator</Link> sharpens a setup into a landing bar, the <Link href="/ai-rap-lyrics-generator">ai rap lyrics generator</Link> directs narrator, delivery and a hook phrase, and the <Link href="/rap-name-generator">rap name generator</Link> picks a stage name that fits the track, the <Link href="/rap-hook-generator">rap hook generator</Link> turns a repeated line into a singable hook, and the <Link href="/rap-lyrics-generator">rap lyrics generator</Link> keeps verse and hook editable bar by bar, and the <Link href="/ai-rap-generator">ai rap generator</Link> acts as your rap lyric generator, turning any of them into full bars you can edit. Already have notes or lines written? The <Link href="/ai-rap-song-generator">ai rap song generator</Link> turns that text into one complete song.</p></div></main><Footer /></>;
}
