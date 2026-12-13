import type { Metadata } from "next";
import Link from "next/link";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";

export const metadata: Metadata = {
  title: "Rap Prompt Generator — Copy-Ready Ideas for Bars",
  description: "Free rap prompt generator with copy-ready scenes, moods, styles, and rhyme starters. Pick a prompt, write four bars, then build it into a full verse.",
  alternates: { canonical: "/rap-prompt-generator" },
};

const data: ToolPageData = {
  eyebrow: "Copy-ready prompts · Free",
  title: "Rap Prompt Generator for Blank-Page Sessions",
  description: "Pick a scene, a mood, a style, or a rhyme hint, copy the prompt, and write. Every prompt below gives you a place, a stake, and a direction so the first bar has somewhere to land.",
  mode: "rap",
  compact: true,
  introTitle: "A prompt is a situation, not a topic.",
  // ToolLanding renders intro as paragraph children, which can include an inline link.
  intro: (
    <>
      {"“Write about success” stalls because it has no place in it. The rap prompt topics that actually produce bars start with a corner, a shift, or a session under pressure, then add a mood, a style, and a rhyme hint. Copy one as-is or swap the details for your own blocks—the structure still holds. To turn that scene into an editable draft, "}
      <Link href="/ai-rap-generator">choose the narrator, delivery and hook phrase</Link>.
    </>
  ) as unknown as ToolPageData["intro"],
  points: [
    ["Topic prompts: shrink the rap topic until it can hold bars", "Broad rap topics only write once they shrink. “First week on the job, nobody knows I rap yet.” “Paying off my mom's car, one verse at a time.” “Moving out and leaving the old block behind.” Pick a topic idea from these, then pin a place to it so the bars have somewhere to land."],
    ["Scene prompts: start from a place with stakes", "Copy one and write into it. “Corner cypher outside the barbershop, one speaker, rounds counted on fingers.” “Last bus home after the open mic flopped, demo still in the bag.” “Studio at 2 a.m., producer keeps saying one more take.”"],
    ["Mood prompts: set the temperature first", "The same block reads different at each temperature. “Quiet brag: you already won, so keep the voice low.” “Homesick but thriving—call home after this take.” “Petty but funny: win the argument without naming anyone.”"],
    ["Style prompts: give the delivery a lane", "Bind the flow before you write. “Boom bap, 92 BPM, one take, leave the breath in.” “Trap, triplet flow, ad-libs only on punchlines.” “Drill, sliding 808s, short sentences, no filler words.”"],
    ["Rhyme-hint prompts: constraints beat blank space", "A scheme keeps four bars honest. “End bars 1–4 on -ight: night, right, light, flight.” “One internal rhyme per bar, land the fourth clean.” “Multisyllabic chain: four inches, door hinges, more finished.”"],
  ],
  proof: {
    eyebrow: "Copy-ready prompt stack",
    title: "Take the whole warm-up week.",
    description: "One prompt per session keeps a practice week varied without inventing a premise every time. Write four to eight bars per prompt, perform them once on a beat, then change a single detail—place, weather, or time of day—if a line fights you.",
    briefLabel: "How to run the stack",
    brief: "Pick one line per session. Write four to eight bars. Perform them once before editing. If a prompt stalls, swap one concrete detail instead of dropping it.",
    resultLabel: "Copy a prompt",
    result: "Corner cypher outside the barbershop; one speaker, rounds counted on fingers.\nQuiet brag: you already won, so keep the voice low and let the bars finish it.\nBoom bap, 92 BPM, one take, breath left in.\nEnd bars 1-4 on -ight: night, right, light, flight.\n\nLast bus home after the open mic flopped; demo still in the bag.\nHomesick but thriving; call home after this take.\nTrap, triplet flow, ad-libs only on punchlines.\nOne internal rhyme per bar; land the fourth bar clean.\n\nStudio at 2 a.m.; the producer says one more take.\nPetty but funny; win the argument without naming names.\nDrill, sliding 808s, short sentences, no filler.\nMultisyllabic chain: four inches, door hinges, more finished.",
    notes: ["Scene first, then mood, then style, then rhyme hint.", "Swap one detail when a prompt stalls.", "Four to eight bars per prompt keeps the reps honest."],
  },
  faqs: [
    ["Is the rap prompt generator free?", "Yes. Every prompt on this page is free to copy, and one complete AI-assisted draft per day is free without a card."],
    ["How do I use a rap prompt?", "Copy one line, write four to eight bars from it, then read them out loud on a beat. Treat the prompt as the situation—the bars stay yours."],
    ["Can I turn a prompt into freestyle practice?", "Yes. Take a scene prompt, add two prompt words, and run it through the freestyle rap generator for an editable practice verse."],
    ["What makes a good rap prompt?", "A place, a stake, and a direction. “Morning shift, last train, keep it low” beats “write about success” because the details force real bars."],
    ["Which rap prompt topics work best?", "Topics you can see and time-stamp: first days, last shifts, money in and money out, places you left. Any rap topic turns usable the moment you fix it to one scene and one stake."],
  ],
  links: [
    ["Turn a prompt into a freestyle practice verse", "/freestyle-rap-generator"],
    ["Shape a prompt into 2, 4 or 8 bars", "/rap-line-generator"],
    ["Start from your own story", "/"],
  ],
};

export default function Page() { return <ToolLanding data={data} />; }
