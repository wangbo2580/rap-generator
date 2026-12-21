import { Practice } from "./Practice";
import type { Metadata } from "next";
import Link from "next/link";

import { PageShell } from "@/components/layout/PageShell";
import { SamplePlayer } from "@/components/sections/SamplePlayer";
import { sampleTracks } from "@/lib/sample-tracks";

export const metadata: Metadata = {
  title: "Rap Examples: Four Original Tracks with Lyrics",
  description: "Hear four original rap examples and edit two-line templates for a hook, a birthday roast, a video opener or a fast flow. Copy your lines into the song editor.",
  alternates: { canonical: "/examples" },
};

const examplesStyles = `
.examples-eyebrow { margin: 0 0 16px; color: #a83a0a; font-size: 1rem; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; }
.examples-intro h2 { margin-bottom: 12px; color: var(--navy); font-size: clamp(1.6rem, 3vw, 2.1rem); line-height: 1.2; letter-spacing: -0.025em; }
.examples-grid { max-width: 1020px; margin: 0 auto; display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
.examples-card { min-width: 0; padding: 28px; display: flex; flex-direction: column; border: 1px solid rgba(16, 41, 74, 0.18); border-radius: 18px; background: var(--paper-card); color: var(--navy); box-shadow: 0 16px 38px rgba(39, 31, 22, 0.07); }
.examples-card h2 { font-size: 1.7rem; line-height: 1.15; letter-spacing: -0.02em; }
.examples-card > p { margin: 14px 0 22px; color: var(--navy-soft); font-size: 1rem; line-height: 1.65; }
.examples-card-excerpt { margin: auto 0 0; padding-left: 16px; border-left: 3px solid var(--orange); color: var(--navy); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 1rem; line-height: 1.62; }
.examples-card .sample-player { width: 100%; margin-top: 22px; }
.examples-card .sample-player-meta { display: grid; gap: 3px; }
.examples-card .sample-player-meta strong { color: var(--navy); font-size: 1rem; white-space: normal; }
.examples-card .sample-player-meta span { color: #526175; font-size: 0.9rem; }
.examples-card .sample-progress { background: rgba(16, 41, 74, 0.16); }
.examples-card .sample-progress span { background: var(--orange); }
.examples-notice { max-width: 1020px; margin: 44px auto 0; padding: 24px 26px; display: grid; gap: 12px; border-left: 4px solid var(--orange); border-radius: 0 14px 14px 0; background: var(--paper-soft); }
.examples-notice h2 { font-size: clamp(1.8rem, 3vw, 2.4rem); line-height: 1.15; }
.examples-notice p { max-width: 720px; margin: 0; color: var(--navy-soft); font-size: 1rem; line-height: 1.65; }
.examples-notice .button { justify-self: start; margin-top: 6px; }
.examples-practice { margin-top: 16px; line-height: 1.55; }
.examples-practice summary { cursor: pointer; font-weight: 800; padding: 12px 0; }
.examples-practice textarea { display: block; width: 100%; margin: 12px 0; padding: 12px; resize: vertical; background: var(--paper); color: var(--navy); border: 1px solid var(--sage); border-radius: 10px; }
.examples-practice a { display: inline-block; margin-top: 10px; text-decoration: underline; }
@media (max-width: 700px) {
  .examples-grid { grid-template-columns: 1fr; }
  .examples-card { padding: 22px; }
  .examples-notice { padding: 20px 18px; }
}
`;

function TrackSample({ trackId }: { trackId: Parameters<typeof Practice>[0]["id"] }) {
  const track = sampleTracks.find((sample) => sample.id === trackId);
  if (!track) throw new Error(`Missing example track: ${trackId}`);

  return (
    <>
      <blockquote className="examples-card-excerpt">&ldquo;{track.excerpt}&rdquo;</blockquote>
      <SamplePlayer track={track} />
      <Practice id={trackId} />
    </>
  );
}

export default function ExamplesPage() {
  return (
    <PageShell>
      <main className="info-page">
        <style dangerouslySetInnerHTML={{ __html: examplesStyles }} />
        <div className="info-hero">
          <p className="examples-eyebrow">Four original tracks</p>
          <h1>Rap examples</h1>
          <section className="info-intro examples-intro">
            <h2>Listen for one writing choice in each track</h2>
            <p>Read each of these rap lyrics examples aloud, then press play to hear the original recording. On the second listen, look away and try to finish the line. Which words come back first?</p>
          </section>
        </div>

        <div className="examples-grid">
          <section className="examples-card">
            <h2>Inside jokes: fit three clues into a hook</h2>
            <p>Count the clues before the dash: the blue mug, the Tuesday slice and the alarm at six. The last clue does double duty. It gives the roommates a familiar detail and sets up the rhyme between <em>six</em> and <em>mix</em>.</p>
            <TrackSample trackId="roommate-mix" />
          </section>

          <section className="examples-card">
            <h2>Birthday roast: turn the tease into a compliment</h2>
            <p>Stop after <em>Late to the party</em> and it sounds like a complaint. Listen for how <em>worth waiting for</em> changes the meaning. Saving a slice gives the guest a little proof that everyone wanted them there.</p>
            <TrackSample trackId="birthday-roast" />
          </section>

          <section className="examples-card">
            <h2>Short video: lead with an action</h2>
            <p>Take the title, <cite>Make the First Move</cite>, as a cue for your opening shot. Try showing a dance step on <em>Fresh idea</em>, cutting to a new angle on <em>fast beat</em> and holding the shot through <em>right in the groove</em>.</p>
            <TrackSample trackId="first-move" />
          </section>

          <section className="examples-card">
            <h2>Fast flow: hear where the phrase repeats</h2>
            <p className="info-content">Tap each time you hear <em>line</em> in <em>line by line</em>. The short word <em>by</em> sits between the two taps. Listen for the same vowel sound coming back in <em>mine</em> at the end. Those familiar sounds give your ear something to follow at 148 BPM. Keep tapping and <Link href="/freestyle-rap-generator">try freestyle practice with four cue words</Link>.</p>
            <TrackSample trackId="line-by-line" />
          </section>
        </div>

        <section className="examples-notice">
          <h2>Write a hook from your own details</h2>
          <p>In the homepage lyric studio, name the person, describe the event and add a few details only they would recognize. Generate a draft, then edit the lyrics line by line until the hook sounds like you. The <Link href="/ai-rap-lyrics-generator">ai rap lyrics generator</Link> shows the same flow with a narrator and hook phrase you choose, and the <Link href="/ai-rap-song-generator">ai rap song generator</Link> takes text you already wrote all the way to a song.</p>
          <Link className="button button-primary" href="/#studio">Write my rap</Link>
        </section>
      </main>
    </PageShell>
  );
}
