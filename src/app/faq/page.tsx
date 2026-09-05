import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { FAQSection } from "@/components/sections/FAQSection";

export const metadata: Metadata = { title: "FAQ", description: "Answers about free lyric drafts, edits, audio credits, rights, privacy and playful diss or roast content." };
export default function FAQPage() { return <PageShell><main className="standalone-faq"><FAQSection /></main></PageShell>; }
