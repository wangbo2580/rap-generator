import { RoastPickup } from "@/components/sections/StoryBars";
import { DissExample } from "@/components/sections/WritingExamples";
import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";
import { boundaryAnswer, lyricsThenAudioAnswer } from "@/lib/plans";

export const metadata: Metadata = {
  title: { absolute: "Diss Track Generator | Hear a Sample and Write Your Own" },
  description: "Turn one harmless habit into a playful rap for a fictional rival or consenting adult. Hear an example, set your limits and edit the lyrics free.",
  alternates: { canonical: "/diss-track-generator" },
};

const data: ToolPageData = {
  eyebrow: "One directed diss · Lyrics before audio",
  title: "Diss Track Generator",
  description: "Turn one harmless habit into a playful rap for a fictional rival or consenting adult. Hear an example, set your limits and edit the lyrics free.",
  cta: "Start my own diss",
  mode: "diss",
  exercise: <RoastPickup />,
  starter: <DissExample />,
  studioVariant: "diss-track",
  note: "Lyrics are free · A full MP3 is 100 credits",
  briefNote: "Write one directed diss track with a hook and verses. Aim at a harmless habit. Honor every off-limits topic in the brief.",
  introTitle: "A diss track is one joke with a boundary.",
  intro: "Use the rap diss track generator to build one joke across two verses. In the birthday example, start with the candles burning down, repeat the late arrival in the hook, then reveal the slice everyone saved.",
  points: [
    ["Name the relationship", "A friend, a teammate, or a fictional rival. The generator needs to know why the joke is allowed."],
    ["Aim at the habit", "A missed call, a loud promise, a paused match. The specific habit is the diss. The person's worth is not."],
    ["Set the limit, then the song", "Threats, doxxing, hate, harassment, and content targeting minors are blocked. The approved lyrics can become a full MP3."],
  ],
  proof: {
    eyebrow: "A joke with context",
    title: "Turn a gaming boast into a verse.",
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
    ["How do I keep a diss rap generator playful?", "Give it one shared incident and a list of topics to avoid. Read the hook aloud. If the person would feel singled out, change the line before you approve it."],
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
