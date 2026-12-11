import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";
import { lyricsThenAudioAnswer } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Free Rap Lyrics Generator — Verses and Hooks",
  description: "Generate structured rap lyrics from your topic and story, then edit every line before you copy or approve the draft.",
  alternates: { canonical: "/rap-lyrics-generator" },
};

const data: ToolPageData = {
  eyebrow: "Lyrics only · Free",
  title: "Free Rap Lyrics Generator",
  description: "Turn a topic, story, or idea into editable verses and a hook. Keep what sounds true and change what does not.",
  mode: "rap",
  introTitle: "A useful rap lyrics generator needs more than a topic.",
  intro: "This rap lyrics generator takes the story, mood, people, and details you want the lyrics to carry, then returns clear verse and hook sections in the language of your brief. Treat it as a rap text generator first: every line stays editable before anything becomes audio, so the words remain yours.",
  points: [
    ["Build the brief", "Name the moment, audience, mood, and details that should appear in the lyrics."],
    ["Get clear sections", "Start with labeled verses and a hook instead of one wall of text."],
    ["Make it yours", "Edit any line the rap text generator drafts, then copy it or approve the final words when sign-in is enabled."],
  ],
  proof: {
    eyebrow: "From idea to sections",
    title: "Use one true detail as the center of the draft.",
    description: "The generator works best when the brief contains a scene, not just a subject. A place, time, object, or repeated phrase gives the hook and verses something concrete to share.",
    briefLabel: "Example brief",
    brief: "A confident rap about rebuilding an old bike with my brother every Saturday. Mention the red toolbox, scraped knuckles, and the first ride after sunset.",
    resultLabel: "What a structured draft starts with",
    result: "[Verse 1]\nRed box on the concrete, grease across the frame…\n\n[Hook]\nTwo hands on the work, one road with our name…",
    notes: [
      "One scene keeps the verse focused.",
      "Specific objects replace generic motivational language.",
      "The hook carries the relationship, not just the topic.",
    ],
  },
  faqs: [
    ["Is this rap lyrics generator free?", "Yes. One complete AI-assisted lyric draft is available per day without a card."],
    ["Can I use it as a plain rap text generator?", "Yes. The output is editable text: you review, rewrite, and copy the lines before any audio step, so this page works as a rap text generator and a lyric editor in one place."],
    ["What is different from the AI rap lyrics page?", "This page is the quickest general-purpose route. The AI rap lyrics page adds point-of-view, delivery, and hook-anchor controls for a more directed first draft."],
    ["Can I copy the lyrics?", "Yes. Review and edit them first; you remain responsible for how you use the output."],
    ["Do I have to make audio?", "No. This page solves the lyrics task. Audio is optional and remains a separate step after you approve the words."],
    lyricsThenAudioAnswer,
  ],
  links: [
    ["ai rap generator", "/ai-rap-generator"],
    ["AI rap lyrics generator", "/ai-rap-lyrics-generator"],
    ["Rap song generator", "/rap-song-generator"],
  ],
};

export default function Page() {
  return <ToolLanding data={data} />;
}
