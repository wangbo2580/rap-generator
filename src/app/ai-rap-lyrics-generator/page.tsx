import type { Metadata } from "next";
import Link from "next/link";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";
import { HashLink } from "@/components/ui/HashLink";

export const metadata: Metadata = {
  title: "AI Rap Lyrics Generator — Write Verses and a Chorus",
  description: "Choose a narrator, delivery and hook phrase to generate editable rap lyrics. Compare two ways to tell the same story, then sharpen your draft line by line.",
  alternates: { canonical: "/ai-rap-lyrics-generator" },
};

const weLines = [
  {
    before: "We had one last night in our favorite spot.",
    after: "We flipped the sign at June’s, ten on the dot,",
    why: "The name puts us at the diner. Flipping the sign gives the sisters something to do, and “ten on the dot” tells us exactly when they do it.",
  },
  {
    before: "We gave it everything we’d got.",
    after: "We slipped the last quarter in the jukebox slot.",
    why: "Now we know what the sisters spent and what they spent it on. “Slot” keeps the rhyme with “dot.”",
  },
  {
    before: "We played our favorite song.",
    after: "We punched B-six, heard the needle drop,",
    why: "The sisters know the song by its button code. The click of the needle gives the listener a cue to start moving.",
  },
  {
    before: "We danced all night long.",
    after: "We took turns twirling that old red mop.",
    why: "They only paid for one song. Taking turns with a mop shows how they spent it, and “mop” answers “drop” on the last beat.",
  },
];

const chorus = `[Chorus]
One more spin at June’s,
B-six shakes the coffee spoons.
Red mop slides between the booths,
One more spin at June’s.`;

