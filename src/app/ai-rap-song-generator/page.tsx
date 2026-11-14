import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";
import { boundaryAnswer, lyricsThenAudioAnswer } from "@/lib/plans";

export const metadata: Metadata = {
  title: "AI Rap Song Generator — Your Text to a Full Rap Song",
  description: "Turn your text into an AI rap song. Edit the original lyrics free, then create the full MP3 for 100 Studio Credits.",
  alternates: { canonical: "/ai-rap-song-generator" },
};

const data: ToolPageData = {
  eyebrow: "Your text in · A rap song out",
  title: "AI Rap Song Generator",
  description: "Paste the notes, story, or lines you already wrote. The AI turns that text into an original rap song you edit before the MP3.",
  mode: "rap",
  studioVariant: "text-to-rap-song",
  note: "Lyric draft is free · The song file is 100 credits",
  storyPlaceholder: "Paste the notes or lines you want turned into a rap song. Example: Moved the plant to the fire escape. It lived. I started leaving the window open.",
  briefNote: "The listener is asking for a finished rap song from text they supply. Keep the result original, and leave room for them to edit before audio.",
  introTitle: "Bring the text. Leave with a rap song you can still edit.",
  intro: "An AI rap song generator is the paid-intent path on this site: you already have words, notes, or a story, and you want them shaped into one rap song, then into an MP3. A text to rap song generator is that same job. The lyric draft is the free step. The full song file costs 100 Studio Credits. One event track fits the $4.99 Starter Pack, which holds 600 credits, about 6 tracks, for 12 months.",
  points: [
    ["Start from text you already have", "Paste a story, a note, or lines you wrote. Say whether those words are story material, phrases to keep, or section notes."],
    ["Get one song, not a loose verse", "Choose the layout and energy so the hook and verses belong together."],
    ["Pay for the file, not the draft", "Approve the lyrics first. The MP3 is 100 credits. Pro is $8.99 a month when you need about 12 tracks and can use the credits in that month."],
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
    ["Is there a free AI rap song generator?", "The lyric draft is free: 1 complete lyric project per day and 5 verse rewrites per day. The rap song MP3 costs 100 Studio Credits."],
    ["Is this a text to rap song generator?", "Yes. Paste your text, choose how the AI may use it, and the result is an original rap song with the layout you picked. You edit that draft before audio."],
    ["How is this different from the rap song generator?", "The rap song generator starts from an idea and a song plan. This page starts from text you already have — notes, a story, or your own lines — and turns that text into the rap song."],
    ["How is this different from the AI rap generator?", "The AI rap generator directs the voice of a rap with point of view, delivery, and a hook phrase. This page is for a complete song built from source text, with the MP3 as the clear next purchase."],
    ["Can I paste lyrics from a song I do not own?", "Paste only text you have the right to use. The tool writes original bars from your idea. Continuing copyrighted lyrics is unavailable."],
    ["Which plan fits one song?", "One MP3 is 100 credits. The Starter Pack is $4.99 once for 600 credits, about 6 tracks, valid for 12 months. Pro is $8.99 per month for 1,200 credits, about 12 tracks, and those monthly credits do not roll over."],
    lyricsThenAudioAnswer,
    boundaryAnswer,
  ],
  links: [
    ["Rap song generator", "/rap-song-generator"],
    ["AI rap generator", "/ai-rap-generator"],
    ["Rap song lyrics", "/rap-song-lyrics-generator"],
    ["Pricing", "/pricing"],
    ["Birthday rap", "/birthday-rap-generator"],
    ["Rap generator home", "/"],
  ],
};

export default function Page() {
  return <ToolLanding data={data} />;
}
