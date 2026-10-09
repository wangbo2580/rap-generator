import type { Metadata } from "next";

import { InfoPage } from "@/components/layout/InfoPage";

export const metadata: Metadata = { title: "AI & Music Disclaimer", description: "Important limits that apply to AI-assisted lyrics and generated audio.", alternates: { canonical: "/disclaimer" } };

export default function DisclaimerPage() {
  return <InfoPage eyebrow="Before you publish" title="AI & Music Disclaimer" updated="September 7, 2026" intro={<p>AI output needs human review. A fluent result can still be wrong, inappropriate, or too similar to existing material.</p>} notice={<>Public demos are test outputs created through a third-party AI integration. Rap Generator is independent and is not endorsed by, affiliated with, or an official product of any model provider or artist.</>} sections={[
    { title: "Review every output", content: <p>Generated lyrics or audio may contain errors, unintended similarities, mispronunciations, inappropriate material, or factual statements that are not true. Rewrite and fact-check before sharing.</p> },
    { title: "No rights guarantee", content: <p>We do not guarantee originality, uniqueness, accuracy, non-infringement, copyrightability, commercial suitability, or acceptance by any platform. You remain responsible for your input and how you use the result.</p> },
    { title: "Keep people safe", content: <p>Do not impersonate a person, clone a voice, threaten or harass, expose private information, or falsely imply participation or endorsement. Consent, relationship and audience still matter for playful roasts.</p> },
    { title: "Visible labels", content: <><blockquote>AI-assisted draft · Review and rewrite before use.</blockquote><blockquote>AI-generated audio · Review before sharing · Not guaranteed to be original, non-infringing, or copyrightable.</blockquote><p>Nothing in the product is legal, copyright, licensing or professional advice.</p></> },
  ]} />;
}
