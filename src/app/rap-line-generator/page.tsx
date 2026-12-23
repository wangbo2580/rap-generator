import { CoupletWorkshop } from "@/components/sections/CoupletWorkshop";
import type { Metadata } from "next";
import Link from "next/link";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";

export const metadata: Metadata = {
  title: "Rap Line Generator – Find a Next Line That Rhymes",
  description: "Paste your last rap line, choose a rhyme sound and compare two endings. Edit and copy the pair for free or draft 2, 4 or 8 bars.",
  alternates: { canonical: "/rap-line-generator" },
};

const data: ToolPageData = {
  eyebrow: "2, 4 or 8 lines · Free",
  title: "Rap Line Generator for Focused Bars",
  description: "Keep your last line and find a second one that rhymes. Try two editable endings or start an AI draft of 2, 4 or 8 bars.",
  mode: "rap",
  compact: true,
  exercise: <CoupletWorkshop />,
  studioVariant: "rap-lines",
  introTitle: "Write the bars you need—not a whole song.",
  intro: "Use this when you need an opening, transition, caption, or punchline-sized section. The line count is fixed before generation, so the draft stays compact enough to test out loud and rewrite quickly.",
  points: [
    ["Pick the exact size", "Generate 2, 4, or 8 lines instead of cutting a useful fragment out of a full song."],
    ["Control the rhyme", "Choose couplets, alternating rhymes, or a looser internal-rhyme pattern."],
    ["Plan the final bar", "End on the strongest image, a clean punchline, or an open setup for the next section."],
  ],
  proof: {
    eyebrow: "Short form, clear job",
    title: "Give every line a reason to be there.",
    description: "A small output works best with one scene and one payoff. Concrete details make a four-line result easier to perform and less likely to sound generic.",
    briefLabel: "Example direction",
    brief: "Four lines about catching the last train after a long shift. Alternating rhyme. Mention a paper cup and sunrise; finish with the strongest image.",
    resultLabel: "Example shape",
    result: "Paper cup cooling while the night runs thin,\nLast train rolling with the daylight near,\nClocked out tired but the next day begins,\nSun on the rails like a road made clear.",
    notes: ["The output length is explicit.", "Two concrete images carry the scene.", "The final line resolves the short section."],
  },
  links: [
    ["Need prompts? Try the rap prompt generator", "/rap-prompt-generator"],
    ["Need a longer run? Try the bars generator", "/bars-generator"],
  ],
  faqs: [
    ["Is the rap line generator free?", "Yes. One complete AI-assisted draft is available per day without a card, and you can edit or copy the result."],
    ["Is a rap line the same as a bar?", "People often use the terms interchangeably. This tool treats each displayed lyric line as one bar-sized writing unit."],
    ["Can I generate only two lines?", "Yes. Choose 2 lines for a short setup, caption, or transition; 4 and 8-line options are also available."],
    ["Does this generate a full song?", "No. It is intentionally focused on a short group of lines. Use the rap song lyrics generator for a complete section plan."],
  ],
};

const opening = [
  "Last train home, I take my seat.",
  "My work boots tap to the wheels’ backbeat.",
  "We roll past the shop where I worked till ten.",
];

const endings = [
  {
    label: "A · Image",
    beforePause: "One square of light,",
    afterPause: "then dark again.",
    cue: "Hold for a beat after “light.” The lit shop window hangs in view for a moment before the train carries it into the dark.",
  },
  {
    label: "B · Punchline",
    beforePause: "My feet clock out,",
    afterPause: "then clock back in.",
    cue: "Stop just long enough after “out” to make it sound like the shift is over. Snap back on “in” and the tapping boots are suddenly working overtime.",
  },
];

export default function Page() {
  return (
    <ToolLanding data={data}>
      <div className="how-section">
        <div className="info-content">
          <section>
            <h2>One scene, two endings</h2>
            <div>
              {endings.map(({ label, beforePause, afterPause }) => (
                <div key={label}>
                  <h3>{label}</h3>
                  <blockquote style={{ whiteSpace: "pre-line" }}>
                    {[...opening, `${beforePause} ${afterPause}`].join("\n")}
                  </blockquote>
                </div>
              ))}
              <p>To try the second ending yourself, <Link href="/rap-punchline-generator">write a setup and punchline</Link> using the boots as your setup.</p>
            </div>
          </section>
          <section>
            <h2>Read it aloud: where to pause</h2>
            <div>
              <p>Read the first three bars at the same pace both times. In each final bar, pause at the slash (/).</p>
              {endings.map(({ label, beforePause, afterPause, cue }) => (
                <div key={label}>
                  <h3>{label}</h3>
                  <blockquote>{beforePause} / {afterPause}</blockquote>
                  <p>{cue}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </ToolLanding>
  );
}
