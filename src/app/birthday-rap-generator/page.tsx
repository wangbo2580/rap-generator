import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";
import { boundaryAnswer, lyricsThenAudioAnswer } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Birthday Rap Generator — A Rap Track for the Day",
  description: "Write a birthday rap from real memories, edit the lyrics free, and make one MP3 for 100 credits. This is a rap track, built for an adult's day.",
  alternates: { canonical: "/birthday-rap-generator" },
};

const data: ToolPageData = {
  eyebrow: "One birthday rap · Lyrics first",
  title: "Birthday Rap Generator",
  description: "Turn a specific memory into a birthday rap with a hook and verses. Approve the words, then make one MP3 for the party, the group chat, or the toast.",
  mode: "rap",
  note: "Lyrics are free · One MP3 is 100 credits",
  storyPlaceholder: "A birthday rap for my adult friend Nia: Sunday pancakes, the blue spatula, and the card game she still loses…",
  briefNote: "Write a birthday rap for an adult, using the memories in the brief. Include a hook and verses. Keep it a rap track.",
  introTitle: "A birthday rap needs a memory, not a greeting-card chorus.",
  intro: "This page writes a birthday rap: bars about a person you know, a hook they would recognize, and a full MP3 after you approve the lyrics. It fits the one-track path on the Starter Pack — $4.99 once, 600 credits, about 6 tracks, valid for 12 months — because one event track costs 100 credits. Use a tribute rap when the song is thanks rather than a birthday, and a friend-group rap when the whole hangout is the subject.",
  points: [
    ["Name the adult and the memory", "A pancake ritual, a running joke, or a trip beats a list of generic wishes."],
    ["Set the off-limits list", "Leave out family stress, work problems, and anything the person would not want played out loud."],
    ["Make one track for the event", "Edit the birthday rap, then render the MP3. One song is 100 Studio Credits."],
  ],
  proof: {
    eyebrow: "A day they would recognize",
    title: "Put one object from their year in the hook.",
    description: "The rap lands when the room can tell who it is for in the first few lines. Ask for a scene you were part of, and keep the language fit for the people who will hear it.",
    briefLabel: "Example birthday brief",
    brief: "A birthday rap for my adult friend Nia, who hosts Sunday pancakes and still loses the same card game. Mention the blue spatula. Keep family stress and work off-limits. Playful and warm.",
    resultLabel: "Example of a birthday hook",
    result: "[Hook]\nSunday stack, blue spatula, one more year in the room.\n\n[Verse]\nShe deals the cards like the week can wait,\nthen laughs when the playlist gives her away.",
    notes: [
      "The hook names a ritual, not a generic wish.",
      "The person is an adult friend.",
      "The draft is a rap the host can edit before the party.",
    ],
  },
  faqs: [
    ["What does this birthday rap generator make?", "It makes a birthday rap: original lyrics with a hook and verses about a person and a memory, then an optional MP3. The service is for people 18 or older, so write it for an adult."],
    ["Is this a sung happy-birthday greeting?", "This page writes a rap track for a birthday. A sung greeting, a jingle, or a non-rap birthday song is a different product and is outside this site."],
    ["How much is one birthday track?", "The lyrics are inside the free daily project. The MP3 is 100 Studio Credits. The Starter Pack is $4.99 once for 600 credits, about 6 tracks, valid for 12 months, which covers one event track and a few alternates."],
    ["Can I mention a famous artist in the birthday rap?", "You can mention that someone likes a style of music. Impersonating an artist, cloning a voice, or continuing that artist's lyrics is unavailable."],
    lyricsThenAudioAnswer,
    boundaryAnswer,
  ],
  links: [
    ["Tribute rap", "/tribute-rap-generator"],
    ["Friend-group rap", "/friend-group-rap-generator"],
    ["Rap song generator", "/rap-song-generator"],
    ["AI rap song generator", "/ai-rap-song-generator"],
    ["Pricing", "/pricing"],
    ["Rap generator home", "/"],
  ],
};

export default function Page() {
  return <ToolLanding data={data} />;
}
