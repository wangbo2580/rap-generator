import { FieldGuide } from "@/components/sections/FieldGuide";
import { chapters } from "./notes";
import { FreestylePractice } from "./FreestylePractice";
import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";
import { HashLink } from "@/components/ui/HashLink";

export const metadata: Metadata = {
  title: { absolute: "Freestyle Rap Generator | Random Words, Timer and Practice" },
  description: "Practice freestyle rap with a random word generator. Set a timer, skip a word or go full screen, then read an eight-bar verse with your four prompts.",
  alternates: { canonical: "/freestyle-rap-generator" },
};

const cues = "receipt → subway → sunrise → mic";

const data: ToolPageData = {
  eyebrow: "Freestyle word generator · Free practice",
  title: "Freestyle Rap Generator",
  description: "Start a timed round with four random words. Rap two bars per word, then read an eight-bar example built from the same cues.",
  mode: "rap",
  starter: <FreestylePractice />,
  note: "Unlimited timed practice · No sign-in",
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
        <section>
          <h2>Round 4: keep the scene, change the point of view</h2>
          <div>
            <p><strong>Fixed example:</strong> {cues}. A friend taps a beat on the train while the rapper gets ready to perform.</p>
            <p><strong>First person · Tell it as I</strong></p>
            <blockquote>On the subway at sunrise, I clutch my receipt—mic on my mind while my friend taps the beat.</blockquote>
            <p><strong>Second person · Speak to your friend as you</strong></p>
            <blockquote>On the subway at sunrise, you tap out the beat—keep it steady for the mic while I clutch my receipt.</blockquote>
            <p>Keep the ride, the time and the actions the same. Lead with “I” to share what’s on your mind, then lead with “you” to tell your friend what you want them to keep doing.</p>
            <p>To build either line into a verse, open the <a href="/">homepage studio</a> and enter your scene and any cues you want to reuse. Under “Direct the AI draft,” set “Point of view” to “First person — I / we” or “Direct address — you.”</p>
          </div>
        </section>
      </div>
      <section className="subpage-hero">
        <h2>Try the drill with your own words</h2>
        <p>Choose “AI writes a draft” above. Describe your theme in a sentence, enter four cue words separated by commas, then choose your practice length and rhyme difficulty. Start with 8 bars and Approachable for two bars per cue.</p>
        <p>Generate your draft, read it aloud and change one end rhyme directly in the editable lyrics. Then look away and run the same four cues from memory.</p>
        <HashLink className="button button-primary" href="#studio">Try my four cues</HashLink>
      </section>
<FieldGuide title="A practice plan for four random words" chapters={chapters} back="#studio" action="Run the timer" />
    </>
  ),
  links: [
    ["Turn your practice into a verse and hook", "/"],
    ["Try a two-sided rap battle", "/rap-battle-generator"],
    ["Need a verse, hook, or next line?", "/rap-line-generator"],
    ["Pick four freestyle words by difficulty", "/rap-line-generator#write-prompt"],
    ["Write a stage name for the session", "/rap-name-generator"],
  ],
  faqs: [
    ["Is the freestyle rap generator free?", "Timed rounds and read-aloud patterns are free. You also get one AI-assisted draft a day without a card."],
    ["Does it include a freestyle timer?", "Yes. Pick 4, 8, 12 or 16 seconds per word. You can pause or skip a word and practice in full screen. Bring your own beat."],
    ["How many prompt words should I add?", "Use four for this drill. With 8 bars, give each cue two bars. Try four bars per cue at 16 bars, or six at 24 bars."],
    ["Can beginners use it?", "Yes. Choose approachable rhymes and 8 bars, then increase the length or rhyme density as the exercise becomes easier."],
  ],
};

export default function Page() { return <ToolLanding data={data} />; }
