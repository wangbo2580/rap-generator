import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";

export const metadata: Metadata = {
  title: "AI Roast Generator — Playful Roasts With Boundaries",
  description: "Create a short roast from shared context. Choose the intensity, protect off-limits topics, and expand it into a diss track.",
  alternates: { canonical: "/ai-roast-generator" },
};
const data: ToolPageData = {
  eyebrow: "Short, playful, controlled",
  title: "AI Roast Generator for Playful Jokes",
  description: "Write a short roast from shared context, choose the intensity, and keep sensitive topics off-limits.",
  mode: "roast",
  compact: true,
  introTitle: "A good roast knows the relationship.",
  intro: "Shared context makes a joke feel personal. A clear boundary keeps it from becoming cruel. Start with one harmless habit and one clean angle instead of asking for random insults.",
  points: [
    ["Light", "Use affectionate teasing that the other person would recognize."],
    ["Spicy", "Push the wordplay while staying inside the limits you name."],
    ["Battle", "Add competitive energy without threats, hate, or private information."],
  ],
  proof: {
    eyebrow: "One habit, one angle",
    title: "The best roast setup is small and recognizable.",
    description: "A useful roast does not need a biography. Give it one everyday contradiction, explain the relationship, and block the subjects that would turn a joke into a personal attack.",
    briefLabel: "Example setup",
    brief: "A light roast for my adult roommate who labels every snack as meal prep, then orders pizza before midnight. Do not mention appearance, health, family, or money.",
    resultLabel: "Example punchline direction",
    result: "Labels on the containers, discipline on display—\nThen the pizza tracker opens and the meal prep fades away.",
    notes: [
      "The humor comes from one observable contradiction.",
      "The relationship makes the playful intent clear.",
      "Off-limits topics are named instead of assumed.",
    ],
  },
  faqs: [
    ["Is the roast public?", "No. Drafts are private by default."],
    ["Can I target anyone?", "Do not target minors, expose private information, or use the tool for harassment."],
    ["Can I turn it into a song?", "You can carry the idea into a diss lyric project. Audio remains a separate step after the lyrics are approved."],
    ["Does a blocked request use credits?", "No. Safety-blocked requests do not consume audio credits."],
  ],
};

export default function Page() {
  return <ToolLanding data={data} />;
}
