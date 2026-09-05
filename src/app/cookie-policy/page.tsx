import type { Metadata } from "next";
import { InfoPage } from "@/components/layout/InfoPage";
import { cookieSections, legalNotice } from "@/lib/legal-content";
export const metadata: Metadata = { title: "Cookie Policy", description: "Essential storage, optional analytics and cookie choices in Rap Generator." };
export default function CookiePolicyPage() { return <InfoPage eyebrow="Privacy" title="Cookie Policy" updated="September 4, 2026" intro={<p>How essential storage, optional analytics and future hosted checkout technologies are handled.</p>} notice={legalNotice} sections={cookieSections} />; }
