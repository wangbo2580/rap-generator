import { LyricsExample } from "@/components/sections/WritingExamples";
import type { Metadata } from "next";
import Link from "next/link";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";
import { lyricsThenAudioAnswer } from "@/lib/plans";

export const metadata: Metadata = {
  title: { absolute: "Free Rap Lyrics Generator | 8 or 16 Bars and a Hook" },
  description: "Start with a story or edit the bike ride below. Choose 8 or 16 bars, try a new rhyme and keep the hook that sounds like you.",
  alternates: { canonical: "/rap-lyrics-generator" },
};

const example = {
  proof: {
    brief: "A confident rap about rebuilding an old bike with my brother every Saturday. Mention the red toolbox, scraped knuckles, and the first ride after sunset.",
    result: `[Verse 1]
Red box on the concrete, grease across the frame,
Me and my brother, same Saturday game.
“Bet it rolls by sunset.” “Bet you half my fries.”
The chain slips off again, you roll your eyes.
Scraped knuckles, one last twist to the right,
That back wheel spins in the last of the light.
You snap the red toolbox shut with a grin,
Grab your own bike for a victory spin.

[Hook]
Two hands on the work, one road with our name,
You slow down for me, I do the same.
We ride side by side, take the long way home,
We ride side by side, take the long way home.`,
  },
};

