import { SongStarter } from "@/components/sections/SongStarter";
import styles from "@/components/sections/song.module.css";
import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";
import { boundaryAnswer, lyricsThenAudioAnswer } from "@/lib/plans";

export const metadata: Metadata = {
  title: { absolute: "AI Rap Song Generator | Turn Your Lyrics into a Song" },
  description: "Paste your lyrics, review each line and choose a beat. Hear a real sample for free before creating a paid rap MP3 with AI vocals.",
  alternates: { canonical: "/ai-rap-song-generator" },
};

const data: ToolPageData = {
  eyebrow: "Your text in · A rap song out",
  title: "AI Rap Song Generator",
  description: "Paste your own lyrics and choose a beat. Review every line for free before you make an MP3 with AI vocals.",
  studioFirst: { className: styles.page, example: null },
  starter: <SongStarter own />,
  mode: "rap",
  studioVariant: "text-to-rap-song",
  note: "Lyric draft is free · The song file is 100 credits",
  storyPlaceholder: "Paste the notes or lines you want turned into a rap song. Example: Moved the plant to the fire escape. It lived. I started leaving the window open.",
  briefNote: "The listener is asking for a finished rap song from text they supply. Keep the result original, and leave room for them to edit before audio.",
  introTitle: "Which words should stay exactly as you wrote them?",
  intro: "If the lyrics are finished, choose I have lyrics. Review opens your text in an editor without asking AI to rewrite it. For a rough idea, switch to AI writes a draft and choose how much of your wording to keep. Read the result aloud before you approve it.",
  points: [
    ["Mark the sections", "Put [Verse] or [Hook] on its own line. Break long sentences where you would take a breath."],
    ["Check your words", "Read names and unusual spellings aloud. The vocal model can vary pronunciation, timing and repetition even with approved lyrics."],
    ["Match a beat", "Try a slower feel for a wordy verse or trap for a tight repeated phrase. A new audio render uses another 100 credits."],
  ],
  proof: {
    eyebrow: "Text becomes a song",
    title: "A short note can carry a whole track.",
    description: "The useful input is concrete and yours. The generator treats it as source material for original bars. It does not extend a copyrighted song, even if the note reminds you of one.",
    briefLabel: "Example source text",
    brief: "Moved the plant to the fire escape. It lived. I started leaving the window open. Use the text as the story and write original bars. Hook, two verses, hook. Build from reflective to confident.",
    resultLabel: "Example of the song shape",
    result: "[Hook]\nWindow open, plant on the rail — the room learned the weather.\n\n[Verse 1]\nI carried the pot past the desk and the unpaid mail…\n\n[Verse 2]\nNow the same window stays cracked when I get home…",
    notes: [
      "The source note supplies the image.",
      "The bars are new lines, not a copied lyric.",
      "The layout is a full song the listener can approve.",
    ],
  },
  faqs: [
    ["Will you rewrite my finished lyrics?", "The I have lyrics option keeps the words you submit for review. You can edit them before approval. Singing and rap delivery can still change how a phrase sounds."],
    ["Is there a free AI rap song generator?", "The lyric draft is free: 1 complete lyric project per day and 5 verse rewrites per day. The rap song MP3 costs 100 Studio Credits."],
    ["Is this a text to rap song generator?", "Yes. Use your finished lyrics as written, or choose AI writes a draft to turn rough notes into verses and a hook."],
    ["How is this different from the rap song generator?", "The rap song generator starts from an idea and a song plan. This page starts from text you already have — notes, a story, or your own lines — and turns that text into the rap song."],
    ["How is this different from the AI rap generator?", "The AI rap generator directs the voice of a rap with point of view, delivery, and a hook phrase. This page is for a complete song built from source text, with an optional MP3 after review."],
    ["Can I paste lyrics from a song I do not own?", "Paste only text you have the right to use. The tool writes original bars from your idea. Continuing copyrighted lyrics is unavailable."],
    ["Which plan fits one song?", "One MP3 is 100 credits. The Starter Pack is $4.99 once for 600 credits, about 6 tracks, valid for 12 months. Pro is $8.99 per month for 1,200 credits, about 12 tracks, and those monthly credits do not roll over."],
    lyricsThenAudioAnswer,
    boundaryAnswer,
  ],
  links: [
    ["Listen to original rap examples", "/examples"],
    ["Practice the flow with timed words", "/freestyle-rap-generator"],
    ["Rap song generator", "/rap-song-generator"],
    ["AI rap generator", "/ai-rap-generator"],
    ["Rap song lyrics", "/rap-song-lyrics-generator"],
    ["Pricing", "/pricing"],
    ["Birthday rap", "/birthday-rap-generator"],
    ["Rap generator home", "/"],
  ],
};

export default function Page() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: data.title,
    url: "https://rapgenerator.tools/ai-rap-song-generator",
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any",
    description: data.description,
    featureList: data.points.map(([feature]) => feature),
  };
  return <ToolLanding data={data}><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} /></ToolLanding>;
}
