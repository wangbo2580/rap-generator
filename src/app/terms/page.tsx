import type { Metadata } from "next";
import { InfoPage } from "@/components/layout/InfoPage";
import { legalNotice, termsSections } from "@/lib/legal-content";
export const metadata: Metadata = { title: "Terms of Service", description: "Terms for using Rap Generator's AI-assisted lyric and audio tools.", alternates: { canonical: "/terms" } };
export default function TermsPage() { return <InfoPage eyebrow="Legal" title="Terms of Service" updated="September 7, 2026" intro={<p>These Terms cover Rap Generator&apos;s AI-assisted lyric and audio tools.</p>} notice={legalNotice} sections={termsSections} />; }
