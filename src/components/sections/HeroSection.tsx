import { CheckCircle, LockKey } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";

import { BeatEyebrow } from "@/components/ui/BeatEyebrow";
import { TrackedLink } from "@/components/ui/TrackedLink";

export function HeroSection() {
  return (
    <section className="hero" id="top">
      <div className="hero-copy">
        <BeatEyebrow />
        <h1><span>Turn Your</span><span>Story Into Rap</span></h1>
        <p className="hero-lede">Tell us what happened, who it&apos;s for, and the details only your people know. Get editable lyrics free, then turn the version you approve into a song.</p>
        <TrackedLink className="button button-primary hero-cta" href="#studio" location="hero">Write My Rap — Free</TrackedLink>
        <p className="microcopy">No card required. Audio is optional.</p>
        <p className="use-case-line"><CheckCircle size={23} weight="fill" aria-hidden="true" />For roasts, tributes, inside jokes, and short videos.</p>
      </div>
      <div className="story-visual" aria-label="A real moment becoming editable rap bars">
        <div className="photo-arch"><Image src="/images/friends-rooftop.webp" alt="Five friends laughing together at a rooftop gathering" fill priority sizes="(max-width: 1000px) 100vw, 54vw" /></div>
        <div className="lyric-ribbon">
          <Image className="ribbon-mark" src="/images/rap-bars-mark.png" alt="" width={64} height={64} />
          <div className="lyric-copy"><span>Verse</span><p>Same crew, new chapter, still laughing too loud—</p><span>Hook</span><p>Turn that little moment up for the whole crowd.</p></div>
          <a className="sample-status" href="/examples"><span><LockKey size={17} weight="bold" aria-hidden="true" /></span>Sample being verified</a>
        </div>
      </div>
    </section>
  );
}
