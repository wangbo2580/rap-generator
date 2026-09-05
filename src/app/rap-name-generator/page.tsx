import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { RapNameGenerator } from "@/components/sections/RapNameGenerator";
import { RelatedTools, ToolPageHero } from "@/components/sections/ToolLanding";

export const metadata: Metadata = { title: "Rap Name Generator — Names, Personas and Intro Bars", description: "Generate rap names from your style, personality, and story. Get a short persona and use your favorite name in a new rap." };
export default function Page() { return <PageShell><main><ToolPageHero eyebrow="A name with a point of view" title="Rap Name Generator" description="Create a stage name from your sound, personality, story, and favorite themes." href="#name-tool" cta="Generate my rap names" note="No legal name required" /><RapNameGenerator /><RelatedTools /></main></PageShell>; }
