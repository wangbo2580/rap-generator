import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";

export const metadata: Metadata = {
  title: { absolute: "Rap Bar Generator — Write 8, 16 or 24 Bars" },
  description: "Start with a topic and four cue words. Choose 8, 16 or 24 bars, then edit the rhymes and read your verse aloud to check the rhythm.",
  alternates: { canonical: "/bars-generator" },
};

function BarGuideSections() {
  return (
    <>
      <section className="task-section" id="bar-edit-walkthrough">
        <div>
          <p className="plain-eyebrow">Revision demo · same couplet, two rhythms</p>
          <h2>Mark the pauses, move the stress, cut the extra words.</h2>
          <p>The example above is a first draft, and the pink-paint couplet shows it: the rhymes land, but both lines run a syllable long and march without breathing. Editing bars is a rhythm edit before it is a word edit. In the marked version below, a single bar mark ( | ) is a short pause, a double bar ( // ) is a full breath between the two bars, capital letters show where the stress lands, and struck-through words are the ones deleted on the second pass.</p>
        </div>
        <div className="task-points">
          <article>
            <span>01</span>
            <h3>Before — the draft couplet</h3>
            <p>Pink paint that faded down to a sixty-mile sign,<br />Faded up close, but from ten feet away it shines,</p>
          </article>
          <article>
            <span>02</span>
            <h3>After — the same couplet, re-rhythmed</h3>
            <p>PINK paint <del>that</del> faded | down to a SIXty-mile sign, // Faded up close, <del>but</del> <del>away</del> | from ten feet | it SHINES,</p>
          </article>
          <article>
            <span>03</span>
            <h3>What the second pass changed</h3>
            <p>Three words deleted—“that,” “but,” and “away”—so both lines sit back on the beat. The pauses now fall after “faded” and before “from ten feet,” with a full breath between the bars, and the stress lands on PINK, SIX-, and SHINES so the couplet punches where the rhyme lands. Read both versions aloud and the second one swings.</p>
          </article>
        </div>
      </section>
      <section className="task-section" id="bar-length-choice">
        <div>
          <p className="plain-eyebrow">Choosing 16 or 24 bars</p>
          <h2>Sixteen for the verse. Twenty-four for the margin.</h2>
          <p>Eight bars carry one moment—a caption, a comeback, a single scene. The choice between 16 and 24 bars is about how much story you owe the listener, and how much spare material you want in hand when you edit.</p>
        </div>
        <div className="task-points">
          <article>
            <span>01</span>
            <h3>Choose 16 bars for a standard verse</h3>
            <p>One story with a middle: a setup, a turn, and a landing. Sixteen bars fit most beats and an open-mic slot, and with four cue words they give each connection four bars of room instead of two.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Choose 24 bars for two scenes or a big cast</h3>
            <p>Topics that span two locations, several people, or a before-and-after need the extra eight bars to breathe—six bars per cue word keeps every connection developed instead of rushed.</p>
          </article>
          <article>
            <span>03</span>
            <h3>Choose 24 bars when you plan to cut</h3>
            <p>Run the bars generator long on purpose, read all twenty-four aloud once, and keep the best sixteen. The extra bars are not waste—they are the material you cut from on the second pass.</p>
          </article>
        </div>
      </section>
      <section className="task-section" id="bar-questions">
        <div>
          <p className="plain-eyebrow">Two quick answers</p>
          <h2>Bar vs. line. Draft vs. drill.</h2>
          <p>Both questions decide what you do with the draft a rap bar generator hands you, so they are answered here in short—the full FAQ sits just below.</p>
        </div>
        <div className="task-points">
          <article>
            <span>01</span>
            <h3>Is a bar the same as a line of text?</h3>
            <p>Not quite. A bar is a unit of musical time—four beats in most rap—while a line is a unit of text on the page. Written to a beat, one line usually fills one bar, which is why this studio counts its output in bars; off the beat, a text line can run as long or as short as you like.</p>
          </article>
          <article>
            <span>02</span>
            <h3>How is finished writing different from freestyle practice?</h3>
            <p>A finished bar run is written to keep: you choose the topic, the cue words, and the length, land the rhymes, and edit line by line until it can go in a song or a post. Freestyle practice is the opposite drill—you keep moving and let lines go. Use this studio when you want a draft to keep, and the freestyle rap generator when you want to train delivery.</p>
          </article>
        </div>
      </section>
    </>
  );
}

const data: ToolPageData = {
  eyebrow: "8, 16 or 24 bars · Free",
  title: "Rap Bar Generator — Write 8, 16 or 24 Bars",
  description: "Type a topic, add four cue words, and choose 8, 16 or 24 bars—the rap bar generator drafts rhyming lines you edit line by line.",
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
    eyebrow: "One topic, four cue words, eight bars",
    title: "Read the example, then picture your own topic in it.",
    description: "A good bars run does one job: a scene, a detail, and a final line people remember. The eight bars below were written from exactly the inputs listed—no other material—so you can hold every couplet against its cue word, hear where the rhymes land, and hear the last bar circle back to the first before you run the studio on your own topic.",
    briefLabel: "Example brief",
    brief: "Topic: a first car that barely runs.\nCue words, chosen from that scene in the order you meet them: 1. bucket  2. pink paint  3. cold morning  4. check-engine light\nLength: 8 bars — two bars per cue, rhyming couplets, and the last bar echoes the first.",
    resultLabel: "Example bars — read them aloud",
    result: "Three paychecks gone and the bucket is mine,\nA bucket with mileage, and worth every dime,\nPink paint that faded down to a sixty-mile sign,\nFaded up close, but from ten feet away it shines,\nCold morning, she coughs, then she catches and runs,\nTank reading empty, but the week isn't done,\nCheck-engine light glowing like a dashboard shrine,\nThree paychecks, one bucket, and she's still mine.",
    notes: [
      "Bars 1–2 carry “bucket,” bars 3–4 “pink paint,” bars 5–6 “cold morning,” and bars 7–8 “check-engine light.”",
      "Every couplet rhymes in pairs, and bar 8 circles back to bar 1—same paychecks, same bucket—so the run ends where it began.",
      "Worked example: the bars follow the studio's own two-bars-per-cue rule on the inputs above, and the walkthrough below revises the pink-paint couplet the same way you would.",
    ],
  },
  afterProof: <BarGuideSections />,
  faqs: [
    ["What is a bars generator?", "It is a tool that writes rap bars—rhyming lines built around your topic—so you start from a real draft instead of a blank page. You brief it, choose a length, and edit the result line by line."],
    ["Is this bars generator free?", "Yes. One complete AI-assisted draft is available per day without a card, the same allowance as the other tools on this site, and you can copy or edit the result."],
    ["Are bars and rap lines the same thing?", "Practically, yes. Bars, lines, rap bars—people use the words interchangeably for one spoken line of a verse. This page treats each generated line as one bar and writes them in runs of 8, 16, or 24."],
    ["How many bars should I generate?", "Eight for a caption-sized burst, sixteen for a standard verse, twenty-four when you want room to cut. Most writers keep the best sixteen and retire the rest."],
    ["Can I use these bars in a song or a battle?", "Yes—the draft is yours to edit, keep, or perform. For a structured back-and-forth, the rap battle generator handles labeled turns, and the rap verse generator shapes full song verses."],
    ["When was this page last updated?", "December 15, 2026. The example bars and the guidance on this page are refreshed as the generator improves."],
  ],
  studioReturnLabel: "Back to the studio — edit your bars line by line",
  links: [
    ["Need exactly 2, 4, or 8 lines? Try the rap line generator", "/rap-line-generator"],
    ["Practice delivery with the freestyle rap generator", "/freestyle-rap-generator"],
    ["Back to every rap tool on the hub", "/"],
  ],
};

export default function Page() { return <ToolLanding data={data} />; }
