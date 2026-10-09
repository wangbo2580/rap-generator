import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { HeroSection } from "@/components/sections/HeroSection";
import { HomeSections } from "@/components/sections/HomeSections";
import { LyricStudio } from "@/components/sections/LyricStudio";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  return <><Header /><main><HeroSection /><LyricStudio /><HomeSections /></main><Footer /></>;
}
