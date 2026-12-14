import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";
import { HashLink } from "@/components/ui/HashLink";

export const metadata: Metadata = {
  title: "Freestyle Rap Generator — Four Cues, Three Rounds",
  description: "Get freestyle rap practice with four cues. Generate an editable verse, change one rhyme, then try delivering your rap lyrics freestyle without reading the draft.",
  alternates: { canonical: "/freestyle-rap-generator" },
};

const cues = "receipt → subway → sunrise → mic";

const data: ToolPageData = {
  eyebrow: "Freestyle rap practice · Three rounds",
  title: "Freestyle Rap Generator",
  description: "Want to perform your rap lyrics freestyle? Start with a verse you can edit. Read it on beat, change one rhyme, then tell the story again with only four cue words in sight.",
  mode: "rap",
  studioVariant: "freestyle",
  storyPlaceholder: "I froze at last week’s open mic. After my night shift at the diner, I work up the nerve to ask the host for another slot.",
  briefNote: "Use the selected freestyle length for the first practice verse, with one bar per line. Connect the supplied prompt words in order through actions in one continuous story.",
  cta: "Write a practice draft",
  introTitle: "From a night shift to a second chance",
  intro: `Last Friday, I stepped up to the mic and forgot every word. Now it’s five in the morning at the diner. I’ve got one last order to ring up and a whole train ride to figure out how to try again. Four cues, in order: ${cues}.`,
  points: [
    ["A place to write", "The last customer leaves a receipt on the counter. There’s just enough room on the back for the two opening bars I wish I’d had last Friday."],
    ["A beat to borrow", "On the subway home, the wheels give me a rhythm. I keep trying those two bars until I can say them without looking down."],
    ["A reason to send the text", "At sunrise, I finally ask the host for another slot. She puts me on at nine. This time I’m bringing that slip of paper to the mic."],
  ],
  proof: {
    eyebrow: "Read aloud · Eight bars",
    title: "Round 1: hear the link between four cues",
    description: "Tap four beats per line. Give each cue two bars: the first brings it into the scene, and the second gives you a reason to move on.",
    briefLabel: "Your four cues",
    brief: cues,
    resultLabel: "Worked verse · One line per bar",
    result: `Last receipt: black coffee, short stack,
Clock out at five, write two bars on the back.
Subway doors shut, I start to recite,
I loop those two bars till the timing feels right.
Sunrise through the glass, last stop on the line,
I text the host. She texts back, “You’re on at nine.”
Last week at the mic I froze on the spot,
Tonight I flip that slip and give ’em all I got.`,
    notes: [
      "Listen for “two bars” in lines 2 and 4. The words written at the diner become the words rehearsed on the train.",
      "The last stop puts a deadline on the decision to text the host.",
      "“That slip” brings the receipt back onstage. You can hear what changed since last Friday.",
    ],
  },
  afterProof: (
    <>
      <div className="info-content" style={{ padding: "48px 18px 0" }}>
        <section>
          <h2>Round 2: change one rhyme, keep the scene</h2>
          <div>
            <p>Keep the same four cues: <strong>{cues}</strong>. Rap bars 3 and 4 twice. Leave “recite” in place and change only the last word of bar 4.</p>
            <p><strong>Before · recite / right</strong></p>
            <blockquote>Subway doors shut, I start to recite,<br />I loop those two bars till the timing feels <strong>right</strong>.</blockquote>
            <p><strong>After · recite / tight</strong></p>
            <blockquote>Subway doors shut, I start to recite,<br />I loop those two bars till the timing feels <strong>tight</strong>.</blockquote>
            <p>Both endings take one beat and rhyme with “recite.” “Right” says the timing works; “tight” makes it sound precise. Keep the train ride, the rehearsal and the other six bars exactly as they were.</p>
          </div>
        </section>
        <section>
          <h2>Round 3: drop the script and keep the cues</h2>
          <div>
            <p>Scroll the verse out of view. Count yourself in and improvise eight bars using only this cue card.</p>
            <blockquote><strong>{cues}</strong></blockquote>
            <p>Bring in the cues on bars 1, 3, 5 and 7. Use the space between them to make up what happens next. Get from closing the diner to taking the stage again without borrowing a line from the draft.</p>
            <p>If you lose a rhyme, keep tapping and move to the next cue. At the end, ask yourself: could a listener tell why I went back to the mic?</p>
          </div>
        </section>
      </div>
      <section className="subpage-hero">
        <h2>Try the drill with your own words</h2>
        <p>Choose “AI writes a draft” above. Describe your theme in a sentence, enter four cue words separated by commas, then choose your practice length and rhyme difficulty. Start with 8 bars and Approachable for two bars per cue.</p>
        <p>Generate your draft, read it aloud and change one end rhyme directly in the editable lyrics. Then look away and run the same four cues from memory.</p>
        <HashLink className="button button-primary" href="#studio">Try my four cues</HashLink>
      </section>
    </>
  ),
  links: [
    ["Need prompts? Try the rap prompt generator", "/rap-prompt-generator"],
    ["Need a sharper closing line? Try the rap punchline generator", "/rap-punchline-generator"],
    ["Want bars you can keep? Try the bars generator", "/bars-generator"],
  ],
  faqs: [
    ["Is the freestyle rap generator free?", "Yes. One complete AI-assisted practice draft is available per day without a card."],
    ["Does it include a freestyle timer?", "No. This tool creates an editable prompt-word verse. Use your preferred beat or timer while practicing it."],
    ["How many prompt words should I add?", "Use four for this drill. With 8 bars, give each cue two bars. Try four bars per cue at 16 bars, or six at 24 bars."],
    ["Can beginners use it?", "Yes. Choose approachable rhymes and 8 bars, then increase the length or rhyme density as the exercise becomes easier."],
  ],
};

export default function Page() { return <ToolLanding data={data} />; }
