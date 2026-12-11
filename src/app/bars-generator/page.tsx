import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";

export const metadata: Metadata = {
  title: "Bars Generator — Write Rap Bars Free",
  description: "Free bars generator for rap lines that land. Pick 8, 16, or 24 bars, get rhyming drafts on your topic in seconds, and edit every line you keep.",
  alternates: { canonical: "/bars-generator" },
};

const data: ToolPageData = {
  eyebrow: "8, 16 or 24 bars · Free",
  title: "Bars Generator for Rap Lines That Land",
  description: "Enter a topic, pick a run of 8, 16, or 24 bars, and get rap bars with real rhymes—then edit every line before you post, rap, or send it.",
  mode: "rap",
  studioVariant: "freestyle",
  storyPlaceholder: "Your topic in one line: the first car, the night shift, a rival's new chain…",
  briefNote: "Optional: add a few prompt words if you want the bars forced through specific objects.",
  introTitle: "Get bars you can use tonight—not a practice drill.",
  intro: "Most people searching for a bars generator want the same thing: lines with real rhymes around a real topic, ready before the moment passes. This page keeps the request that small. Give the studio one specific brief—a car, a shift, a rival, a win—and choose how long the run should be. What comes back is a draft of rap bars: read it out loud, keep the bars that hit, and replace the rest before anything leaves your notes.",
  points: [
    ["Give it a real topic", "One specific moment beats a vague mood. Names, places, and objects give the bars something concrete to rhyme around, the way any verse that sticks always does."],
    ["Pick the length of the run", "Eight bars for a caption or a comeback, sixteen for a standard verse, twenty-four when you want extra material to cut from on the second pass."],
    ["Edit like a writer, not a typist", "The draft is scaffolding. Keep the couplets that land, flip the weak images, and nudge each line into your own cadence before you perform or post it."],
  ],
  proof: {
    eyebrow: "One topic, eight bars, one closer",
    title: "Read the example, then picture your own topic in it.",
    description: "A good bars run does one job: a scene, a detail, and a final line people remember. The set below was written from a single brief—read it out loud and you can hear where the couplets land and why the last bar holds the run together.",
    briefLabel: "Example brief",
    brief: "Eight bars about a first car that barely runs. Clean couplets, one concrete image per bar, strongest line saved for last.",
    resultLabel: "Example bars",
    result: "Three paychecks gone and the bucket is mine,\nPaint faded pink like a sixty-mile sign,\nShe coughs on cold mornings, then she catches and runs,\nTank reading empty but the week isn't done,\nCracks in the windshield branch out like a map,\nEvery route we take keeps bringing me back,\nShe's a handshake deal with a check-engine light,\nBut the first time she started, the whole block felt right.",
    notes: ["A single concrete topic carries all eight bars.", "Couplets keep the rhymes easy to hear and easy to edit.", "The final bar saves the strongest image for last."],
  },
  links: [
    ["Need exactly 2, 4, or 8 lines? Try the rap line generator", "/rap-line-generator"],
    ["Practice delivery with the freestyle rap generator", "/freestyle-rap-generator"],
    ["Back to every rap tool on the hub", "/"],
  ],
  faqs: [
    ["What is a bars generator?", "It is a tool that writes rap bars—rhyming lines built around your topic—so you start from a real draft instead of a blank page. You brief it, choose a length, and edit the result line by line."],
    ["Is this bars generator free?", "Yes. One complete AI-assisted draft is available per day without a card, the same allowance as the other tools on this site, and you can copy or edit the result."],
    ["Are bars and rap lines the same thing?", "Practically, yes. Bars, lines, rap bars—people use the words interchangeably for one spoken line of a verse. This page treats each generated line as one bar and writes them in runs of 8, 16, or 24."],
    ["How many bars should I generate?", "Eight for a caption-sized burst, sixteen for a standard verse, twenty-four when you want room to cut. Most writers keep the best sixteen and retire the rest."],
    ["Can I use these bars in a song or a battle?", "Yes—the draft is yours to edit, keep, or perform. For a structured back-and-forth, the rap battle generator handles labeled turns, and the rap verse generator shapes full song verses."],
    ["When was this page last updated?", "December 11, 2026. The example bars and the guidance on this page are refreshed as the generator improves."],
  ],
};

export default function Page() { return <ToolLanding data={data} />; }
