import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";

export const metadata: Metadata = { title: "Diss Track Generator — Personal, Playful and Editable", description: "Write a diss track from real context, inside jokes, intensity, and off-limits topics. Edit the lyrics before you make audio." };
const data: ToolPageData = {
  eyebrow: "Personal without crossing the line",
  title: "Diss Track Generator With Boundaries",
  description: "Add the relationship, roast fuel, intensity, and off-limits topics before writing the first bar.",
  mode: "diss",
  introTitle: "Specific jokes land. Real harm does not.",
  intro: "The strongest friend-group diss tracks come from shared context. Tell us what happened, choose the energy, and protect the topics that should stay out.",
  points: [
    ["Name the relationship", "Give the generator enough context to understand why the joke is funny."],
    ["Add the roast fuel", "Use a harmless habit or shared moment instead of a generic insult."],
    ["Set the boundary", "Threats, doxxing, hate, harassment, and content targeting minors are blocked."],
  ],
  proof: {
    eyebrow: "A joke with context",
    title: "Aim at the habit, not the person's worth.",
    description: "A playful diss has a recognizable setup and a boundary. The generator needs the shared behavior that friends already laugh about, plus a clear list of subjects it must leave alone.",
    briefLabel: "Example roast fuel",
    brief: "For my adult friend Jay, who promises to carry our team and then goes silent when the match starts. Competitive but friendly. Keep family, appearance, money, and private life off-limits.",
    resultLabel: "Example of a bounded angle",
    result: "[Verse]\nCaptain in the lobby, then the signal gets weak—\nBig speech on Monday, disappearing by the weekend.",
    notes: [
      "The target is a shared gaming habit.",
      "The relationship and tone are explicit.",
      "Sensitive personal categories are excluded before generation.",
    ],
  },
  faqs: [
    ["Can I make a diss track for a friend?", "Yes, when the joke is consensual and stays within the boundaries you set."],
    ["What content is blocked?", "Real threats, doxxing, hate, harassment, non-consensual intimate content, and content targeting minors are blocked."],
    ["Can I choose how intense it feels?", "Yes. Start playful, then choose a more competitive tone without removing the safety boundary."],
    ["Will it copy a rapper?", "No. Named-artist imitation and voice cloning are not supported."],
  ],
};

export default function Page() {
  return <ToolLanding data={data} />;
}
