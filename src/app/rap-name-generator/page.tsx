import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { RapNameGenerator } from "@/components/sections/RapNameGenerator";
import { RelatedTools } from "@/components/sections/ToolLanding";

export const metadata: Metadata = { title: "Rap Name Generator — Names, Personas and Intro Bars", description: "Generate rap names from your style, personality, and story. Get a short persona and use your favorite name in a new rap." };
export default function Page() { return <PageShell><main><section className="subpage-hero"><p className="plain-eyebrow">A name with a point of view</p><h1>Rap Name Generator</h1><p>Create a stage name from your sound, personality, story, and favorite themes.</p><a className="button button-primary" href="#name-tool">Generate my rap names</a><span>No legal name required</span></section><RapNameGenerator /><RelatedTools /></main></PageShell>; }
