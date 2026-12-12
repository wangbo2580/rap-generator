import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";

export const metadata: Metadata = {
  title: "Rap Battle Generator — Write Both Sides of a Battle",
  description: "Generate a two-sided rap battle with labeled turns, one or two rounds, and a chosen comeback style. Keep it fictional or consensual and edit every line.",
  alternates: { canonical: "/rap-battle-generator" },
};

const data: ToolPageData = {
  eyebrow: "Two voices · Clear rounds · Free",
  title: "Rap Battle Generator With Two-Sided Replies",
  description: "Set up two fictional or consenting battlers, choose the number of rounds, and generate labeled attacks and comebacks you can edit.",
  mode: "diss",
  studioVariant: "rap-battle",
  introTitle: "A battle needs a reply, not a one-sided insult list.",
  intro: "Give both voices a harmless angle and let the second turn answer what the first one actually said. The result stays structured by speaker and round, with the same safety boundaries as the diss generator.",
  points: [
    ["Name both voices", "Use nicknames or fictional characters and make consent clear when real adults are involved."],
    ["Choose the rounds", "Generate one exchange or two short rounds each instead of an unstructured wall of lines."],
    ["Make the reply respond", "Choose a witty comeback, competitive rebuttal, or playful reversal for the answering voice."],
  ],
  proof: {
    eyebrow: "Call and response",
    title: "Let the second battler flip the first angle.",
    description: "The exchange becomes a battle when each side answers the last claim. Use a harmless shared habit, then explicitly exclude identity, appearance, family, money, and private life.",
    briefLabel: "Example battle setup",
    brief: "Fictional kitchen battle: Microwave Max brags about speed; Slow-Cook Sam answers with flavor. Two short rounds each. Playful reversal, clean language.",
    resultLabel: "Example structure",
    result: "[Round 1 — Microwave Max]\nQuick with the heat…\n\n[Round 1 — Slow-Cook Sam]\nFast is not a flex when the middle stays cold…",
    notes: ["Each voice has a distinct argument.", "The reply addresses the previous claim.", "Fictional characters keep the exercise clearly playful."],
  },
  links: [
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
