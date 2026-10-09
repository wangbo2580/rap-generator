import type { Metadata } from "next";
import { InfoPage } from "@/components/layout/InfoPage";
import { legalNotice, privacySections } from "@/lib/legal-content";
export const metadata: Metadata = { title: "Privacy Policy", description: "How Rap Generator collects, uses, retains and protects information.", alternates: { canonical: "/privacy" } };
export default function PrivacyPage() { return <InfoPage eyebrow="Legal" title="Privacy Policy" updated="September 7, 2026" intro={<p>How Rap Generator, an individually operated project based in China, handles information when you use the service.</p>} notice={legalNotice} sections={privacySections} />; }
