import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";
import { boundaryAnswer, lyricsThenAudioAnswer } from "@/lib/plans";
import { RapExample } from "./RapExample";
import { rapExample, rapExampleBriefNote } from "./rap-example";
import styles from "./rap-generator.module.css";

export const metadata: Metadata = {
  title: "AI Rap Generator — Write a Rap, Then Make the MP3",
  description: "Use this AI rap generator to turn your story into editable verses and a chorus. Choose the delivery and hook phrase, then decide whether to make an MP3.",
  alternates: { canonical: "/ai-rap-generator" },
};

const { verified, scene } = rapExample;

const data: ToolPageData = {
  eyebrow: "Free lyric draft · Optional MP3",
  title: "AI Rap Generator",
  description: "Tell your story in a few lines.",
  mode: "rap",
  studioVariant: "guided-ai",
  storyPlaceholder: "At midnight I kneel on a towel to fix the leaky kitchen faucet…",
  briefNote: rapExampleBriefNote,
  studioFirst: {
    className: styles.page,
    example: <RapExample />,
    refill: verified ? {
      values: { ...verified.refill, story: scene.story },
      label: "Load the example in the generator",
      hint: "Use the example settings with your own story. You can replace the story and hook phrase before generating anything.",
    } : undefined,
  },
  introTitle: "An AI rap starts from details you actually have.",
  intro: "Give the AI a place, an action and a moment you remember. The words you choose for the hook can be as simple as what you said when it was over. Keep the lines that sound true and edit the rest before you decide on audio.",
  points: [
    ["Direct the draft", "Under Direct the AI draft, choose who tells the story and how to deliver it. Put the words you want in the chorus in Hook anchor or must-use phrase."],
    ["Keep the free lyric project", "Edit the verses and chorus in your browser. If the voice sounds wrong, check the pronouns. If the hook loses your phrase, move it to the opening or closing line."],
    ["Add the MP3 when the words are ready", "Approve the lyrics before spending Studio Credits on audio. The file stays private until you choose to share it."],
  ],
  faqs: [
    ["Is the AI rap generator free?", "Yes. You can write a free lyric draft without a payment card and edit it in your browser. Creating an MP3 is a separate, paid step."],
    ["What does a rap AI generator do here?", "It takes your story, point of view, delivery, and hook phrase, then writes an original rap you can edit. After you approve the lyrics, you can render a full MP3."],
    ["How is this different from the AI rap lyrics page?", "The AI rap lyrics page is a writing workshop for verses and hooks. This AI rap generator keeps the guided draft and lets you move from approved words to a full MP3."],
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
