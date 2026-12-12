import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";

export const metadata: Metadata = {
  title: "Rap Line Generator — Write 2, 4 or 8 Bars Free",
  description: "Generate a focused set of 2, 4, or 8 rap lines from your idea. Choose the rhyme pattern and final payoff, then edit every bar.",
  alternates: { canonical: "/rap-line-generator" },
};

const data: ToolPageData = {
  eyebrow: "2, 4 or 8 lines · Free",
  title: "Rap Line Generator for Focused Bars",
  description: "Turn one idea into a short set of rap lines. Choose the exact length, rhyme pattern, and final payoff before you generate.",
  mode: "rap",
  compact: true,
  studioVariant: "rap-lines",
  introTitle: "Write the bars you need—not a whole song.",
  intro: "Use this when you need an opening, transition, caption, or punchline-sized section. The line count is fixed before generation, so the draft stays compact enough to test out loud and rewrite quickly.",
  points: [
    ["Pick the exact size", "Generate 2, 4, or 8 lines instead of cutting a useful fragment out of a full song."],
    ["Control the rhyme", "Choose couplets, alternating rhymes, or a looser internal-rhyme pattern."],
    ["Plan the final bar", "End on the strongest image, a clean punchline, or an open setup for the next section."],
  ],
  proof: {
    eyebrow: "Short form, clear job",
    title: "Give every line a reason to be there.",
    description: "A small output works best with one scene and one payoff. Concrete details make a four-line result easier to perform and less likely to sound generic.",
    briefLabel: "Example direction",
    brief: "Four lines about catching the last train after a long shift. Alternating rhyme. Mention a paper cup and sunrise; finish with the strongest image.",
    resultLabel: "Example shape",
    result: "Paper cup cooling while the night runs thin,\nLast train rolling with the daylight near,\nClocked out tired but the next day begins,\nSun on the rails like a road made clear.",
    notes: ["The output length is explicit.", "Two concrete images carry the scene.", "The final line resolves the short section."],
  },
  links: [
    ["Need prompts? Try the rap prompt generator", "/rap-prompt-generator"],
    ["Need a stronger ending? Try the rap punchline generator", "/rap-punchline-generator"],
    ["Need a longer run? Try the bars generator", "/bars-generator"],
  ],
  faqs: [
    ["Is the rap line generator free?", "Yes. One complete AI-assisted draft is available per day without a card, and you can edit or copy the result."],
    ["Is a rap line the same as a bar?", "People often use the terms interchangeably. This tool treats each displayed lyric line as one bar-sized writing unit."],
    ["Can I generate only two lines?", "Yes. Choose 2 lines for a short setup, caption, or transition; 4 and 8-line options are also available."],
    ["Does this generate a full song?", "No. It is intentionally focused on a short group of lines. Use the rap song lyrics generator for a complete section plan."],
  ],
};

export default function Page() { return <ToolLanding data={data} />; }
