import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";
import { boundaryAnswer, lyricsThenAudioAnswer } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Diss Track Generator — Write a Rap Diss You Can Edit",
  description: "Use this diss track generator for a rap diss track or diss rap. Set the joke and the limits, edit the lyrics free, then make a full MP3 for 100 credits.",
  alternates: { canonical: "/diss-track-generator" },
};

const data: ToolPageData = {
  eyebrow: "One directed diss · Lyrics before audio",
  title: "Diss Track Generator",
  description: "Write a diss track from a real moment, an inside joke, or a battle angle. A rap diss track generator and a diss rap generator are this same page: one track, aimed at a harmless habit, with the limits set first.",
  mode: "diss",
  note: "Lyrics are free · A full MP3 is 100 credits",
  briefNote: "Write one directed diss track with a hook and verses. Aim at a harmless habit. Honor every off-limits topic in the brief.",
  introTitle: "A diss track is one joke with a boundary.",
  intro: "This diss track generator writes one directed rap: a setup the group already understands, a hook that repeats the angle, and verses that stay inside the limits you name. Use it for a rap diss track or a diss rap when the joke is about a habit, a rivalry, or a friend who is in on it. A two-sided exchange belongs on the rap battle generator. A short tease belongs on the AI roast generator. The MP3, when you want it, costs 100 Studio Credits after you approve the lyrics.",
  points: [
    ["Name the relationship", "A friend, a teammate, or a fictional rival. The generator needs to know why the joke is allowed."],
    ["Aim at the habit", "A missed call, a loud promise, a paused match. The specific habit is the diss. The person's worth is not."],
    ["Set the limit, then the song", "Threats, doxxing, hate, harassment, and content targeting minors are blocked. The approved lyrics can become a full MP3."],
  ],
  proof: {
    eyebrow: "A joke with context",
    title: "Aim at the habit, not the person's worth.",
    description: "A playful diss has a recognizable setup and a boundary. The generator needs the shared behavior friends already laugh about, plus a clear list of subjects it must leave alone.",
    briefLabel: "Example roast fuel",
    brief: "For my adult friend Jay, who promises to carry our team and then goes silent when the match starts. Competitive but friendly. Keep family, appearance, money, and private life off-limits.",
    resultLabel: "Example of a bounded angle",
    result: "[Verse]\nCaptain in the lobby, then the signal gets weak—\nBig speech on Monday, disappearing by the weekend.",
    notes: [
      "The target is a shared gaming habit.",
      "The relationship and tone are explicit.",
      "Sensitive personal categories are excluded before generation.",
    ],
  },
  faqs: [
    ["Is this a diss track generator?", "Yes. You describe the joke and the limits, then you get one editable diss track. A rap diss track generator and a diss rap generator point to this same page and this same task."],
    ["Is the diss track generator free?", "The lyric project is free: 1 complete lyric project per day and 5 verse rewrites per day, with no payment card. The full MP3 costs 100 Studio Credits."],
    ["Can I make a diss track for a friend?", "Yes, when the joke is consensual and stays within the boundaries you set. The service is for people 18 or older."],
    ["What content is blocked?", "Real threats, doxxing, hate, harassment, non-consensual intimate content, and content targeting minors are blocked. A blocked request does not spend audio credits."],
    ["How is a diss rap different from a battle or a roast?", "This page writes one directed track. The rap battle generator writes labeled turns for both sides. The AI roast generator writes a shorter tease you can later carry into a diss."],
    ["Will it copy a rapper?", "No. Named-artist imitation and voice cloning are unavailable. Ask for a competitive or playful tone instead of a named artist."],
    lyricsThenAudioAnswer,
    boundaryAnswer,
  ],
  links: [
    ["Rap battle generator", "/rap-battle-generator"],
    ["AI roast generator", "/ai-roast-generator"],
    ["Friend-group rap", "/friend-group-rap-generator"],
    ["AI rap generator", "/ai-rap-generator"],
    ["Pricing", "/pricing"],
    ["Rap generator home", "/"],
  ],
};

export default function Page() {
  return <ToolLanding data={data} />;
}
