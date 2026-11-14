import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";

export const metadata: Metadata = {
  title: "Rap Song Lyrics Generator — Hooks, Verses and Structure",
  description: "Turn an idea into structured rap song lyrics with a hook and verses. Edit the words first, then decide whether you want to make audio.",
  alternates: { canonical: "/rap-song-lyrics-generator" },
};

const data: ToolPageData = {
  eyebrow: "From an idea to a full lyric structure",
  title: "Rap Song Lyrics Generator",
  description: "Plan the hook, section order, and energy arc before generating a complete, editable rap song draft.",
  mode: "rap",
  studioVariant: "song-structure",
  introTitle: "A rap song needs sections that belong together.",
  intro: "A collection of bars is not automatically a song. This page starts with the repeatable hook, decides where it returns, and gives the verses one shared direction so the draft develops instead of wandering.",
  points: [
    ["Choose the section order", "Start hook-first, verse-first, or use a shorter intro-to-outro shape."],
    ["Set the energy arc", "Build toward confidence, stay high-energy, or finish on a more reflective turn."],
    ["Approve lyrics before audio", "Edit the complete lyric draft first. Making a playable song remains an optional next step."],
  ],
  proof: {
    eyebrow: "Structure before filler",
    title: "Make every section serve the same song.",
    description: "The hook states the promise. The verses earn it with details. Choosing the section order and energy arc up front gives the draft a job to do from the first line to the outro.",
    briefLabel: "Example song plan",
    brief: "Hook + Verse 1 + Hook + Verse 2 + Hook. Start reflective and build to confident. The story is a first open-mic night after months of practicing alone. Hook idea: the room finally heard me.",
    resultLabel: "Example structure",
    result: "[Hook]\nThe room finally heard me—I was done staying low.\n\n[Verse 1]\nPractice after midnight, one lamp, one take…\n\n[Verse 2]\nNow the same quiet lines hit the front of the stage…",
    notes: [
      "The hook states one memorable promise.",
      "Verse one establishes the private starting point.",
      "Verse two pays off the move from practice to performance.",
    ],
  },
  faqs: [
    ["Does this generate a finished audio song?", "This page generates and edits rap song lyrics. Audio is optional and remains a separate step after you approve the words."],
    ["Can I edit only the hook?", "Yes. The generated draft is editable, so you can keep the verses and change only the hook before approval."],
    ["Is the rap song lyrics generator free?", "Yes. One complete AI-assisted lyric draft is available per day without a payment card."],
    ["Does this also cover rap song lyric generator?", "Yes. The singular and plural versions describe the same song-lyrics task and are served by this page."],
    ["When should I use the rap song generator instead?", "Use this page to plan the lyric structure. Use the rap song generator when the goal is a complete song file after you approve those lyrics."],
  ],
  links: [
    ["Rap song generator", "/rap-song-generator"],
    ["AI rap song generator", "/ai-rap-song-generator"],
    ["Rap verse generator", "/rap-verse-generator"],
    ["Pricing", "/pricing"],
  ],
};

export default function Page() {
  return <ToolLanding data={data} />;
}
