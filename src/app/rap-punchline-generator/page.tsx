import { CoupletWorkshop } from "@/components/sections/CoupletWorkshop";
import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";

export const metadata: Metadata = {
  title: "Rap Punchline Generator — Write Funny Punchlines Free",
  description: "Test three punchlines on the same setup. Compare wordplay, exaggeration and deadpan endings, then copy your lines or open them in a rap battle.",
  alternates: { canonical: "/rap-punchline-generator" },
  other: { "last-modified": "2026-12-23" },
};

const data: ToolPageData = {
  eyebrow: "Setup and payoff · Free",
  title: "Rap Punchline Generator for Bars That Land",
  description: "Try one setup with three different payoffs. Keep your favorite pair and write the comeback in the battle editor.",
  mode: "rap",
  compact: true,
  exercise: <CoupletWorkshop battle />,
  studioVariant: "rap-lines",
  introTitle: "A punchline is a setup wearing a disguise.",
  intro: "Funny rap punchlines run on misdirection: the first bar promises one story and the final word quietly tells a different one. This rap punchline generator takes your target and angle, writes short setup-and-payoff couplets, and leaves every line editable so you can sharpen the flip until the room reacts.",
  points: [
    ["Aim the joke", "Name who or what the punchline is about — yourself, a friend who is in on it, a rival, or an everyday scene like rent, haircuts, or the group chat."],
    ["Choose the flip", "Pick the misdirection style: wordplay, exaggeration, understatement, or a hard left turn hidden in the final word."],
    ["Test the landing", "Generate, then read each bar out loud. Keep the punchlines that get an instant reaction and rewrite the ones that need a second listen."],
  ],
  proof: {
    eyebrow: "Setups that flip",
    title: "The last word does the heavy lifting.",
    description: "A punchline lands when the setup sounds completely normal and the payoff breaks it. Concrete details — a bank app, a barber, a fork — give the flip somewhere real to land instead of floating on generic brag language.",
    briefLabel: "Example direction",
    brief: "Eight self-roast punchlines about everyday life: money, haircuts, the gym, and the album that never drops. Clean language, friendly energy, flip on the final word of every couplet.",
    resultLabel: "Example punchlines",
    result: "My bank app locks me out for my own protection,\neven it can't believe my last transaction.\n\nTold the barber 'just a trim,' he heard 'renovate' —\nmy hairline's under construction, opening late.\n\nMy alarm's been undefeated for eight years straight —\nthis season I watched film and slept through the tape.\n\nBought a gym pass in January, renewed it in June —\nthe only thing I lifted was the fork at noon.\n\nI'm not out of shape, I'm just built for the couch —\nmy favorite cardio is running my mouth.\n\nThe label said go platinum, so I did it in my mouth —\ndaily floss is the only platinum coming out.\n\nMy last song got twelve streams and four were mine —\nthe other eight were the distributor checking if it's fine.\n\nI'd finish the album, but the vibe isn't right —\nsame reason them dishes been soaking since Tuesday night.",
    notes: ["The setup behaves like a normal sentence.", "The flip hides in the couplet's final word.", "Specific objects keep the joke from sounding generic."],
  },
  links: [
    ["Write the reply in Rap Battle", "/rap-battle-generator"],
    ["Back to the hub: Rap Generator", "/"],
    ["Need any short section? Try the rap line generator", "/rap-line-generator"],
    ["Need a chorus instead? Try the rap hook generator", "/rap-hook-generator"],
  ],
  faqs: [
    ["What is a rap punchline?", "A rap punchline is a short bar or couplet engineered so the surprise arrives in the final words. The setup steers the listener toward one expectation and the flip breaks it — with wordplay, exaggeration, or understatement — instead of just ending on a rhyme."],
    ["Is this punchline generator free?", "Yes. One complete AI-assisted draft is available per day without a payment card, and every generated line stays editable before you copy it."],
    ["What makes funny rap punchlines actually funny?", "Specificity and timing. 'My budget is tight' is a statement; a bank app locking you out for its own protection is a joke. Put real objects in the setup and land the flip on the last word so nobody sees it coming."],
    ["Can I write punchlines about my friends?", "Yes — roast culture works best when the target is in on it. Punch yourself, punch a friend with their blessing, and keep the detail specific enough that only they recognize the scene."],
    ["How is this different from the rap line generator?", "The rap line generator writes any short section: openings, transitions, captions. This page writes only setup-and-payoff bars, so every result is built to get a laugh or a reaction."],
    ["Can I use the punchlines in a song or a battle round?", "Yes. Copy the lines, rewrite them in your own voice, and take them into verses, battle rounds, or captions. You stay responsible for how the output is used."],
  ],
};

export default function Page() { return <ToolLanding data={data} />; }
