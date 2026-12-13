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

function WritingGuide() {
  return (
    <div className="how-section">
      <div className="info-content">
        <section>
          <h2>Direct the draft: narrator, delivery and hook</h2>
          <div>
            <p>Imagine telling a friend how long it took to stop that kitchen tap from dripping. Now imagine someone watching you fix it. The facts stay the same, but the first bar probably sounds different.</p>
            <p>Give the AI rap generator three directions alongside your story:</p>
            <ul>
              <li><strong>Point of view:</strong> Who gets to tell it? Choose First person for your own thoughts, Direct address to speak to someone as “you,” or Storyteller to follow someone else.</li>
              <li><strong>Delivery:</strong> How would you say it out loud? Try Conversational for a story told in one breath or Punchy for short bursts with space between them.</li>
              <li><strong>Hook anchor or must-use phrase:</strong> Pick the words worth repeating. Here, “the drip finally quit” captures the whole payoff in five words.</li>
            </ul>
          </div>
        </section>

        <section>
          <h2>One kitchen scene, two narrators</h2>
          <div>
            <p>It’s midnight. The kitchen tap is leaking. A wrench sits on the counter and a towel lies on the floor. One slow turn stops the drip.</p>
            <p><strong>A</strong> is the woman fixing the tap, in first person with a conversational delivery. <strong>B</strong> is an outside storyteller, in third person with a punchy delivery. Compare each pair, then read just the A lines or just the B lines as a four-bar verse.</p>
            <ol>
              <li>
                <blockquote>
                  <strong>A:</strong> Midnight in the kitchen, I’m begging, “No more.”<br />
                  <strong>B:</strong> Midnight. Kitchen. Tap keeps score.
                </blockquote>
              </li>
              <li>
                <blockquote>
                  <strong>A:</strong> I grab the wrench and kneel on the towel on the floor.<br />
                  <strong>B:</strong> Wrench off the counter. Towel on the floor.
                </blockquote>
              </li>
              <li>
                <blockquote>
                  <strong>A:</strong> I give it one slow turn, then I lean in and wait.<br />
                  <strong>B:</strong> One slow turn. She bends to the sink.
                </blockquote>
              </li>
              <li>
                <blockquote>
                  <strong>A:</strong> First time all night that a drop’s been late.<br />
                  <strong>B:</strong> Four beats. No drip. She doesn’t blink.
                </blockquote>
              </li>
            </ol>
          </div>
        </section>

        <section>
          <h2>What changed in the verse?</h2>
          <div>
            <p><strong>Line 1 — the narrator.</strong> “I’m begging” lets you hear her frustration. “Tap keeps score” turns the same noise into a contest the storyteller can describe from outside.</p>
            <p><strong>Line 2 — the delivery.</strong> A connects the actions with “and.” B drops the verbs and puts a pause between the wrench and the towel. Tap a finger on each stressed word to hear the difference.</p>
            <p><strong>Line 3 — the point of view.</strong> “I lean in and wait” tells us what she expects. “She bends to the sink” gives us the movement someone else could see.</p>
            <p><strong>Line 4 — the payoff.</strong> A makes a joke out of the missing drop and rhymes “late” with “wait.” B counts the silence and lands “blink” against “sink.” Both verses end before anyone leaves the kitchen.</p>
          </div>
        </section>

        <section>
          <h2>Where the hook phrase lands</h2>
          <div>
            <p>Keep the phrase intact and move it from the opening of the hook to the end. Listen for which word gets the last beat.</p>
            <p><strong>A · Hook opens with the phrase</strong></p>
            <blockquote>
              <strong>The drip finally quit</strong> — now I hear the clock tick.<br />
              Funny how the whole room got loud so quick.
            </blockquote>
            <p><strong>B · Hook closes with the phrase</strong></p>
            <blockquote>
              She sets down the wrench. Just the clock. Tick, tick.<br />
              One last look at the sink — <strong>the drip finally quit.</strong>
            </blockquote>
            <p>A gives away the relief immediately, then notices the clock. B makes you wait through the ticking before “quit” brings the hook to a stop. To ask for either placement, put the exact phrase in the hook field and specify the opening or closing line in your story.</p>
          </div>
        </section>

        <section>
          <h2>What to change if the voice feels off</h2>
          <div>
            <p>Read the verse aloud once. Keep the scene fixed and change the direction that matches what sounds wrong.</p>
            <ul>
              <li><strong>Too distant?</strong> Switch Point of view from Storyteller to First person. Add “I’m the one fixing the tap” to the story so the draft knows who “I” means.</li>
              <li><strong>Too rushed?</strong> Try Conversational instead of Punchy. Ask for a pause after the slow turn. In the editable draft, cut any extra words you have to squeeze in before “wait.”</li>
              <li><strong>Too generic?</strong> Replace a description like “a hook about relief” with the exact words “the drip finally quit.” Ask for the phrase at the end of the hook, then check that nothing comes after “quit.”</li>
            </ul>
          </div>
        </section>

        <section>
          <h2>Try your own scene</h2>
          <div>
            <p>Choose <strong>AI writes a draft</strong> and <strong>Rap</strong>. Paste this example into <strong>What should the rap be about?</strong> or swap in your own place, action and ending.</p>
            <blockquote>It’s midnight and I’m fixing a leaky kitchen tap. I take the wrench off the counter and kneel on a towel on the floor. One slow turn stops the drip. I wait for the next drop and hear the clock instead. Tell it like I’m talking to a friend. Open the hook with the exact phrase “the drip finally quit.”</blockquote>
            <p>Under <strong>Direct the AI draft</strong>, use these settings for the first narrator:</p>
            <ul>
              <li><strong>Point of view:</strong> First person — I / we</li>
              <li><strong>Delivery:</strong> Conversational</li>
              <li><strong>Hook anchor or must-use phrase:</strong> the drip finally quit</li>
            </ul>
            <p>Select <strong>Write My Rap — Free</strong> to generate a draft from your story. You can edit the verses and hook directly in the browser, move the phrase to a different beat and keep the lines that sound like you.</p>
            <p><HashLink href="#studio">Back to the AI rap generator form</HashLink></p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function Page() {
  return <ToolLanding data={data} afterProof={<WritingGuide />} />;
}
