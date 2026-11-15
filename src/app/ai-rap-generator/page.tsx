import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";
import { boundaryAnswer, lyricsThenAudioAnswer } from "@/lib/plans";

export const metadata: Metadata = {
  title: "AI Rap Generator — Write a Rap, Then Make the MP3",
  description: "Use this AI rap generator to turn your story into an editable rap. The lyric draft is free each day. A full MP3 costs 100 credits.",
  alternates: { canonical: "/ai-rap-generator" },
};

const data: ToolPageData = {
  eyebrow: "Free lyric draft · Full MP3 is 100 credits",
  title: "AI Rap Generator",
  description: "Direct the AI with your point of view, delivery, and hook phrase. Edit the rap, then spend credits only when you want the full MP3.",
  mode: "rap",
  studioVariant: "guided-ai",
  note: "Lyrics are free · A full MP3 is 100 credits",
  storyPlaceholder: "A first-person rap about fixing a leaky kitchen tap at midnight until the room finally goes quiet…",
  briefNote: "Write one original rap with a hook and verses. The listener will edit it before any audio. Do not imitate a named artist or continue copyrighted lyrics.",
  introTitle: "An AI rap starts from details you actually have.",
  intro: "An AI rap generator on this site writes an editable rap from your brief. A rap AI generator is the same task: you choose the voice and the hook, keep the lines that sound true, and approve the words before audio. The homepage stays the general rap generator. This page is the path for people who want to use AI to make that rap and then decide on the MP3.",
  points: [
    ["Direct the draft", "Set the point of view, the delivery, and one phrase the hook should carry."],
    ["Keep the free lyric project", "One complete lyric project per day includes the verses and hook. You edit the draft in the browser."],
    ["Add the MP3 when the words are ready", "A full track is 100 Studio Credits. The file stays private until you choose to share it."],
  ],
  proof: {
    eyebrow: "Direction the model cannot invent",
    title: "Give the AI one scene and one hook phrase.",
    description: "The draft gets specific when the brief names a place, a time, and the line the hook should return to. The AI can shape the bars. It cannot know which detail is yours.",
    briefLabel: "Example direction",
    brief: "First person. Conversational delivery. A rap about fixing a leaky kitchen tap at midnight. Hook anchor: the drip finally quit. Leave neighbors and money out of it.",
    resultLabel: "Example of a directed opening",
    result: "[Hook]\nThe drip finally quit — the kitchen went still.\n\n[Verse]\nWrench on the counter, towel on the floor,\nOne slow turn, then the quiet I came looking for.",
    notes: [
      "The hook uses the phrase from the brief.",
      "The verse stays inside one room and one task.",
      "The draft stays editable before any audio.",
    ],
  },
  faqs: [
    ["Is the AI rap generator free?", "The lyric draft is free: 1 complete lyric project per day and 5 verse rewrites per day, with no payment card. The MP3 is the paid step. A full render costs 100 Studio Credits."],
    ["What does a rap AI generator do here?", "It takes your story, point of view, delivery, and hook phrase, then writes an original rap you can edit. After you approve the lyrics, you can render a full MP3."],
    ["How is this different from the AI rap lyrics page?", "The AI rap lyrics page is the writing workshop for verses and hooks. This AI rap generator keeps that guided draft and makes the next step explicit: approve the words, then spend 100 credits for the full MP3."],
    ["How is this different from the rap song generator?", "Use this page when you want to direct how the AI writes the rap. Use the rap song generator when you already know you want a complete song layout, from hook through verses, before the MP3."],
    ["Can it copy a rapper or a famous song?", "No. Named-artist imitation, voice cloning, and continuing copyrighted lyrics are unavailable. Describe the mood, the scene, and the structure instead."],
    lyricsThenAudioAnswer,
    boundaryAnswer,
  ],
  links: [
    ["Rap song generator", "/rap-song-generator"],
    ["AI rap song generator", "/ai-rap-song-generator"],
    ["AI rap lyrics", "/ai-rap-lyrics-generator"],
    ["Pricing", "/pricing"],
    ["Rap generator home", "/"],
  ],
};

export default function Page() {
  return <ToolLanding data={data} />;
}
