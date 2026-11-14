import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";
import { boundaryAnswer, lyricsThenAudioAnswer } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Friend-Group Rap Generator — A Rap for the Hangout",
  description: "Write a friend-group rap for a hangout, gaming night, trip, or group joke. Edit the lyrics free, then make one MP3 for 100 credits.",
  alternates: { canonical: "/friend-group-rap-generator" },
};

const data: ToolPageData = {
  eyebrow: "Friend-group tracks · One hangout",
  title: "Friend-Group Rap Generator",
  description: "Turn a gaming night, a trip, or a group joke into a rap your people will recognize. Edit the bars, then make one MP3 for the hangout.",
  mode: "rap",
  note: "Lyrics are free · One MP3 is 100 credits",
  storyPlaceholder: "A friend-group rap for a Thursday gaming night: the same noodles, the paused match, and the argument about whose turn it was…",
  briefNote: "Write a friend-group rap for a hangout, gaming night, trip, or group joke. Keep it playful, inside the off-limits list, and shaped as a rap with a hook and verses.",
  introTitle: "A friends' hangout already has the details a rap needs.",
  intro: "Friend-group tracks on this site bring birthdays, gaming nights, trips, and inside jokes into the bars. This page is the hangout version: one rap for the people in the room, then one MP3. The pricing line for the Starter Pack is the same path — one track, an event, or a group joke — at $4.99 once for 600 credits, about 6 tracks, valid for 12 months. A single MP3 still costs 100 credits, so you can write the joke before you buy the file.",
  points: [
    ["Use the joke the group already tells", "The paused match, the shared order, the trip that ran long. Outsiders do not need to understand every line."],
    ["Keep the tease inside the limit", "Name what is off-limits before the first bar. A group joke stays a rap, not a pile of private facts."],
    ["Play it once the words are right", "Approve the lyrics, then render the MP3 for the chat or the ride home."],
  ],
  proof: {
    eyebrow: "The room already knows the setup",
    title: "Write the hangout, not a generic party.",
    description: "A friend-group rap works when the hook could only belong to that night. Nicknames are enough. Real names need permission, and private topics stay in the off-limits field.",
    briefLabel: "Example hangout brief",
    brief: "A friend-group rap for a Thursday gaming night. We order the same noodles and argue about who paused the match. Playful, clean, nicknames only. Leave money, appearance, and private lives out.",
    resultLabel: "Example of a hangout hook",
    result: "[Hook]\nSame noodles, paused match, Thursday takes the couch.\n\n[Verse]\nFour controllers, one bowl, nobody owns the rematch,\nThe timer blinks red and the group chat starts the replay.",
    notes: [
      "The hook is the night, not a slogan.",
      "The tease stays on a shared habit.",
      "The result is a rap the group can edit before anyone hears it.",
    ],
  },
  faqs: [
    ["What is a friend-group rap?", "A rap about a hangout your people share: a gaming night, a trip, an inside joke, or a group joke. You get editable lyrics first, then a full MP3 for 100 Studio Credits if you want the file."],
    ["Is this the group-joke track from pricing?", "Yes. The Starter Pack is described for one track, an event, or a group joke. This page is that group-joke and hangout path. One MP3 is 100 of the 600 credits in the $4.99 pack."],
    ["How is this different from a diss track?", "A diss track aims a joke at one habit and one person, with a sharper boundary. A friend-group rap is about the hangout itself. Use the diss track generator when one person is the target and everyone has agreed to the joke."],
    ["Can the rap include a birthday too?", "Yes, if the birthday is part of the hangout. For a song that is only about one person's day, use the birthday rap generator."],
    lyricsThenAudioAnswer,
    boundaryAnswer,
  ],
  links: [
    ["Birthday rap", "/birthday-rap-generator"],
    ["Tribute rap", "/tribute-rap-generator"],
    ["Diss track generator", "/diss-track-generator"],
    ["Rap song generator", "/rap-song-generator"],
    ["Pricing", "/pricing"],
    ["Rap generator home", "/"],
  ],
};

export default function Page() {
  return <ToolLanding data={data} />;
}
