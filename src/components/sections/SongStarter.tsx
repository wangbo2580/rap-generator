"use client";

import Link from "next/link";
import { sampleTracks } from "@/lib/sample-tracks";
import { PAID_PLANS } from "@/lib/plans";
import { SamplePlayer } from "./SamplePlayer";
import { useStarter } from "./StudioStarter";
import styles from "./song.module.css";

const scenes = [
  { name: "Friends", story: "We shared a tiny kitchen, a blue mug and a Tuesday pizza ritual. Now we live in different cities but still call at six.", hook: "Three little clues in the roommate mix", tone: "playful" },
  { name: "Birthday", story: "We lit the candles twice before my friend finally made it to the party. We saved the last slice and sang all over again.", hook: "Late to the party, worth waiting for", tone: "playful" },
  { name: "Love", story: "We met at the last bus stop in the rain. Years later we still take the long way home under that same yellow umbrella.", hook: "Take the long way home", tone: "emotional" },
  { name: "Motivation", story: "I used to practice after closing the shop, rapping into a broom. Tonight I am walking onto a real stage for the first time.", hook: "Make the first move", tone: "confident" },
];

export function SongStarter({ own = false }: { own?: boolean }) {
  const start = useStarter();
  const sample = sampleTracks.find(t => t.id === (own ? "line-by-line" : "roommate-mix"))!;
  const plan = PAID_PLANS.starter;
  return <aside className={styles.rail} aria-label="Track example and starting points">
    <section className={styles.record}>
      <span>{own ? "Lyrics & recording" : "From a true detail to a hook"}</span>
      <SamplePlayer track={sample} />
      <blockquote>“{sample.excerpt}”</blockquote>
      {own ? <button type="button" onClick={() => start({ lyrics: "[Hook]\n" + sample.excerpt })}>Try this hook in the editor</button>
        : <p>A mug, a slice and an alarm. Listen for all three in the refrain.</p>}
    </section>
    {!own && <div className={styles.scenes}>
      <strong>Try a story starter</strong>
      <div>{scenes.map(scene => <button key={scene.name} type="button" onClick={() => start(scene)}>{scene.name}</button>)}</div>
    </div>}
    <p className={styles.cost}>Free lyrics · 100 credits per MP3<br/><Link href="/pricing">{plan.price} once for {plan.credits} credits</Link> · <Link href="/examples">More samples</Link></p>
  </aside>;
}
