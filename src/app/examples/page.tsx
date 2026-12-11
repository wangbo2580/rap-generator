import type { Metadata } from "next";
import Link from "next/link";

import { PageShell } from "@/components/layout/PageShell";
import { SamplePlayer } from "@/components/sections/SamplePlayer";
import { sampleTracks } from "@/lib/sample-tracks";

export const metadata: Metadata = { title: "Rap Examples", description: "Listen to real Rap Generator provider-test outputs for inside jokes, birthday roasts, short videos, and fast flows.", alternates: { canonical: "/examples" } };

const examplesStyles = `
.examples-eyebrow { margin: 0 0 16px; color: #a83a0a; font-size: 1rem; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; }
.examples-grid { max-width: 1020px; margin: 0 auto; display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
.examples-card { min-width: 0; padding: 28px; display: flex; flex-direction: column; border: 1px solid rgba(16, 41, 74, 0.18); border-radius: 18px; background: var(--paper-card); color: var(--navy); box-shadow: 0 16px 38px rgba(39, 31, 22, 0.07); }
.examples-card-usecase { margin: 0; color: #a83a0a; font-size: 1rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; }
.examples-card h3 { margin: 16px 0 0; font-family: var(--font-fraunces), Georgia, serif; font-size: 1.7rem; font-weight: 600; line-height: 1.15; letter-spacing: -0.02em; }
.examples-card-excerpt { margin: 12px 0 0; color: var(--navy-soft); font-size: 1rem; line-height: 1.62; }
.examples-card .sample-player { width: 100%; margin-top: 20px; }
.examples-card .sample-player.compact { min-width: 0; border-color: rgba(16, 41, 74, 0.18); }
.examples-card .sample-player .sample-player-meta strong,
.examples-card .sample-player.compact .sample-player-meta strong { color: var(--navy); font-size: 1rem; }
.examples-card .sample-player .sample-player-meta span,
.examples-card .sample-player.compact .sample-player-meta span { color: #526175; font-size: 1rem; }
.examples-card .sample-player .sample-progress,
.examples-card .sample-player.compact .sample-progress { background: rgba(16, 41, 74, 0.16); }
.examples-card .sample-player .sample-progress span,
.examples-card .sample-player.compact .sample-progress span { background: var(--orange); }
.examples-card-cta { margin-top: 18px; align-self: flex-start; display: inline-flex; align-items: center; gap: 6px; color: #a83a0a; font-size: 1rem; font-weight: 800; text-decoration: underline; text-underline-offset: 4px; }
.examples-card-cta:hover { color: #7d2c06; }
.examples-criteria { max-width: 1020px; margin: 56px auto 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px; border: 1px solid rgba(16, 41, 74, 0.18); border-radius: 16px; overflow: hidden; background: rgba(16, 41, 74, 0.18); }
.examples-criteria article { margin: 0; padding: 28px 26px; background: var(--paper-card); }
.examples-criteria-num { margin: 0; color: #a83a0a; font-size: 1rem; font-weight: 800; letter-spacing: 0.12em; }
.examples-criteria h2 { margin: 14px 0 0; font-size: 1.55rem; line-height: 1.2; }
.examples-criteria p { margin: 12px 0 0; color: var(--navy-soft); font-size: 1rem; line-height: 1.65; }
.examples-notice { max-width: 1020px; margin: 44px auto 0; padding: 24px 26px; display: grid; gap: 6px; border-left: 4px solid var(--orange); border-radius: 0 14px 14px 0; background: var(--paper-soft); }
.examples-notice strong { color: var(--navy); font-size: 1.05rem; }
.examples-notice p { margin: 0; color: var(--navy-soft); font-size: 1rem; line-height: 1.65; }
.examples-notice a { color: #a83a0a; font-weight: 800; text-decoration: underline; text-underline-offset: 3px; }
.examples-notice a:hover { color: #7d2c06; }
@media (max-width: 700px) {
  .examples-grid, .examples-criteria { grid-template-columns: 1fr; }
  .examples-card { padding: 22px; }
  .examples-criteria article { padding: 24px 20px; }
  .examples-notice { padding: 20px 18px; }
}
`;

export default function ExamplesPage() {
  return (
    <PageShell>
      <main className="info-page">
        <style dangerouslySetInnerHTML={{ __html: examplesStyles }} />
        <header className="info-hero">
          <p className="examples-eyebrow">Real provider outputs</p>
          <h1>Hear what the words can become.</h1>
          <div className="info-intro"><p>Each sample below came from an actual production-path test run using original lyrics and the same audio flow used by Rap Generator. Nothing plays until you press play.</p></div>
        </header>
        <section className="examples-grid" aria-label="Rap Generator audio examples">
          {sampleTracks.map((track) => (
            <article className="examples-card" key={track.id}>
              <p className="examples-card-usecase">{track.useCase}</p>
              <h3>{track.title}</h3>
              <p className="examples-card-excerpt">&ldquo;{track.excerpt}&rdquo;</p>
              <SamplePlayer track={track} />
              <Link className="examples-card-cta" href="/#studio">Make yours in the lyric studio</Link>
            </article>
          ))}
        </section>
        <section className="examples-criteria">
          <article><p className="examples-criteria-num">01</p><h2>Original input</h2><p>The test lyrics were written for these demos&mdash;not copied from an artist or commercial song.</p></article>
          <article><p className="examples-criteria-num">02</p><h2>Real output</h2><p>The MP3s are saved provider-test results, not a polished stock-audio placeholder.</p></article>
          <article><p className="examples-criteria-num">03</p><h2>Human review</h2><p>Generation can still mispronounce or miss the mood. Review every paid result before sharing it.</p></article>
        </section>
        <div className="examples-notice">
          <strong>Ready to write?</strong>
          <p>Start with free editable lyrics, then choose a credit pack or monthly plan only when the words feel right. <Link href="/#studio">Open the lyric studio.</Link> <Link href="/pricing">View pricing.</Link></p>
        </div>
      </main>
    </PageShell>
  );
}
