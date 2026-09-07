import type { Metadata } from "next";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata: Metadata = { title: "Audio Rights & License", description: "Understand the rights gate that applies before Rap Generator enables paid audio." };

export default function LicensePage() {
  return <InfoPage eyebrow="Audio rights" title="Know what you can do before you render." intro={<p>Lyrics and audio do not automatically carry the same rights. The exact provider and usage tier must be shown before payment or generation.</p>} notice={<>MiniMax audio generation is configured, and the selected usage tier is shown before every render. Purchasing Studio Credits remains disabled until Creem checkout is connected.</>} sections={[
    { title: "Lyrics", content: <p>You retain rights you already hold in your input and edits. We do not claim ownership just because the tool assisted you. AI-assisted text may not be copyrightable everywhere, may resemble other outputs, and is not guaranteed to be original or non-infringing.</p> },
    { title: "Audio", content: <p>Download, sharing, monetization, distribution, synchronization, commercial use and voice rights depend on the provider contract and the tier displayed before generation. No hidden upgrade should change those rights after a render.</p> },
    { title: "What will be shown", content: <ul><li>The provider-backed rights tier.</li><li>Permitted personal or commercial uses.</li><li>Any attribution, platform or distribution restriction.</li><li>The credit cost before you confirm.</li><li>A rights snapshot saved with the generated asset.</li></ul> },
    { title: "What is never promised", content: <p>Rap Generator does not promise exclusivity, copyright registration, guaranteed originality, named-artist imitation, real-person voice cloning, label clearance, or acceptance by a social or distribution platform.</p> },
  ]} />;
}
