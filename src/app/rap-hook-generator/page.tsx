import type { Metadata } from "next";
import Link from "next/link";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";

export const metadata: Metadata = {
  title: "Rap Hook Generator — Make a Catchy Chorus Free",
  description: "Generate a 2, 4, or 8-line rap hook from your topic and must-use phrase. Control repetition, then edit the chorus line by line.",
  alternates: { canonical: "/rap-hook-generator" },
};

const data: ToolPageData = {
  eyebrow: "Repeatable chorus · Free",
  title: "Rap Hook Generator for Memorable Choruses",
  description: "Build a hook around one phrase listeners can remember. Choose the length and repetition pattern before generating an editable chorus.",
  mode: "rap",
  compact: true,
  studioVariant: "rap-hook",
  introTitle: "A hook repeats the promise of the song.",
  intro: "Start with the phrase, image, or claim the track should return to. The generator uses that anchor to write a chorus-sized section instead of hiding the best idea inside a long verse.",
  points: [
    ["Anchor one phrase", "Give the hook a short line or image that can survive repetition without losing its meaning."],
    ["Choose the chorus size", "Use a 2-line refrain, a 4-line chorus, or a longer 8-line hook."],
    ["Direct the repetition", "Place the anchor at the edges, on alternating lines, or as one final repeated tag."],
  ],
  proof: {
    eyebrow: "One idea people remember",
    title: "Write the repeat before the verses.",
    description: "A clear anchor gives the rest of the song somewhere to return. Keep it short enough to say naturally and specific enough to belong to your story.",
    briefLabel: "Example direction",
    brief: "A four-line confident hook about starting over in a new city. Must-use phrase: new keys, same fire. Repeat the anchor first and last.",
    resultLabel: "Example shape",
    result: "New keys, same fire, let the whole block know,\nFresh name on the mailbox, old drive in the flow,\nEvery blank street turning into somewhere to go—\nNew keys, same fire, let the whole block know.",
    notes: ["The anchor opens and closes the hook.", "The middle lines develop the same promise.", "The section can repeat without extra setup."],
  },
  faqs: [
    ["Is the rap hook generator free?", "Yes. One complete AI-assisted draft is available per day without a payment card."],
    ["What should I enter as the hook phrase?", "Use a short phrase, image, or claim that captures the track's main idea. Avoid copying an existing song lyric."],
    ["Can I make a two-line refrain?", "Yes. Choose the 2-line option for a compact refrain, or use 4 or 8 lines for a larger chorus."],
    ["Can I edit the hook?", "Yes. Every generated line stays editable before you copy or approve it."],
  ],
};

export default function Page() {
  return (
    <ToolLanding data={data}>
      <div className="section-heading home-prompt-link" style={{ padding: "0 24px" }}>
        <p>Ready to build verses around your hook? Give the <Link href="/rap-lyrics-generator">rap lyrics generator</Link> the story behind your chorus and the phrase you want to repeat.</p>
      </div>
    </ToolLanding>
  );
}
