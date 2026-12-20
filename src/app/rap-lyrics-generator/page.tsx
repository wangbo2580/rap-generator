import { LyricsExample } from "@/components/sections/WritingExamples";
import type { Metadata } from "next";
import Link from "next/link";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";
import { lyricsThenAudioAnswer } from "@/lib/plans";

export const metadata: Metadata = {
  title: { absolute: "Free Rap Lyrics Generator | 8 or 16 Bars and a Hook" },
  description: "Fill in one real moment and get an editable rap lyric draft, line by line, before any audio step.",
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
  description: "Type one real moment below and the draft comes back as bars you can keep, change, or take to audio later.",
  cta: "Write from my story",
  mode: "rap",
  studioVariant: "lyrics-workshop",
  introTitle: "The short answer: three steps from a real moment to finished rap lyrics",
  intro: "You do not need a rhyme dictionary, a beat, or any theory to write your own rap lyrics. You need one true sentence and the patience to cut it into lines that land. A good rap lyrics generator works the same way: a real scene goes in, a structured draft comes out, and then your own hand fixes the lines until they sound like you. Here are the three steps this page is built around.",
  points: [
    ["Step 1 — Write one true sentence about a real moment", "Fill the story field with a scene you can picture: what happened, who was there, one detail only your people would know. “My brother and I spend Saturdays rebuilding an old bike” beats “life is a struggle” every time, because a concrete scene gives the rap lyric generator something specific to rhyme around. Vague in, vague out."],
    ["Step 2 — Pick the tone and the details worth repeating", "Choose Confident if the story is about getting the thing done, Emotional if you miss it. Then put the specifics — the red toolbox, the scraped knuckles, the first ride after sunset — into the details field. Your hook will be built from one of those details, so choose the one you would actually say out loud twice."],
    ["Step 3 — Keep, change, and cut the draft line by line", "The draft arrives as labeled sections — [Verse] and [Hook] — inside an editable box. Read it once and mark the lines that already sound like you; leave those alone. Edit the text by hand, one line at a time, copy the text whenever you want, and only when the words are final take them to the song generator for audio. The lyrics step stays free."],
  ],
  starter: <LyricsExample example={example.proof.result} brief={example.proof.brief} />,
  afterProof: (
    <>
      <section className="task-section">
        <div>
          <p className="plain-eyebrow">Before and after · the same verse, line by line</p>
          <h2>What an edit actually changes.</h2>
          <p>The bike verse above went through three passes. Each pass touched one line and left the rest alone — that is how you should edit a draft too. Here is exactly what moved:</p>
          <p><strong>Line 4 — cut before the punchline.</strong><br /><strong>Before:</strong> The chain slips off again, you roll your eyes.<br /><strong>After:</strong> The chain slips, you roll your eyes.<br />“Off again” was filler. Cutting it leaves a short pause at the comma, and the pause is what makes the eye roll land. “Fries” in line 3 still rhymes with “eyes”, so nothing else moves.</p>
          <p><strong>Line 7 — fix the word order.</strong><br /><strong>Before:</strong> With a grin you snap the red toolbox shut.<br /><strong>After:</strong> You snap the red toolbox shut with a grin.<br />English bars land harder when the doer comes before the deed. Ending on “with a grin” turns the smile into a button on the action instead of burying it mid-line.</p>
          <p><strong>Line 5 — swap a saying for a picture.</strong><br /><strong>Before:</strong> Scraped knuckles, we kept pushing on through the night.<br /><strong>After:</strong> Scraped knuckles, one last twist to the right.<br />“Kept pushing on” describes; “one last twist” shows. As a bonus, “right” restores the right/light rhyme pair with line 6, so the couplet locks.</p>
          <p>To <Link href="/rap-line-generator">rewrite a single rap line</Link>, keep the end rhyme and cut a few words before the pause — the same move as line 4 above.</p>
        </div>
        <div className="task-points">
          <article>
            <span>01</span>
            <h3>Why the red toolbox belongs in the verse</h3>
            <p>The box starts on the concrete. When your brother snaps it shut, we know the repair is done. That small action moves the story from the garage to the road without ever saying “we finally fixed it.”</p>
          </article>
          <article>
            <span>02</span>
            <h3>Why riding together belongs in the hook</h3>
            <p>“You slow down for me, I do the same” tells us what riding side by side means to these brothers. The repair happens once; the promise to keep pace is worth singing again.</p>
          </article>
        </div>
      </section>
      <section className="task-section">
        <div>
          <p className="plain-eyebrow">Hook and punchline</p>
          <h2>Spend your extra editing time on these two jobs.</h2>
          <p>A verse carries the story. The hook and the punchlines carry the memory — and they fail differently, so test them differently.</p>
          <p><strong>Hook:</strong> a hook is a promise to repeat. It needs one phrase the listener can catch on the first pass and one detail that makes the repeat worth it. In the bike verse, “you slow down for me, I do the same” survives four repetitions because it is a behavior, not a slogan. Test yours out loud: say the hook line three times in a row. If the third repeat feels like a chore, shorten it or trade the abstraction for a detail from your story field.</p>
          <p><strong>Punchline:</strong> a punchline is a small bet that pays off. The setup makes a claim with stakes — “bet it rolls by sunset” — and the payoff settles the bet in an unexpected currency: “bet you half my fries.” The stakes can be tiny; they only have to be real. The best punchlines in a personal rap come from what you actually stood to lose that day, which is why the story field matters more than any rhyme trick.</p>
        </div>
        <div className="task-points">
          <article>
            <span>01</span>
            <h3>A hook is a promise to repeat</h3>
            <p>Write the repeatable line around one anchor phrase and one live detail. If the line only works once, it is a verse line wearing a hook costume.</p>
          </article>
          <article>
            <span>02</span>
            <h3>A punchline is a small bet that pays off</h3>
            <p>Set up a claim with real stakes, then pay it off in an unexpected currency. Real, small stakes beat invented, big ones.</p>
          </article>
        </div>
      </section>
      <section className="task-section">
        <div>
          <p className="plain-eyebrow">Common mistakes</p>
          <h2>Three edits that make a draft worse.</h2>
          <p>Most damage to a good draft happens during editing, not writing. Three habits cause almost all of it:</p>
          <p><strong>1. Inverted word order for no reason.</strong> Flipping a sentence to force a rhyme — “the sunset ride we took” instead of “we took the sunset ride” — reads as a detour. English rap lives on natural order; save inversions for the one line where the rhyme genuinely earns them.</p>
          <p><strong>2. Rhyme chosen over sense.</strong> If a line only exists to reach a rhyme word, listeners hear the detour even when they cannot name it. When the rhyme fights the meaning, change the rhyme, not the story. A near-rhyme that keeps the truth beats a perfect rhyme that bends it.</p>
          <p><strong>3. Empty motivation lines.</strong> “We worked so hard and never gave up” could belong to anyone’s night. It proves nothing and pictures nothing. Replace every slogan with the proof: scraped knuckles, the red toolbox, the last twist to the right. If a line would survive being pasted into a different person’s rap, it is not doing work in yours.</p>
        </div>
      </section>
      <section className="task-section">
        <div>
          <p className="plain-eyebrow">From words to a track</p>
          <h2>When is audio worth the credits?</h2>
          <p>Editing text on this page is free, so stay there as long as the words are still moving. Audio spends Studio Credits, and a track renders the exact version you approve — it will not fix a verse you were already unsure about.</p>
          <p>It is worth it when three things are true: you would perform the hook unchanged three times in a row, the whole verse reads clean out loud without a stumble, and every remaining edit is a word choice you have already stopped reopening. Until then, keep editing — the draft box saves your changes in the tab.</p>
          <p>When the words are final, take them to the <Link href="/rap-song-generator">rap song generator</Link>. It turns the approved lyrics into a full track with a beat and vocals, and the lyric draft you shaped here carries over as the source text. Lyrics first, audio second, in that order, every time.</p>
        </div>
      </section>
    </>
  ),
  faqs: [
    ["How do I edit lyrics I already have?", "Choose “I have lyrics,” paste your own words and select “Review My Lyrics.” In the editable draft, change the lines you want to tighten and leave the rest alone. You can keep your [Verse] and [Hook] labels and line breaks."],
    ["How do I copy just the lyrics as plain text?", "Select “Copy” beside the editable draft. It copies the current text, including your edits, section labels and line breaks. Paste it into your notes or document. You do not need to approve the lyrics or create audio."],
    ["Is this rap lyrics generator free?", "Yes. One complete AI-assisted lyric draft is available per day without a card, and editing and copying are free with no limit."],
    ["Is a rap lyrics generator the same as a rap lyric generator?", "Yes — the two spellings describe the same tool, and this page covers both. The generator takes one real scene and returns labeled verse and hook sections you edit line by line."],
    ["Can I use it to write your own rap lyrics from scratch?", "Yes. Write your own bars in the “I have lyrics” tab, or give the AI one true sentence and edit its draft. Either way the final words are yours: every line stays editable until you decide it is done."],
    ["What is different from the AI rap lyrics page?", "This page is the quickest general-purpose route. The AI rap lyrics page adds point-of-view, delivery, and hook-anchor controls for a more directed first draft."],
    ["Can I copy the lyrics?", "Yes. Review and edit them first; you remain responsible for how you use the output."],
    ["Do I have to make audio?", "No. This page solves the lyrics task. Audio is optional and remains a separate step after you approve the words."],
    lyricsThenAudioAnswer,
  ],
  studioReturnLabel: "Try the rap lyrics generator again with a new story",
  links: [
    ["Practice the verse with four freestyle words", "/freestyle-rap-generator"],
    ["ai rap generator", "/ai-rap-generator"],
    ["AI rap lyrics generator", "/ai-rap-lyrics-generator"],
    ["Take the finished words to the rap song generator", "/rap-song-generator"],
  ],
};

export default function Page() {
  return <ToolLanding data={data} />;
}
