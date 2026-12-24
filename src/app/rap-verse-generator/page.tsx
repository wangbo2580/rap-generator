import { VerseWorkshop } from "@/components/sections/StoryBars";
import type { Metadata } from "next";
import Link from "next/link";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";

export const metadata: Metadata = {
  title: "Rap Verse Generator — Write 8, 16 or 24 Bars",
  description: "Write the same scene from two perspectives. Compare eight bars, edit your favorite or generate an 8, 16 or 24-bar verse with rhyme and flow controls.",
  alternates: { canonical: "/rap-verse-generator" },
};

const data: ToolPageData = {
  eyebrow: "One complete verse · Free",
  title: "Rap Verse Generator With Bar and Rhyme Controls",
  description: "Compare your story with a friend’s view in eight editable bars. Or choose rhyme and flow for an 8, 16 or 24-bar AI draft.",
  mode: "rap",
  exercise: <VerseWorkshop />,
  studioVariant: "rap-verse",
  introTitle: "A verse should move, not circle the same thought.",
  intro: "Give the draft a starting scene, a change, and a destination. The selected bar count creates enough room for that progression while the rhyme and flow controls keep the voice consistent.",
  points: [
    ["Choose the bar count", "Use 8 bars for a compact section, 16 for a standard verse, or 24 for a longer story."],
    ["Set the rhyme scheme", "Pick clear couplets, alternating end rhymes, or denser internal and multisyllabic rhymes."],
    ["Direct the flow", "Choose conversational, punchy, melodic, or steady delivery without imitating a named artist."],
  ],
  proof: {
    eyebrow: "Progression across the verse",
    title: "Move from scene to meaning.",
    description: "A verse feels complete when the details build toward a turn. Describe what changed between the opening and final bar instead of repeating the topic in different words.",
    briefLabel: "Example direction",
    brief: "Sixteen bars about practicing alone before a first open mic. Start with the empty room and end at the microphone. Conversational flow with internal rhymes.",
    resultLabel: "Example progression",
    result: "[Bars 1–4] The private practice scene\n[Bars 5–8] Doubt and repetition\n[Bars 9–12] Walking into the venue\n[Bars 13–16] The first line at the microphone",
    notes: ["The opening and ending are different moments.", "The bar count controls pacing.", "The rhyme direction supports the voice rather than replacing the story."],
  },
  afterProof: (
    <div className="section-heading home-prompt-link" style={{ padding: "0 24px" }}>
      <p>Eight bars fit four rhyming couplets. Try it: <Link href="/bars-generator">write 8 bars from four cue words</Link>.</p>
      <p>If two bars make the same point, <Link href="/rap-line-generator">rewrite a single rap line</Link> to move the scene forward. Read it aloud with the bars on either side to check the flow.</p>
    </div>
  ),
  faqs: [
    ["Is the rap verse generator free?", "Yes. One complete AI-assisted lyric draft is available per day without a card."],
    ["How long is a rap verse?", "A verse can vary, but 8, 16, and 24 bars are useful planning lengths. Choose the space your idea actually needs."],
    ["Can I choose a rhyme scheme?", "Yes. The tool offers couplets, alternating rhyme, and a denser internal-rhyme direction."],
    ["Can it imitate a specific rapper's flow?", "No. Choose general delivery qualities such as punchy, melodic, or conversational instead of a named artist."],
  ],
};

export default function Page() {
  return (
    <ToolLanding data={data}>
      <div className="section-heading home-prompt-link" style={{ padding: "0 24px" }}>
        <p>Want a hook to go with your verse? Use the <Link href="/rap-lyrics-generator">rap lyrics generator</Link> to draft both sections from the same scene.</p>
      </div>
    </ToolLanding>
  );
}
