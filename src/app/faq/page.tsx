import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { FAQSection } from "@/components/sections/FAQSection";

export const metadata: Metadata = { title: "FAQ", description: "Answers about free lyric drafts, edits, audio credits, rights, privacy and playful diss or roast content.", alternates: { canonical: "/faq" } };
export default function FAQPage() { return <PageShell><main className="standalone-faq"><header className="info-hero"><p className="plain-eyebrow">Rap Generator help</p><h1>Frequently Asked Questions</h1><div className="info-intro"><p>Clear answers about free lyric drafts, editing, audio credits, usage rights, privacy, and refunds.</p></div></header><FAQSection /></main></PageShell>; }
