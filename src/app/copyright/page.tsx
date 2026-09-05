import type { Metadata } from "next";
import { ContactBlock, InfoPage } from "@/components/layout/InfoPage";

export const metadata: Metadata = { title: "Copyright & Takedown Policy", description: "How to report copyright concerns about material hosted by Rap Generator." };
export default function CopyrightPage() { return <InfoPage eyebrow="Copyright" title="Copyright & Takedown Policy" updated="September 4, 2026" intro={<p>Rap Generator respects intellectual-property rights and reviews properly identified hosted material.</p>} notice={<>This is a general copyright complaint and takedown channel. Rap Generator does not claim US DMCA safe-harbor registration or a registered designated agent.</>} sections={[
  { title: "Send a copyright notice", content: <><p>Email <a href="mailto:copyright@rapgenerator.tools">copyright@rapgenerator.tools</a> with:</p><ol><li>Your physical or electronic signature as the owner or authorized agent.</li><li>Identification of the copyrighted work.</li><li>The exact Rap Generator URL of the material.</li><li>Your name and contact information.</li><li>A good-faith statement that the use is unauthorized.</li><li>An accuracy and authority statement under penalty of perjury.</li></ol></> },
  { title: "What happens next", content: <p>We may disable identified material, notify the account holder, retain minimal evidence, and terminate repeat infringers. Notices may be forwarded to the account holder or relevant provider where law permits.</p> },
  { title: "Counter-notices", content: <p>If removal resulted from mistake or misidentification, send the required signature, material and former location, good-faith statement, contact details, and any jurisdiction or service-of-process consent required by applicable law. We may restore material after the applicable waiting period unless a court action is filed.</p> },
  { title: "Contact", content: <ContactBlock email="copyright@rapgenerator.tools" /> },
]} />; }