const data: ToolPageData = {
  eyebrow: "Lyrics only · Free",
  title: "Free Rap Lyrics Generator",
  description: "Fill in one real scene and this rap lyrics generator writes a draft you can keep or rewrite line by line.",
  cta: "Write from my story",
  mode: "rap",
  studioVariant: "lyrics-workshop",
  introTitle: "First, the answer: three steps from a real memory to rap lyrics",
  intro: "You do not need a beat, a rhyme dictionary, or a course. Pick one moment you actually lived, hand that scene to the generator, then edit the draft line by line until it sounds like you said it. The three steps below are the whole method, and the tool above follows them in order.",
  points: [
    ["Step 1 — Choose one scene you can picture", "A rap lyric generator can only be as specific as you are. “My brother and I spend Saturdays rebuilding an old bike” gives it a place, a person and a goal. “I want a cool rap” gives it nothing to work with."],
    ["Step 2 — Add the details your people would recognize", "Put “my brother” under “Who is it for?” and add the red toolbox, scraped knuckles and the first ride after sunset under “Details or inside jokes.” These are the words that survive every rewrite."],
    ["Step 3 — Keep the good lines, fix the weak ones", "The draft comes back editable. Read it out loud, keep every line that sounds like you, and change one thing at a time in the others — usually cut words before the pause. Then decide whether the words are done before thinking about music at all."],
  ],
  starter: <LyricsExample example={example.proof.result} brief={example.proof.brief} />,
  afterProof: (
    <>
      <section className="task-section">
        <div>
          <p className="plain-eyebrow">Before / after · the same verse, line by line</p>
          <h2>How one verse changes when you edit it properly.</h2>
          <p><strong>Line 4, before</strong><br />The chain slips off again, you roll your <strong>eyes</strong>.</p>
          <p><strong>Line 4, after</strong><br />The chain slips, you roll your <strong>eyes</strong>.</p>
          <p><strong>What changed:</strong> cutting “off again” leaves room for a short pause before the punchline, and “fries” in line 3 still rhymes with “eyes”. Nothing else in the verse moves.</p>
          <p><strong>Line 6, before</strong><br />We finally fixed the bike and it felt really great.</p>
          <p><strong>Line 6, after</strong><br />That back wheel spins in the last of the light.</p>
          <p><strong>What changed:</strong> the summary became a picture. Both lines say the repair worked, but only the second one lets the listener see it happen.</p>
          <p>To <Link href="/rap-line-generator">rewrite a single rap line</Link> without touching the rest of the verse, keep the end rhyme and cut a few words before the pause — the same two moves used here.</p>
        </div>
        <div className="task-points">
          <article>
            <span>01</span>
            <h3>Why the red toolbox belongs in the verse</h3>
            <p>The box starts on the concrete. When your brother snaps it shut, we know the repair is done. That small action moves the story from the garage to the road without having to say “we finally fixed it.”</p>
          </article>
          <article>
            <span>02</span>
            <h3>Why riding together belongs in the hook</h3>
            <p>“You slow down for me, I do the same” tells us what riding side by side means to these brothers. The repair only happens once, but the promise to keep pace with each other is worth singing again.</p>
          </article>
        </div>
      </section>
      <section className="task-section">
        <div>
          <p className="plain-eyebrow">Hook and punchline</p>
          <h2>The two lines worth rewriting twice.</h2>
          <p>Every draft has one hook and, if you are lucky, one or two punchlines. Everything else is scaffolding. The hook is the line people should still remember in the car on the way home, so it needs a repeatable promise, not a plot point: “You slow down for me, I do the same” can come back after every verse; “we snapped the toolbox shut” cannot.</p>
          <p>Test the hook by singing it over nothing — no beat, just your voice. If it needs the music to land, tighten it until it works a cappella. Then check the repetition: a hook that repeats a phrase should repeat it exactly, because listeners learn the words on the second pass.</p>
          <p>A punchline is a setup with a turn. “Bet you half my fries” works because the bet is about something small and real. Put the surprise word last — “you roll your eyes” lands harder than “your eyes you roll” — and never spend your best turn on a line nobody is waiting for. The verse earns the punchline; the hook cashes it.</p>
        </div>
        <div className="task-points">
          <article>
            <span>01</span>
            <h3>One promise per hook</h3>
            <p>If the hook says two different things, neither sticks. Pick the line your listener would repeat back to you and build four bars around it.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Setup, then turn</h3>
            <p>A punchline needs one line of setup so the turn has somewhere to land. Ending on the surprise word keeps the timing intact.</p>
          </article>
        </div>
      </section>
      <section className="task-section">
        <div>
          <p className="plain-eyebrow">Common mistakes</p>
          <h2>Three edits that make a draft sound worse.</h2>
          <p>Most bad rewrites are not about taste — they are one of three mechanical mistakes. Check for them in order and most drafts improve in a single pass.</p>
        </div>
        <div className="task-points">
          <article>
            <span>01</span>
            <h3>Word order</h3>
            <p>Forcing a rhyme often scrambles the sentence: “your eyes you roll” might rhyme, but nobody talks that way. If a line only works upside down, find a different rhyme instead of bending the sentence. Say the line out loud; if it sounds like a text message from a friend, keep it.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Rhyme at any cost</h3>
            <p>Two perfect rhymes in a row can feel like a nursery rhyme. Vary where the rhyme falls, or use a near-rhyme — “fries” and “eyes” is exact, “light” and “right” can afford to be looser. The rhyme should pull the listener forward, not announce itself.</p>
          </article>
          <article>
            <span>03</span>
            <h3>Empty talk</h3>
            <p>“It felt really great” and “we had the best time” are the lines to delete first. Every bar should carry an image, an action or a turn. If a line could appear in anyone’s song, it belongs in no one’s song — replace it with the specific detail from step 2.</p>
          </article>
        </div>
      </section>
      <section className="task-section">
        <div>
          <p className="plain-eyebrow">From lyrics to track</p>
          <h2>When is it worth spending credits on audio?</h2>
          <p>This page stops at words on purpose, and you can use it that way forever: generate a draft, edit line by line, copy the text, done. Spending credits on a full track makes sense when three things are true — the hook survives being sung a cappella, you have read the whole verse out loud without stumbling, and you actually want a playable song, not just written bars.</p>
          <p>If two of those three are still missing, another editing pass is cheaper than a render you will redo. When they are all true, take the approved draft to the <Link href="/rap-song-generator">song generator</Link> and put the vocal track on it — the lyrics you confirmed there are the words that get recorded, which is why the editing happens here first.</p>
          <p>And if you would rather skip the generator entirely and write your own rap lyrics by hand, switch the studio above to “I have lyrics”, paste your bars, and use the same editor to tighten them before any audio step.</p>
        </div>
        <div className="task-points">
          <article>
            <span>01</span>
            <h3>Edit first, render once</h3>
            <p>Audio locks in your words. Every line you were going to change anyway is cheaper to fix as text than after the track exists.</p>
          </article>
          <article>
            <span>02</span>
            <h3>The a cappella test</h3>
            <p>If the hook works with no beat, it will survive production. If it only works with a beat, the words need one more pass.</p>
          </article>
        </div>
      </section>
    </>
  ),
  faqs: [
    ["How do I edit lyrics I already have?", "Choose “I have lyrics,” paste your own words and select “Review My Lyrics.” In the editable draft, change the lines you want to tighten and leave the rest alone. You can keep your [Verse] and [Hook] labels and line breaks."],
    ["How do I copy just the lyrics as plain text?", "Select “Copy” beside the editable draft. It copies the current text, including your edits, section labels and line breaks. Paste it into your notes or document. You do not need to approve the lyrics or create audio."],
    ["Is this rap lyrics generator free?", "Yes. One complete AI-assisted lyric draft is available per day without a card, and editing or copying the draft costs nothing."],
    ["Can I use it as a plain rap text generator?", "Yes. The output is editable text: you review, rewrite, and copy the lines before any audio step, so this page works as a rap text generator and a lyric editor in one place."],
    ["Can I write your own rap lyrics here instead of using AI?", "Yes. Switch to “I have lyrics,” paste or type your own bars, and the studio checks the length and keeps your section labels. You can also mix the two: generate a draft, then replace any line with your own words in the editor."],
    ["What is different from the AI rap lyrics page?", "This page is the quickest general-purpose route. The AI rap lyrics page adds point-of-view, delivery, and hook-anchor controls for a more directed first draft."],
    ["Do I have to make audio?", "No. This page solves the lyrics task. Audio is optional and remains a separate step after you approve the words."],
    ["When should I move my draft to the song generator?", "When the hook works a cappella, the verse reads cleanly out loud, and you want a playable track — not just written bars. The song generator takes the lyrics you approved and records them."],
    lyricsThenAudioAnswer,
  ],
  studioReturnLabel: "Back to the rap lyrics generator — try one more line",
  links: [
    ["Practice the verse with four freestyle words", "/freestyle-rap-generator"],
    ["ai rap generator", "/ai-rap-generator"],
    ["AI rap lyrics generator", "/ai-rap-lyrics-generator"],
    ["Rap song generator", "/rap-song-generator"],
  ],
};

export default function Page() {
  return <ToolLanding data={data} />;
}
