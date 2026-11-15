import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";
import { boundaryAnswer, lyricsThenAudioAnswer } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Rap Song Generator — Make a Complete Rap Song",
  description: "Generate a rap song with a hook, verses, and a layout you choose. Edit the lyrics free, then make a full MP3 for 100 credits.",
  alternates: { canonical: "/rap-song-generator" },
};

const data: ToolPageData = {
  eyebrow: "A complete rap song · Lyrics first",
  title: "Rap Song Generator",
  description: "Plan the hook, the section order, and the energy, then turn the approved lyrics into a full MP3 when you want the song file.",
  mode: "rap",
  studioVariant: "song-structure",
  note: "Lyrics are free · A full MP3 is 100 credits",
  storyPlaceholder: "A full rap song about biking to a dawn shift and racing the bakery lights down the same street…",
  briefNote: "Write one complete rap song, with the chosen section order and a hook that can return. Keep it a rap, with a hook and verses that belong to the same song.",
  introTitle: "A rap song has a shape. A verse is only one piece of it.",
  intro: "This rap song generator is for people who want the whole song: a hook that returns, verses that move the same story, and a file they can play after the words are approved. If you only need one verse, the rap verse generator is the tighter tool. If you only want to plan the lyric sections, the rap song lyrics generator stops at the writing plan. Here, that plan continues to a 100-credit MP3.",
  points: [
    ["Choose the song layout", "Start with the hook, start with a verse, or use a short intro-to-outro shape."],
    ["Give every section one job", "The hook states the line people remember. The verses earn it with details from the same story."],
    ["Render the song after approval", "Edit the full draft first. The MP3 — vocals, beat, and mix — costs 100 Studio Credits."],
  ],
  proof: {
    eyebrow: "One song, not a pile of bars",
    title: "Let the hook come back on purpose.",
    description: "A request to generate a rap, or to make a rap song, needs a repeat and a change. The layout decides where the hook returns. The energy arc decides whether the second verse lifts or settles.",
    briefLabel: "Example song plan",
    brief: "Hook + Verse 1 + Hook + Verse 2 + Hook. High energy throughout. A rap song about biking to a dawn shift while the bakery lights come on. Hook idea: the ovens beat the sunrise.",
    resultLabel: "Example structure",
    result: "[Hook]\nThe ovens beat the sunrise — I was already on the road.\n\n[Verse 1]\nCold handlebars, one red light, the street still half asleep…\n\n[Verse 2]\nSame corner on the way home, the shift still on my sleeves…",
    notes: [
      "The hook is a line that can repeat.",
      "Verse one is the ride in. Verse two is the ride back.",
      "The draft is a song layout, ready to edit before audio.",
    ],
  },
  faqs: [
    ["Can you generate a rap as a full song?", "Yes. Describe the story, choose the section order, and the draft comes back as a rap song with a hook and verses. You edit it, then you can make the MP3."],
    ["Can you make me a rap song from a short idea?", "Yes, when the idea has a scene and a line the hook can repeat. A topic alone produces a thinner song. Add the place, the person, and what changes between the verses."],
    ["Is this only lyrics?", "The first result is lyrics, because the song file uses the words you approve. Audio is the next step on this page. A full MP3 costs 100 Studio Credits."],
    ["How is this different from the rap song lyrics generator?", "That page is the writing plan: hook, section order, and energy. This rap song generator uses the same layout controls and continues to the full MP3 after you approve the lyrics."],
    ["How is this different from the AI rap generator?", "The AI rap generator is for directing the voice of a rap. This page is for building the complete song: layout, hook, verses, then the audio file."],
    ["What if I only need a verse?", "Use the rap verse generator for 8, 16, or 24 bars. This page is the wrong stop when you want a single section."],
    lyricsThenAudioAnswer,
    boundaryAnswer,
  ],
  links: [
    ["AI rap song generator", "/ai-rap-song-generator"],
    ["AI rap generator", "/ai-rap-generator"],
    ["Rap song lyrics", "/rap-song-lyrics-generator"],
    ["Rap verse generator", "/rap-verse-generator"],
    ["Pricing", "/pricing"],
    ["Rap generator home", "/"],
  ],
};

export default function Page() {
  return <ToolLanding data={data} />;
}
