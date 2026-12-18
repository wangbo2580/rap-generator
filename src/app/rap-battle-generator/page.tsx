import { BattleExample } from "@/components/sections/WritingExamples";
import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";

export const metadata: Metadata = {
  title: { absolute: "Rap Battle Generator | Write Both Sides in 1 or 2 Rounds" },
  description: "Trade rhyming lines between two fictional rivals or consenting adults. Edit the opening boast and the comeback, then go a second round.",
  alternates: { canonical: "/rap-battle-generator" },
};

const data: ToolPageData = {
  eyebrow: "Two voices · Clear rounds · Free",
  title: "Rap Battle Generator",
  description: "Trade rhyming lines between two fictional rivals or consenting adults. Edit the opening boast and the comeback, then go a second round.",
  cta: "Set up my battle",
  mode: "diss",
  starter: <BattleExample />,
  studioVariant: "rap-battle",
  introTitle: "How to make a comeback land",
  intro: "Give both voices a harmless angle and let the second turn answer what the first one actually said. The result stays structured by speaker and round, with the same safety boundaries as the diss generator.",
  points: [
    ["Name both voices", "Use nicknames or fictional characters and make consent clear when real adults are involved."],
    ["Choose the rounds", "Generate one exchange or two short rounds each instead of an unstructured wall of lines."],
    ["Make the reply respond", "Choose a witty comeback, competitive rebuttal, or playful reversal for the answering voice."],
  ],
  links: [
    ["Want one voice and a hook? Write a diss track", "/diss-track-generator"],
    ["Practice your delivery with a freestyle drill", "/freestyle-rap-generator"],
    ["Need the final bar to hit harder? Try the rap punchline generator", "/rap-punchline-generator"],
  ],
  faqs: [
    ["Is the rap battle generator free?", "Yes. One complete AI-assisted lyric draft is available per day without a card."],
    ["Does it write both sides?", "Yes. It creates clearly labeled turns for the opening voice and the responder."],
    ["Can I use real people?", "Only for consensual, playful exchanges between adults. Threats, hate, harassment, doxxing, and attacks on sensitive or private traits are blocked."],
    ["How is this different from the diss track generator?", "The diss generator writes one directed track. This page structures a call-and-response exchange with one or two rounds for each side."],
  ],
};

export default function Page() { return <ToolLanding data={data} />; }
