import Link from "next/link";

import { sampleTracks } from "@/lib/sample-tracks";

import { SamplePlayer } from "./SamplePlayer";

export function SampleShowcase() {
  return (
    <section className="sample-section sample-showcase" id="samples">
      <div className="sample-showcase-heading">
        <div><p className="plain-eyebrow light">Hear the result</p><h2>Real stories sound better than generic prompts.</h2></div>
        <div><p>These are real production-path test outputs made from the same kind of briefs the product uses. No autoplay, no free generation cost, and no artist imitation.</p><Link href="/examples">Hear all sample details</Link></div>
      </div>
      <div className="sample-track-grid">
        {sampleTracks.slice(1).map((track) => (
          <article className="sample-track-card" key={track.id}>
            <div className="sample-track-top"><span>{track.useCase}</span><i aria-hidden="true" /></div>
            <h3>{track.title}</h3>
            <p>&ldquo;{track.excerpt}&rdquo;</p>
            <SamplePlayer track={track} />
          </article>
        ))}
      </div>
    </section>
  );
}
