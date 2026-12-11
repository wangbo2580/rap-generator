import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { HeroSection } from "@/components/sections/HeroSection";
import { HomeSections } from "@/components/sections/HomeSections";
import { LyricStudio } from "@/components/sections/LyricStudio";

export const metadata: Metadata = {
  title: "Free Rap Generator — Instant Bars & Lyrics Online",
  description: "Use our free rap generator to get instant bars and lyrics. Write, edit, and shape your verse in seconds — no signup, no cost to start.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return <><Header /><main><HeroSection /><LyricStudio /><HomeSections /><div className="section-heading home-prompt-link" style={{ padding: "0 24px" }}><p>Stuck for a topic? The <Link href="/rap-prompt-generator">rap prompt generator</Link> hands you copy-ready scenes, moods, styles, and rhyme starters, and the <Link href="/ai-rap-generator">ai rap generator</Link> turns any of them into bars you can edit.</p></div></main><Footer /></>;
}
