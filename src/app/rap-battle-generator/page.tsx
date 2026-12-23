import { BattlePickup } from "@/components/sections/CoupletWorkshop";
import { BattleExample } from "@/components/sections/WritingExamples";
import type { Metadata } from "next";
import Link from "next/link";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";

export const metadata: Metadata = {
  title: { absolute: "Rap Battle Generator | Write Both Sides in 1 or 2 Rounds" },
  description: "Trade rhyming lines between two fictional rivals or consenting adults. Edit the opening boast and the comeback, then go a second round.",
  alternates: { canonical: "/rap-battle-generator" },
};

const battleProof = {
  eyebrow: "Written for this page",
  title: "The office air-conditioning standoff, two rounds.",
  description: "Dana wants sixty-eight degrees; Marcus keeps sliding the dial to seventy-four. Two named opponents, a boast and a comeback per round, workplace-safe and editable line by line.",
  briefLabel: "Example brief",
  brief: "Two coworkers, Dana and Marcus, have spent all summer fighting over the office thermostat. Dana wants sixty-eight degrees, Marcus keeps bumping it to seventy-four. Write two rounds, playful and workplace-safe: each round gives Dana an opening boast and Marcus a comeback that answers Dana’s exact words.",
  resultLabel: "Example battle",
  result: `[Round 1 · Dana opens]
Sixty-eight on the dial, that’s the number I defend,
You wear a winter coat in July, my friend.
I asked for one small breeze, you turned the floor into a grill,
This thermostat’s my throne, and I am not conceding until —

[Round 1 · Marcus answers]
A coat in July? Dana, that’s called being prepared,
Your “breeze” gave Kevin goosebumps and the new intern scared.
Seventy-four keeps the coffee hot and every temper cool,
You’re fighting a number on a wall — I’m fighting for a rule.

[Round 2 · Dana]
“Fighting for a rule”? Then show me who voted,
The bill for all that heat lands where it’s always been allotted.
Sixty-eight was tested, you just guess and slide the dial,
Stand beside the vent and say that with a smile.

[Round 2 · Marcus]
“The bill”? Facilities signed off, so hand back the crown,
The desk vote was three to one before you sat back down.
Keep your sixty-eight — I’ll wear the sweater, that’s the deal,
One dial, two desks, and I still made it fair. That’s real.`,
  notes: ["Every turn quotes a line from the turn before it.", "Both opponents stay named, playful, and workplace-safe.", "Each line stays editable in the draft box."],
};

