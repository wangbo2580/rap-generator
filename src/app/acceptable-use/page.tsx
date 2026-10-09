import type { Metadata } from "next";
import { InfoPage } from "@/components/layout/InfoPage";
import { acceptableUseSections, legalNotice } from "@/lib/legal-content";
export const metadata: Metadata = { title: "Acceptable Use Policy", description: "The boundaries for creative, fictional and consensual rap, diss and roast content.", alternates: { canonical: "/acceptable-use" } };
export default function AcceptableUsePage() { return <InfoPage eyebrow="Safety" title="Acceptable Use Policy" updated="September 7, 2026" intro={<p>Use Rap Generator for creative play—not to harm, deceive, exploit or expose people.</p>} notice={legalNotice} sections={acceptableUseSections} />; }
