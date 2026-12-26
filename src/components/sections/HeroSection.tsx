import { CheckCircle, MicrophoneStage, MusicNotesSimple, Waveform } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";

import { BeatEyebrow } from "@/components/ui/BeatEyebrow";
import { TrackedLink } from "@/components/ui/TrackedLink";
import { featuredSample } from "@/lib/sample-tracks";

import { SamplePlayer } from "./SamplePlayer";

export function HeroSection() {
  return (
    <section className="hero" id="top">
      <div className="hero-copy">
        <BeatEyebrow />
        <h1><span>Rap Lyrics</span>{" "}<span>Generator</span></h1>
        <p className="hero-lede">Tell one story. Write a free verse and hook, edit every line, or check the structure of your own lyrics.</p>
        <div className="hero-actions">
          <TrackedLink className="button button-primary hero-cta" href="#writing-job" location="hero"><MicrophoneStage size={21} weight="bold" aria-hidden="true" />Write My Rap — Free</TrackedLink>
          <p className="hero-promise"><MusicNotesSimple size={23} weight="duotone" aria-hidden="true" /><span><a href="#write-text" style={{textDecoration:"underline"}}>I have lyrics</a> · <a href="#write-song" style={{textDecoration:"underline"}}>Plan a full song</a></span></p>
        </div>
        <p className="microcopy">No card required. Optional MP3 with vocals and beat · 100 credits.</p>
        <p className="use-case-line"><CheckCircle size={23} weight="fill" aria-hidden="true" />For roasts, tributes, inside jokes, and short videos.</p>
      </div>
      <div className="story-visual" aria-label="A real moment becoming editable rap bars">
        <div className="photo-arch"><Image src="/images/friends-home-studio-v2.jpg" alt="Four friends making a playful rap together in a warm home studio" fill priority sizes="(max-width: 1000px) 100vw, 54vw" /></div>
        <div className="lyric-ribbon">
          <Image className="ribbon-mark" src="/images/rap-bars-mark.png" alt="" width={64} height={64} />
          <div className="sample-context">
            <span className="sample-context-label">The moment we started with</span>
            <p>Roommates, a blue mug, Tuesday pizza, and the alarm that rings at six.</p>
            <div className="lyric-copy"><span>Hook</span><p>Three little clues in the roommate mix.</p></div>
          </div>
          <div className="sample-result">
            <span><Waveform size={15} weight="bold" aria-hidden="true" />Hear the generated rap</span>
            <SamplePlayer track={featuredSample} compact />
          </div>
        </div>
      </div>
    </section>
  );
}