const data: ToolPageData = {
  eyebrow: "Two voices · Clear rounds · Free",
  title: "Rap Battle Generator",
  description: "Name two rivals, run one or two rounds, and edit every boast and comeback line by line.",
  cta: "Set up my battle",
  mode: "diss",
  starter: <><BattlePickup /><BattleExample /></>,
  studioVariant: "rap-battle",
  introTitle: "How to make a comeback land",
  intro: "Give both voices a harmless angle and let the second turn answer what the first one actually said. The result stays structured by speaker and round, with the same safety boundaries as the diss generator.",
  points: [
    ["Name both voices", "Use nicknames or fictional characters and make consent clear when real adults are involved."],
    ["Choose the rounds", "Generate one exchange or two short rounds each instead of an unstructured wall of lines."],
    ["Make the reply respond", "Choose a witty comeback, competitive rebuttal, or playful reversal for the answering voice."],
  ],
  proof: battleProof,
  afterProof: (
    <>
      <section className="task-section">
        <div>
          <p className="plain-eyebrow">This page’s own example</p>
          <h2>The office air-conditioning standoff, two complete rounds.</h2>
          <p>Everything in the battle above was written for this page and nowhere else on the site. The homepage runs a different skirmish — two friends arguing over hot food at a kitchen table — while this example is the office air-conditioning standoff: Dana defending sixty-eight degrees, Marcus sliding the dial to seventy-four, two named opponents trading a boast and a comeback in each round.</p>
          <p>Read it like a script before you run the generator. Round one lands the grievance in concrete numbers; round two settles it with evidence — a desk vote, a signed-off bill — instead of louder adjectives. That structure is what to copy when you bring your own topic: a real dispute, two clear voices, and a second round that closes the argument.</p>
        </div>
        <div className="task-points">
          <article>
            <span>01</span>
            <h3>Small stakes, real stakes</h3>
            <p>A thermostat is a tiny thing, which is exactly why it works: every claim in the battle can be checked — the temperature, the vote, the sweater. Battles about nothing specific run out of material by round two.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Named voices, safer rounds</h3>
            <p>Dana and Marcus are fictional coworkers with a shared grievance, so every line can tease the position instead of attacking a person. Name both voices before you generate and the tool holds that same line.</p>
          </article>
        </div>
      </section>
      <section className="task-section">
        <div>
          <p className="plain-eyebrow">Taking round two</p>
          <h2>Answer the exact words your opponent said.</h2>
          <p>A strong second round steals a phrase from the first. In the example, Dana repeats Marcus’s “fighting for a rule” and answers it with the missing vote; Marcus quotes Dana’s “the bill” and settles it with facilities sign-off. The technique is always the same: pick the weakest claim in the other voice’s turn, quote it back, and close it with a detail the opponent cannot reuse.</p>
          <p>Treat this page as a comeback generator for that answering turn. Run round one, read the opener out loud, and mark the one line its speaker would least enjoy hearing repeated — usually an overconfident claim or a number left unproven. Then direct round two at that line. Vague comebacks (“that’s weak”) land nowhere; quoted comebacks (“you said three to one — count the desks”) land every time, because the opponent handed you the setup.</p>
        </div>
        <div className="task-points">
          <article>
            <span>01</span>
            <h3>Quote, then close</h3>
            <p>Open the comeback with the opponent’s own words in quotation marks, so the room hears that the reply is answering, not drifting.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Settle it with a detail</h3>
            <p>End the turn on one checkable fact — a vote, a receipt, a thermometer. Details end battles; adjectives extend them.</p>
          </article>
        </div>
      </section>
      <section className="task-section">
        <div>
          <p className="plain-eyebrow">Length</p>
          <h2>How long should a battle run: two rounds versus 8 or 16 bars.</h2>
          <p>Two rounds are a conversation: four short turns, one topic, a clear winner, over in under a minute. Eight or sixteen bars are a statement: one voice carrying a whole section of a track with nobody answering back. Choose by the job. If the point is the exchange itself — the laugh, the clapback, the forfeit — stay at one or two rounds and keep every turn short enough to read in one breath.</p>
          <p>If one side deserves a full showcase, grow that side instead of stretching the battle. A search for a rap battle lyrics generator usually means exactly this decision: you want the back-and-forth written out as lyrics you can edit, and once a winner emerges, eight or sixteen bars on the <Link href="/rap-lyrics-generator">rap lyrics generator</Link> page give that winning angle room to breathe as a real verse.</p>
        </div>
        <div className="task-points">
          <article>
            <span>01</span>
            <h3>Rounds for the exchange</h3>
            <p>One or two rounds keep the reply answering the setup. Past two rounds, most exchanges repeat their best line and lose the room.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Bars for the showcase</h3>
            <p>Move to 8 or 16 bars only when one voice has won clearly enough to carry a section alone. The battle is the audition; the verse is the set.</p>
          </article>
        </div>
      </section>
      <section className="task-section">
        <div>
          <p className="plain-eyebrow">Opening order</p>
          <h2>Who goes first: how opening order shapes round quality.</h2>
          <p>The opener owns the topic and the pace: whatever Dana names in round one — the dial, the coat, the grill — becomes the material the whole battle draws from, so a strong opener is specific on purpose. The responder owns the reference: Marcus never has to introduce anything, he only has to quote and flip what Dana just said, which is why second turns often sound sharper even when the writing is equal.</p>
          <p>Use that asymmetry when you generate. If the exchange feels lopsided, swap the two voices and run it again — the same material reads differently when the other name leads. If the opener keeps winning every round, the opener is probably doing the responder’s job by quoting imaginary mistakes; make the opening turn pure boast, and let the answering turn carry every reference.</p>
        </div>
        <div className="task-points">
          <article>
            <span>01</span>
            <h3>Openers set, responders answer</h3>
            <p>Keep the first turn about your own position. The moment the opener invents the opponent’s lines, the responder has nothing real to flip.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Swap before you settle</h3>
            <p>One regeneration with reversed voices costs nothing and tells you whether the round quality came from the material or from the order.</p>
          </article>
        </div>
      </section>
      <section className="task-section">
        <div>
          <p className="plain-eyebrow">Next step</p>
          <h2>From battle draft to complete track: which page to use next.</h2>
          <p>When the exchange is settled, keep the winning voice and give it a home. Take the lines to the <Link href="/rap-lyrics-generator">rap lyrics generator</Link> and expand the winning angle into a labeled verse and hook built from the same scene, editing line by line as the section grows. When the words are final, the <Link href="/rap-song-generator">rap song generator</Link> turns the approved text into a full track with a beat and vocals.</p>
          <p>Keep the order: battle first to find the angle, lyrics second to build it out, audio last. Editing text on every page stays free, so stay in the draft box until each line reads clean out loud before you spend anything on sound.</p>
        </div>
      </section>
    </>
  ),
  links: [
    ["Want one voice and a hook? Write a diss track", "/diss-track-generator"],
    ["Practice your delivery with a freestyle drill", "/freestyle-rap-generator"],
    ["Need the final bar to hit harder? Try the rap punchline generator", "/rap-punchline-generator"],
    ["Turn the winning round into a full verse", "/rap-lyrics-generator"],
  ],
  faqs: [
    ["Is the rap battle generator free?", "Yes. One complete AI-assisted lyric draft is available per day without a card."],
    ["Does it write both sides?", "Yes. It creates clearly labeled turns for the opening voice and the responder."],
    ["Can I use real people?", "Only for consensual, playful exchanges between adults. Threats, hate, harassment, doxxing, and attacks on sensitive or private traits are blocked."],
    ["How is this different from the diss track generator?", "The diss generator writes one directed track. This page structures a call-and-response exchange with one or two rounds for each side."],
    ["How many lines should each battle round have?", "Two to four lines per turn works best. One line rarely gives the reply anything to grab, and more than five turns a round into a verse. In this rap battle generator, keep each turn short enough to read aloud in one breath, then spend the leftover energy on making the answer quote the setup."],
    ["Can my friend and I each write one side?", "Yes. Agree on the topic and the number of rounds, write your own opening boast, and paste your friend’s comeback into the editable box — or generate both sides first and let each person claim a voice and rewrite it. The labeled turns make it easy to trade the draft back and forth until both sides are happy."],
  ],
};

export default function Page() { return <ToolLanding data={data} />; }
