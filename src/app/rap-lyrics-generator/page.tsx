import type { Metadata } from "next";
import Link from "next/link";
import { ToolLanding, type ToolPageData } from "@/components/sections/ToolLanding";
import { lyricsThenAudioAnswer } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Free Rap Lyrics Generator — Verses and Hooks",
  description: "Generate structured rap lyrics from your topic and story, then edit every line before you copy or approve the draft.",
  alternates: { canonical: "/rap-lyrics-generator" },
};

const data: ToolPageData = {
  eyebrow: "Lyrics only · Free",
  title: "Free Rap Lyrics Generator",
  description: "Turn a topic, story, or idea into editable verses and a hook. Keep what sounds true and change what does not.",
  mode: "rap",
  introTitle: "A useful rap lyrics generator needs more than a topic.",
  intro: "This rap lyrics generator takes the story, mood, people, and details you want the lyrics to carry, then returns clear verse and hook sections in the language of your brief. Treat it as a rap text generator first: every line stays editable before anything becomes audio, so the words remain yours.",
  points: [
    ["Set the scene", "Give the rap lyric generator a moment you can picture: “My brother and I spend Saturdays rebuilding an old bike.” Put “my brother” under “Who is it for?”"],
    ["Choose the tone", "Pick Confident if the story is about getting that bike back on the road. Pick Emotional if you miss those Saturdays together."],
    ["Choose a detail worth repeating", "In “Details or inside jokes,” add the red toolbox, scraped knuckles and the first ride after sunset. Try saying “side by side” twice out loud. Does it still feel like the two of you?"],
  ],
  proof: {
    eyebrow: "From idea to sections",
    title: "Use one true detail as the center of the draft.",
    description: "The generator works best when the brief contains a scene, not just a subject. A place, time, object, or repeated phrase gives the hook and verses something concrete to share.",
    briefLabel: "Example brief",
    brief: "A confident rap about rebuilding an old bike with my brother every Saturday. Mention the red toolbox, scraped knuckles, and the first ride after sunset.",
    resultLabel: "Illustrative verse and hook · not generator output",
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
    notes: [
      "One scene keeps the verse focused.",
      "Specific objects replace generic motivational language.",
      "The hook carries the relationship, not just the topic.",
    ],
  },
  afterProof: (
    <section className="task-section">
      <div>
        <p className="plain-eyebrow">One-line edit · Verse 1, line 4</p>
        <h2>Leave room for the eye roll.</h2>
        <p><strong>Before</strong><br />The chain slips off again, you roll your <strong>eyes</strong>.</p>
        <p><strong>After</strong><br />The chain slips, you roll your <strong>eyes</strong>.</p>
        <p><strong>Pause:</strong> Stop briefly at the comma. Cutting “off again” gives you more room to hold that pause before the punchline.</p>
        <p><strong>End rhyme:</strong> “Fries” in line 3 still rhymes with “eyes” in line 4. Every other line stays the same.</p>
        <p>To <Link href="/rap-line-generator">rewrite a single rap line</Link>, try keeping the end rhyme and cutting a few words before the pause.</p>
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
  ),
  faqs: [
    ["How do I edit lyrics I already have?", "Choose “I have lyrics,” paste your own words and select “Review My Lyrics.” In the editable draft, change the lines you want to tighten and leave the rest alone. You can keep your [Verse] and [Hook] labels and line breaks."],
    ["How do I copy just the lyrics as plain text?", "Select “Copy” beside the editable draft. It copies the current text, including your edits, section labels and line breaks. Paste it into your notes or document. You do not need to approve the lyrics or create audio."],
    ["Is this rap lyrics generator free?", "Yes. One complete AI-assisted lyric draft is available per day without a card."],
    ["Can I use it as a plain rap text generator?", "Yes. The output is editable text: you review, rewrite, and copy the lines before any audio step, so this page works as a rap text generator and a lyric editor in one place."],
    ["What is different from the AI rap lyrics page?", "This page is the quickest general-purpose route. The AI rap lyrics page adds point-of-view, delivery, and hook-anchor controls for a more directed first draft."],
    ["Can I copy the lyrics?", "Yes. Review and edit them first; you remain responsible for how you use the output."],
    ["Do I have to make audio?", "No. This page solves the lyrics task. Audio is optional and remains a separate step after you approve the words."],
    lyricsThenAudioAnswer,
  ],
  studioReturnLabel: "Back to the rap lyrics generator",
  links: [
    ["ai rap generator", "/ai-rap-generator"],
    ["AI rap lyrics generator", "/ai-rap-lyrics-generator"],
    ["Rap song generator", "/rap-song-generator"],
  ],
};

export default function Page() {
  return <ToolLanding data={data} />;
}
