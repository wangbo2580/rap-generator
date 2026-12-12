import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";

export const metadata: Metadata = {
  title: "Freestyle Rap Generator — Practice With Prompt Words",
  description: "Generate an 8, 16, or 24-bar freestyle practice draft from your topic and prompt words. Choose rhyme difficulty and edit the result.",
  alternates: { canonical: "/freestyle-rap-generator" },
};

const data: ToolPageData = {
  eyebrow: "Prompt-word practice · Free",
  title: "Freestyle Rap Generator for Practice",
  description: "Turn a topic and a few prompt words into an editable freestyle practice verse. Choose the length and rhyme difficulty before you start.",
  mode: "rap",
  studioVariant: "freestyle",
  introTitle: "Use the draft as a practice lane, not a script you must keep.",
  intro: "Prompt words force new connections and make each practice round concrete. Read the generated route once, then swap words, change the order, or improvise away from it over your own beat.",
  points: [
    ["Add prompt words", "Enter a few unrelated objects, places, or actions that the verse must connect naturally."],
    ["Choose the difficulty", "Start approachable, add internal rhymes, or practice denser multisyllabic patterns."],
    ["Revise out loud", "Treat the output as scaffolding: change any line that feels awkward in your own cadence."],
  ],
  proof: {
    eyebrow: "A route through random words",
    title: "Practice connection, not memorization.",
    description: "The useful challenge is moving between the prompt words without sounding like a list. A scene and an emotional direction help the transitions feel earned.",
    briefLabel: "Example practice setup",
    brief: "Sixteen bars about finishing a night shift and deciding to keep creating. Prompt words: receipt, subway, sunrise, second chance. Intermediate internal rhymes.",
    resultLabel: "How to use the result",
    result: "Round 1: read the draft on beat.\nRound 2: replace every second rhyme.\nRound 3: keep only the prompt words and freestyle the connections.",
    notes: ["Prompt words create a repeatable exercise.", "Difficulty changes the rhyme density.", "The editable draft supports multiple practice rounds."],
  },
  links: [
    ["Need prompts? Try the rap prompt generator", "/rap-prompt-generator"],
    ["Need a sharper closing line? Try the rap punchline generator", "/rap-punchline-generator"],
    ["Want bars you can keep? Try the bars generator", "/bars-generator"],
  ],
  faqs: [
    ["Is the freestyle rap generator free?", "Yes. One complete AI-assisted practice draft is available per day without a card."],
    ["Does it include a freestyle timer?", "No. This tool creates an editable prompt-word verse. Use your preferred beat or timer while practicing it."],
    ["How many prompt words should I add?", "Three to six concrete words is a useful starting range. Too many can make a short verse feel forced."],
    ["Can beginners use it?", "Yes. Choose approachable rhymes and 8 bars, then increase the length or rhyme density as the exercise becomes easier."],
  ],
};

export default function Page() { return <ToolLanding data={data} />; }
