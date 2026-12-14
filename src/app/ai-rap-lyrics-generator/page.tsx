import type { Metadata } from "next";
import Link from "next/link";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";

export const metadata: Metadata = {
  title: "AI Rap Lyrics Generator — Guided Verses and Hooks",
  description: "Use AI to turn your topic, story, tone, and details into editable rap verses and hooks. Keep the good lines and change what misses.",
  alternates: { canonical: "/ai-rap-lyrics-generator" },
};

const data: ToolPageData = {
  eyebrow: "AI-assisted · You stay in control",
  title: "AI Rap Lyrics Generator",
  description: "Direct an AI first draft with your point of view, delivery, real details, and the phrase you want the hook to remember.",
  mode: "rap",
  studioVariant: "guided-ai",
  introTitle: "AI gives you a starting point—not the final word.",
  intro: "A generic topic usually produces generic bars. This page asks for the voice, delivery, hook anchor, people, and moment behind the idea, then gives you an editable first draft to review line by line.",
  points: [
    ["Choose the voice", "Write as I, we, you, or an outside storyteller instead of leaving the perspective to chance."],
    ["Anchor the hook", "Give the draft a phrase or central image to return to when the chorus needs a memorable center."],
    ["Edit before audio", "The result stays editable. Keep the specific lines and replace anything that sounds generic before you approve it."],
  ],
  proof: {
    eyebrow: "Why the brief matters",
    title: "Give the AI details it cannot invent.",
    description: "The model can shape rhythm and structure, but the human detail is what makes a draft belong to your story.",
    briefLabel: "Example direction",
    brief: "A clean, confident rap for friends who moved to different cities but still meet in the same late-night group chat. First-person plural. Conversational delivery. Hook anchor: same jokes, new zip codes.",
    resultLabel: "Example of a specific opening",
    result: "[Verse 1]\nDifferent clocks on the wall, still awake at two,\nOne message hits the thread and the whole room comes through.\n\n[Hook]\nNew zip codes, same jokes, same names in the glow—\nMiles on the map, but the circle won't close.",
    notes: [
      "The shared group chat becomes a concrete scene.",
      "First-person plural keeps the voice inside the friend group.",
      "The hook anchor returns as a repeatable central image.",
    ],
  },
  afterProof: (
    <p>
      A useful brief names the moment, the point of view, and the image the hook should carry. To try that approach with your own story, <Link href="/ai-rap-generator">choose the narrator, delivery and hook phrase</Link> before generating a draft.
    </p>
  ),
  faqs: [
    ["Is the AI rap lyrics generator free?", "Yes. You can create one complete AI-assisted lyric draft per day without a payment card, then edit the words in the browser."],
    ["Does AI write the entire rap?", "It can create a structured first draft from your brief. You remain in control and can edit any section before you approve or copy it."],
    ["Can it copy a specific rapper?", "No. Named-artist imitation is not supported. Describe the mood, energy, structure, and subject instead."],
    ["Does this also cover AI rap lyric generator?", "Yes. The singular and plural versions describe the same AI-assisted lyric-writing task and are served by this page."],
    ["When should I use the AI rap generator instead?", "Use this page to direct a lyric draft. Use the AI rap generator when you want that draft and then a full MP3 for 100 Studio Credits."],
  ],
  links: [
    ["AI rap song generator", "/ai-rap-song-generator"],
    ["Pricing", "/pricing"],
  ],
};

export default function Page() {
  return <ToolLanding data={data} />;
}
