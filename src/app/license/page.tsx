import { ReleaseCheck } from "./ReleaseCheck";
import type { Metadata } from "next";

import { InfoPage } from "@/components/layout/InfoPage";

export const metadata: Metadata = {
  title: "Audio Rights & License",
  description: "Check your rap lyrics and MP3 before sharing a personal video or monetizing a clip. Review permissions, non-exclusive rights and platform rules.",
  alternates: { canonical: "/license" },
};

export default function LicensePage() {
  return <InfoPage eyebrow="Audio rights" title="Know what you can do before you render." updated="December 21, 2026" intro={<p>Every complete audio render costs 100 Studio Credits. You may use your downloaded result in personal or commercial projects, subject to these Terms and the restrictions below.</p>} notice={<>Rights are non-exclusive. AI output is not guaranteed to be original, copyrightable, non-infringing, or accepted by any publishing or distribution platform.</>} sections={[
    { title: "Before you publish", content: <ReleaseCheck /> },
    { title: "Your input and edits", content: <p>You retain rights you already hold in your prompts, stories, lyrics and edits. You must have permission to submit them, and Rap Generator does not claim ownership merely because the service assisted you.</p> },
    { title: "Permitted use", content: <p>You may download, edit, share, publish and monetize a generated result in personal or commercial projects, provided your use complies with the Terms, Acceptable Use Policy, applicable law and any third-party platform rules.</p> },
    { title: "Important limits", content: <ul><li>No artist or living-person impersonation, voice cloning, or fabricated endorsement.</li><li>No NSFW, sexually explicit, exploitative, threatening, hateful, harassing or privacy-invasive use.</li><li>No continuation, close reproduction or deliberate imitation of protected songs or lyrics.</li><li>No resale of an unmodified output as a stock library, model-training dataset or competing generation service.</li></ul> },
    { title: "No exclusive ownership promise", content: <p>Others may receive similar output. Rap Generator does not grant rights in third-party material, guarantee copyright registration or ownership, provide label clearance, or promise acceptance by YouTube, TikTok, Spotify, distributors or other platforms.</p> },
  ]} />;
}
