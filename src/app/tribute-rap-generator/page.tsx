import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";
import { boundaryAnswer, lyricsThenAudioAnswer } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Tribute Rap Generator — A Rap for Someone You Know",
  description: "Write a tribute rap from a real relationship, edit every line, and make one MP3 for 100 credits. No artist impersonation or voice cloning.",
  alternates: { canonical: "/tribute-rap-generator" },
};

const data: ToolPageData = {
  eyebrow: "A tribute rap · One specific person",
  title: "Tribute Rap Generator",
  description: "Turn a real gesture into a tribute rap. Edit the lyrics, then make a private MP3 when the thanks sound like the person, not a template.",
  mode: "rap",
  note: "Lyrics are free · One MP3 is 100 credits",
  storyPlaceholder: "A tribute rap for my adult coach Ren, who stayed after practice to fix my timing. Mention the empty gym and the spare water bottle…",
  briefNote: "Write an original tribute rap for the person in the brief. Appreciate a real moment. Do not impersonate them or a famous artist, and do not continue copyrighted lyrics.",
  introTitle: "A tribute rap thanks someone for a moment you can describe.",
  intro: "The homepage already names tributes as a reason to write. This page is that occasion: a rap for a friend, a teammate, a mentor, or a crew, built from something they actually did. It is a rap track, with a hook and verses, then a 100-credit MP3. A birthday rap is the better page when the occasion is a birthday. A friend-group rap is the better page when the joke belongs to the whole hangout.",
  points: [
    ["Describe the gesture", "Staying late, fixing the timing, saving a seat. One act gives the hook a center."],
    ["Keep the voice original", "Write as yourself. Artist impersonation and voice cloning stay off, including when the tribute mentions music they love."],
    ["Render one track for the moment", "Approve the tribute lyrics, then spend 100 Studio Credits on the MP3. The Starter Pack covers that one-track path."],
  ],
  proof: {
    eyebrow: "Thanks with a scene",
    title: "Let the empty room prove the point.",
    description: "A tribute gets thin when it lists virtues. It gets specific when it stays inside one practice, one kitchen, or one ride home, and the hook repeats the gesture.",
    briefLabel: "Example tribute brief",
    brief: "A tribute rap for my adult coach Ren, who stayed after practice to fix my timing. Mention the empty gym and the spare water bottle. Grateful, steady, no imitation of a famous athlete.",
    resultLabel: "Example of a tribute hook",
    result: "[Hook]\nEmpty gym, spare bottle, you stayed for the count.\n\n[Verse]\nThe clock on the wall kept a slower kind of time,\nYou marked the late step and sent me through it twice.",
    notes: [
      "The hook names the gesture.",
      "The verse stays in the gym.",
      "The voice is the writer, not an impersonation.",
    ],
  },
  faqs: [
    ["What is a tribute rap here?", "An original rap that thanks or honors someone you know, using a moment you can describe. You edit the lyrics, then you can make one MP3 for 100 Studio Credits."],
    ["Can I make a tribute in a celebrity's voice?", "No. Voice cloning and artist impersonation are unavailable. Tell the story in your own words and choose a general delivery, such as steady or conversational."],
    ["Can the tribute continue a song they love?", "No. Continuing copyrighted lyrics is unavailable. The draft is new bars about your memory."],
    ["When should I use a birthday rap instead?", "Use the birthday rap generator when the occasion is a birthday. Use this page when the song is thanks, respect, or a send-off for an adult you know."],
    lyricsThenAudioAnswer,
    boundaryAnswer,
  ],
  links: [
    ["Birthday rap", "/birthday-rap-generator"],
    ["Friend-group rap", "/friend-group-rap-generator"],
    ["AI rap generator", "/ai-rap-generator"],
    ["Pricing", "/pricing"],
    ["Rap generator home", "/"],
  ],
};

export default function Page() {
  return <ToolLanding data={data} />;
}
