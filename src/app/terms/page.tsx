import type { Metadata } from "next";
import { InfoPage } from "@/components/layout/InfoPage";
import { legalNotice, termsSections } from "@/lib/legal-content";
export const metadata: Metadata = { title: "Terms of Service", description: "Terms for using Rap Generator's lyric and planned audio tools." };
export default function TermsPage() { return <InfoPage eyebrow="Legal" title="Terms of Service" updated="September 4, 2026" intro={<p>These Terms cover Rap Generator's AI-assisted lyric tools and any audio features that pass the launch gates.</p>} notice={legalNotice} sections={termsSections} />; }
