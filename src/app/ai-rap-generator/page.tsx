import type { Metadata } from "next";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";
import { HashLink } from "@/components/ui/HashLink";
import { boundaryAnswer, lyricsThenAudioAnswer } from "@/lib/plans";

export const metadata: Metadata = {
  title: "AI Rap Generator — Write a Rap, Then Make the MP3",
  description: "Use this AI rap generator to turn your story into an editable rap. The lyric draft is free each day. A full MP3 costs 100 credits.",
  alternates: { canonical: "/ai-rap-generator" },
};

const data: ToolPageData = {
  eyebrow: "Free lyric draft · Full MP3 is 100 credits",
  title: "AI Rap Generator",
  description: "Direct the AI with your point of view, delivery, and hook phrase. Edit the rap, then spend credits only when you want the full MP3.",
  mode: "rap",
  studioVariant: "guided-ai",
  note: "Lyrics are free · A full MP3 is 100 credits",
  storyPlaceholder: "A first-person rap about fixing a leaky kitchen tap at midnight until the room finally goes quiet…",
  briefNote: "Write one original rap with a hook and verses. The listener will edit it before any audio. Do not imitate a named artist or continue copyrighted lyrics.",
  introTitle: "An AI rap starts from details you actually have.",
  intro: "An AI rap generator on this site writes an editable rap from your brief. A rap AI generator is the same task: you choose the voice and the hook, keep the lines that sound true, and approve the words before audio. The homepage stays the general rap generator. This page is the path for people who want to use AI to make that rap and then decide on the MP3.",
  points: [
    ["Direct the draft", "Set the point of view, the delivery, and one phrase the hook should carry."],
    ["Keep the free lyric project", "One complete lyric project per day includes the verses and hook. You edit the draft in the browser."],
    ["Add the MP3 when the words are ready", "A full track is 100 Studio Credits. The file stays private until you choose to share it."],
  ],
  proof: {
    eyebrow: "Direction the model cannot invent",
    title: "Give the AI one scene and one hook phrase.",
    description: "The draft gets specific when the brief names a place, a time, and the line the hook should return to. The AI can shape the bars. It cannot know which detail is yours.",
    briefLabel: "Example direction",
    brief: "First person. Conversational delivery. A rap about fixing a leaky kitchen tap at midnight. Hook anchor: the drip finally quit. Leave neighbors and money out of it.",
    resultLabel: "Example of a directed opening",
    result: "[Hook]\nThe drip finally quit — the kitchen went still.\n\n[Verse]\nWrench on the counter, towel on the floor,\nOne slow turn, then the quiet I came looking for.",
    notes: [
      "The hook uses the phrase from the brief.",
      "The verse stays inside one room and one task.",
      "The draft stays editable before any audio.",
    ],
  },
  afterProof: (
    <div className="info-page">
      <article className="info-content">
        <section>
          <h2>Direct the draft: narrator, delivery and hook</h2>
          <div>
            <p>Who knows how long that tap has been dripping? The person on the kitchen floor can tell you what the wait felt like. A storyteller can show you what happened in four quick cuts.</p>
            <p>Give the AI rap generator the scene first. Then use the three controls under <strong>Direct the AI draft</strong> to shape how the story comes out.</p>
            <ul>
              <li><strong>Point of view:</strong> Choose who tells the story. First person puts the wrench in your hand. Third person lets a narrator watch you work.</li>
              <li><strong>Delivery:</strong> Choose Conversational for a thought that runs across a bar, or Punchy for short phrases with room between them.</li>
              <li><strong>Hook anchor or must-use phrase:</strong> Give the chorus a few words worth repeating. Here, the whole night comes down to “the drip finally quit.”</li>
            </ul>
          </div>
        </section>

        <section>
          <h2>One kitchen scene, two narrators</h2>
          <div>
            <p>It’s midnight. A woman kneels on a towel on the kitchen floor, gives the leaky tap one slow turn with a wrench and counts four beats without another drop.</p>
            <p><strong>A — First person, Conversational:</strong> She tells it herself.<br /><strong>B — Storyteller, Punchy:</strong> An outside narrator follows her movements.</p>
            <p>Read each pair to compare the same moment, or follow just A or B down the page to hear the full verse.</p>
            <blockquote>
              <strong>1A</strong> It’s midnight and I’m still keeping score,<br />
              <strong>1B</strong> Midnight. Drip, drop. She keeps score.
            </blockquote>
            <blockquote>
              <strong>2A</strong> I’m down on a towel on the kitchen floor.<br />
              <strong>2B</strong> Towel down. Knees on the kitchen floor.
            </blockquote>
            <blockquote>
              <strong>3A</strong> I give the wrench one slow turn, then I stop.<br />
              <strong>3B</strong> Wrench in her fist. Slow twist. Stop.
            </blockquote>
            <blockquote>
              <strong>4A</strong> I count to four, still waiting for a drop.<br />
              <strong>4B</strong> She counts. Two. Three. Four. No drop.
            </blockquote>
          </div>
        </section>

        <section>
          <h2>What changed in the verse?</h2>
          <div>
            <p><strong>Line 1 — Perspective.</strong> “I’m still keeping score” sounds like a private complaint. “She keeps score” moves us outside the narrator’s head, and “drip, drop” gives us the sound she’s counting.</p>
            <p><strong>Line 2 — Wording.</strong> A describes where she is in a complete sentence. B keeps the towel and the kitchen floor but cuts straight to the knees hitting the ground.</p>
            <p><strong>Line 3 — Delivery.</strong> Try saying “one slow turn, then I stop” in one breath. Now put a beat between “fist,” “twist” and “stop.” The internal rhyme makes the second take snap.</p>
            <p><strong>Line 4 — Timing.</strong> A tells us she’s waiting. B makes us wait with her, counting out the beats before “No drop.” Both verses keep the score/floor and stop/drop rhymes.</p>
          </div>
        </section>

        <section>
          <h2>Where the hook phrase lands</h2>
          <div>
            <p>Either verse can lead into the same hook. The last bar leaves us listening for water. The first words of the chorus give us the answer.</p>
            <blockquote>
              [Hook]<br />
              <strong>The drip finally quit</strong> — let the silence sit.<br />
              One, two, three, four — <strong>the drip finally quit</strong>.
            </blockquote>
            <p>On line one, the phrase lands before the pause. On line two, the four-count brings back the wait from the verse, and the phrase lands at the end. Leave a beat empty after “quit” so the silence becomes part of the hook.</p>
            <p>For that placement, enter the phrase in the hook field and add “Open and close the hook with those exact words” to your story.</p>
          </div>
        </section>

        <section>
          <h2>What to change if the voice feels off</h2>
          <div>
            <p>Read the draft aloud once. Keep the scene fixed and change the part that sounds wrong.</p>
            <ul>
              <li><strong>It sounds like someone else telling your story.</strong> Set Point of view to First person — I / we. Add “I’m fixing the tap alone; use I, not we” to the story. In the draft, check that “her wrench” becomes “my wrench” too.</li>
              <li><strong>The flow feels rushed.</strong> Switch Delivery from Punchy to Conversational. Join “Slow twist. Stop.” into “I turn it slowly, then I stop.” If the bars feel too wordy instead, try Punchy and cut the connecting words.</li>
              <li><strong>The hook loses your phrase.</strong> Put just “the drip finally quit” in Hook anchor or must-use phrase. Specify the opening or closing line in your story, then move the words into that spot in the editable draft if needed.</li>
            </ul>
          </div>
        </section>

        <section>
          <h2>Try your own scene</h2>
          <div>
            <p>Choose <strong>AI writes a draft</strong> and <strong>Rap</strong>. Paste this into <strong>What should the rap be about?</strong> or swap in your own place, action and moment of relief.</p>
            <blockquote>At midnight I kneel on a towel on the kitchen floor to fix a leaky tap. I give the wrench one slow turn and count to four, waiting for another drop. The kitchen stays quiet. Tell it in my own words, using I. Open and close the hook with the exact hook phrase.</blockquote>
            <p>Under <strong>Direct the AI draft</strong>, use these settings:</p>
            <ul>
              <li><strong>Point of view:</strong> First person — I / we</li>
              <li><strong>Delivery:</strong> Conversational</li>
              <li><strong>Hook anchor or must-use phrase:</strong> the drip finally quit</li>
            </ul>
            <p>Select <strong>Write My Rap — Free</strong> to generate a rap from your story. You can edit the verses and hook directly in the draft. Read the last bar into the chorus and adjust the pause until it feels right.</p>
            <p><HashLink href="#studio">Return to the AI rap generator form</HashLink></p>
          </div>
        </section>
      </article>
    </div>
  ),
  faqs: [
    ["Is the AI rap generator free?", "The lyric draft is free: 1 complete lyric project per day and 5 verse rewrites per day, with no payment card. The MP3 is the paid step. A full render costs 100 Studio Credits."],
    ["What does a rap AI generator do here?", "It takes your story, point of view, delivery, and hook phrase, then writes an original rap you can edit. After you approve the lyrics, you can render a full MP3."],
    ["How is this different from the AI rap lyrics page?", "The AI rap lyrics page is the writing workshop for verses and hooks. This AI rap generator keeps that guided draft and makes the next step explicit: approve the words, then spend 100 credits for the full MP3."],
    ["How is this different from the rap song generator?", "Use this page when you want to direct how the AI writes the rap. Use the rap song generator when you already know you want a complete song layout, from hook through verses, before the MP3."],
    ["Can it copy a rapper or a famous song?", "No. Named-artist imitation, voice cloning, and continuing copyrighted lyrics are unavailable. Describe the mood, the scene, and the structure instead."],
    lyricsThenAudioAnswer,
    boundaryAnswer,
  ],
  links: [
    ["Rap song generator", "/rap-song-generator"],
    ["AI rap song generator", "/ai-rap-song-generator"],
    ["AI rap lyrics", "/ai-rap-lyrics-generator"],
    ["Pricing", "/pricing"],
    ["Rap generator home", "/"],
  ],
};

export default function Page() {
  return <ToolLanding data={data} />;
}