const data: ToolPageData = {
  eyebrow: "AI-assisted · You stay in control",
  title: "AI Rap Lyrics Generator",
  description: "Tell the story in your own voice or rap straight to someone who was there. Choose the delivery and hook phrase, then edit the verses and chorus line by line.",
  mode: "rap",
  studioVariant: "guided-ai",
  introTitle: "Keep the story, change the narrator",
  intro: "Nell and her sister Jo are closing their diner for good. Should Nell tell their friends about the last shift or sing it to Jo? Try both voices with the same four bars before you decide.",
  points: [
    ["We tell it together", "Nell speaks for both sisters. Every time she says “we,” the two of them get equal credit for the mischief."],
    ["You get the spotlight", "Nell turns to Jo. Now she can tease her sister about the little bow she took before the dance."],
    ["Keep the beat steady", "Read both openings at the same conversational pace. Listen for the difference in the last line, just before the chorus comes in."],
  ],
  proof: {
    eyebrow: "Example brief · Last shift at June’s",
    title: "Set the scene and choose a hook phrase",
    description: "“One more spin at June’s” gives the sisters a reason to stay after closing. A spin is one play of the record and one last turn around the diner floor.",
    briefLabel: "What should the rap be about?",
    brief: "I’m Nell. My sister Jo and I flip the sign to CLOSED at June’s diner at ten for the last time. We put the last quarter from the tip jar in the jukebox and punch B-six. Jo bows to the red mop like it’s her date, then we take turns dancing with it between the booths. Tell it using we.",
    resultLabel: "Direct the AI draft",
    result: "Point of view: First person — I / we\nDelivery: Conversational\nHook anchor or must-use phrase: One more spin at June’s",
    notes: [
      "For the first opening, ask for “we” in the story so the narrator speaks for both sisters.",
      "For the second, replace the last sentence with “Speak directly to Jo using you” and choose Direct address — you.",
      "Keep the delivery and hook phrase the same. In the examples below, both verses lead into the exact same four-line chorus.",
    ],
  },
  afterProof: (
    <div className="info-page">
      <article className="info-content">
        <section>
          <h2>Compare two openings: we and you</h2>
          <div className="tool-proof-example">
            <div>
              <span>We · First person</span>
              <pre>{`[Verse 1]
${weLines.map((line) => line.after).join("\n")}

${chorus}`}</pre>
            </div>
            <div>
              <span>You · Direct address</span>
              <pre>{`[Verse 1]
You flipped the sign at June’s, ten on the dot,
You slipped the last quarter in the jukebox slot.
You punched B-six, let the needle drop,
Then you bowed to your date — that old red mop.

${chorus}`}</pre>
            </div>
          </div>
        </section>

        <section>
          <h2>What stayed in the hook?</h2>
          <div>
            <p>Both openings start at ten at June’s. The same quarter buys the same record, B-six. In the first version, the sisters take turns with the mop. In the second, Nell lingers on Jo’s bow. Pause after “date” to give Jo a second to catch the joke.</p>
            <p>All four lines of the chorus stay word for word. “One more spin at June’s” opens and closes it. In between, the spoons shake and the red mop slides past the booths. Neither “we” nor “you” appears in the hook, so either sister can sing it back.</p>
          </div>
        </section>

        <section>
          <h2>Edit one line that could belong to anyone</h2>
          <div>
            <p>Read your AI rap lyrics aloud. If a line could fit a dozen other stories, replace it with something only the people in the room would remember. Here’s how the “we” verse comes together, one line at a time.</p>
            {weLines.map((line, index) => (
              <div key={line.after}>
                <p><strong>Line {index + 1}</strong></p>
                <blockquote>
                  <strong>Before:</strong> {line.before}<br />
                  <strong>After:</strong> {line.after}
                </blockquote>
                <p><strong>Why:</strong> {line.why}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2>When should I change the point of view?</h2>
          <div>
            <p>Use <strong>we</strong> when the best part is what you did together. If the sisters were singing at a staff reunion, “We took turns twirling” would let them tell the joke together.</p>
            <p>Use <strong>you</strong> when you want someone to hear what you noticed about them. “You bowed to your date” tells Jo that Nell still remembers that tiny gesture.</p>
            <p>Try changing just the opening in the editable draft. Read it into the same chorus. If the words feel rushed but the narrator sounds right, try a shorter line or a pause before changing the point of view.</p>
          </div>
        </section>

        <section>
          <h2>Try your own story</h2>
          <div>
            <p>In the <HashLink href="#studio">AI rap lyrics generator</HashLink> above, choose <strong>AI writes a draft</strong> and <strong>Rap</strong>. In <strong>What should the rap be about?</strong>, name the people, the place and one thing someone did that still makes you smile.</p>
            <p>Under <strong>Direct the AI draft</strong>, set three prompts:</p>
            <ul>
              <li><strong>Point of view:</strong> Choose First person — I / we and ask for “we” in your story, or choose Direct address — you and say who the narrator is speaking to.</li>
              <li><strong>Delivery:</strong> Try Conversational for a story you’d tell across the table, or Punchy for short phrases with a beat between them.</li>
              <li><strong>Hook anchor or must-use phrase:</strong> Enter the words you want to hear again. If you want them to open and close the chorus, say so in your story.</li>
            </ul>
            <p>Select <strong>Write My Rap — Free</strong> to generate editable verses and a chorus. In the draft, keep the hook you like and swap out one vague line for a detail from your story.</p>
            <p>The full-song tool also lets you <Link href="/ai-rap-generator">choose the narrator, delivery and hook phrase</Link>.</p>
            <p><HashLink href="#studio">Back to the lyric draft form</HashLink></p>
          </div>
        </section>
      </article>
    </div>
  ),
  faqs: [
    ["Is the AI rap lyrics generator free?", "Yes. You can create one complete AI-assisted lyric draft per day without a payment card, then edit the words in the browser."],
    ["Does AI write the entire rap?", "It can create a structured first draft from your brief. You remain in control and can edit any section before you approve or copy it."],
    ["Can it copy a specific rapper?", "No. Named-artist imitation is not supported. Describe the mood, energy, structure, and subject instead."],
    ["Does this also cover AI rap lyric generator?", "Yes. The singular and plural versions describe the same AI-assisted lyric-writing task and are served by this page."],
    ["When should I use the AI rap generator instead?", "Use this page to direct a lyric draft. Use the AI rap generator when you want that draft and then a full MP3 for 100 Studio Credits."],
  ],
  links: [
    ["AI rap song generator", "/ai-rap-song-generator"],
    ["Pricing", "/pricing"],
  ],
};

export default function Page() {
  return <ToolLanding data={data} />;
}
