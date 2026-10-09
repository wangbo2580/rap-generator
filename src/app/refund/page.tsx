import type { Metadata } from "next";
import { InfoPage } from "@/components/layout/InfoPage";
import { legalNotice, refundSections } from "@/lib/legal-content";
export const metadata: Metadata = { title: "Refund Policy", description: "The approved first-purchase, renewal and failed-generation refund rules for Rap Generator.", alternates: { canonical: "/refund" } };
export default function RefundPage() { return <InfoPage eyebrow="Billing" title="Refund Policy" updated="September 7, 2026" intro={<p>Simple, usage-based refund rules for purchases through Creem. Mandatory consumer rights remain unaffected.</p>} notice={legalNotice} sections={refundSections} />; }
