import type { Metadata } from "next";
import Link from "next/link";

import { PageShell } from "@/components/layout/PageShell";
import { SamplePlayer } from "@/components/sections/SamplePlayer";
import { sampleTracks } from "@/lib/sample-tracks";

export const metadata: Metadata = { title: "Rap Examples", description: "Listen to real Rap Generator provider-test outputs for inside jokes, birthday roasts, short videos, and fast flows.", alternates: { canonical: "/examples" } };

export default function ExamplesPage() {
  return (
    <PageShell>
      <main className="info-page">
        <header className="info-hero">
          <p className="plain-eyebrow">Real provider outputs</p>
          <h1>Hear what the words can become.</h1>
          <div className="info-intro"><p>Each sample below came from an actual production-path test run using original lyrics and the same audio flow used by Rap Generator. Nothing plays until you press play.</p></div>
        </header>
        <section className="sample-track-grid examples-track-grid" aria-label="Rap Generator audio examples">
          {sampleTracks.map((track) => (
            <article className="sample-track-card" key={track.id}>
              <div className="sample-track-top"><span>{track.useCase}</span><i aria-hidden="true" /></div>
              <h3>{track.title}</h3>
              <p>&ldquo;{track.excerpt}&rdquo;</p>
              <SamplePlayer track={track} />
            </article>
          ))}
        </section>
        <section className="criteria-grid">
          <article><span>01</span><h2>Original input</h2><p>The test lyrics were written for these demos—not copied from an artist or commercial song.</p></article>
          <article><span>02</span><h2>Real output</h2><p>The MP3s are saved provider-test results, not a polished stock-audio placeholder.</p></article>
          <article><span>03</span><h2>Human review</h2><p>Generation can still mispronounce or miss the mood. Review every paid result before sharing it.</p></article>
        </section>
        <div className="policy-notice"><strong>Ready to write?</strong><div>Start with free editable lyrics, then choose a credit pack or monthly plan only when the words feel right. <Link href="/#studio">Open the lyric studio.</Link> <Link href="/pricing">View pricing.</Link></div></div>
      </main>
    </PageShell>
  );
}
