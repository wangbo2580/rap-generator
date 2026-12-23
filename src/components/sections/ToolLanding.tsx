import Link from "next/link";
import type { ReactNode } from "react";
import { LyricStudio, type StudioRefill } from "./LyricStudio";
import { FAQSection } from "./FAQSection";
import { PageShell } from "@/components/layout/PageShell";
import { HashLink } from "@/components/ui/HashLink";
import type { StudioVariant } from "@/lib/lyrics-brief";

type Mode = "rap" | "diss" | "roast";
type ProofExample = {
  eyebrow: string;
  title: string;
  description: string;
  briefLabel: string;
  brief: string;
  resultLabel: string;
  result: string;
  notes: readonly string[];
};

export type ToolPageData = {
  eyebrow: string;
  title: string;
  description: string;
  mode: Mode;
  compact?: boolean;
  studioVariant?: StudioVariant;
  introTitle: string;
  intro: string;
  points: readonly [string, string][];
  proof?: ProofExample;
  studioFirst?: {
    className: string;
    example: ReactNode;
    refill?: StudioRefill;
  };
  exercise?: ReactNode;
  starter?: ReactNode;
  afterProof?: ReactNode;
  faqs: readonly (readonly [string, string])[];
  studioReturnLabel?: string;
  links?: readonly (readonly [string, string])[];
  storyPlaceholder?: string;
  briefNote?: string;
  cta?: string;
  note?: string;
};

export function ToolLanding({ data, children }: { data: ToolPageData; children?: ReactNode }) {
  const { studioFirst } = data;
  const studioProps = {
    exercise: data.exercise,
    starter: data.starter,
    defaultMode: data.mode,
    compact: data.compact,
    direct: true,
    variant: data.studioVariant,
    storyPlaceholder: data.storyPlaceholder,
    briefNote: data.briefNote,
  };
  const belowStudio = (
    <>
        {studioFirst?.example}
        <section className="task-section">
          <div><p className="plain-eyebrow">{studioFirst ? data.eyebrow : "Built for this task"}</p><h2>{data.introTitle}</h2><p>{data.intro}</p></div>
          <div className="task-points">{data.points.map(([title, text], index) => <article key={title}><span>0{index + 1}</span><h3>{title}</h3><p>{text}</p></article>)}</div>
        </section>
        {data.proof ? <ToolProof proof={data.proof} /> : null}
        {data.afterProof}
        <FAQSection faqs={data.faqs} title={`About the ${data.title.toLowerCase()}`} />
        {data.studioReturnLabel ? (
          <div className="subpage-hero">
            <HashLink className="button button-primary" href="#studio">{data.studioReturnLabel}</HashLink>
          </div>
        ) : null}
        {data.links?.length ? <ToolPaths links={data.links} /> : null}
        <RelatedTools />
        {children}
    </>
  );

  return (
    <PageShell>
      <main className={studioFirst?.className}>
        {studioFirst ? (
          <header><h1>{data.title}</h1><p>{data.description}</p></header>
        ) : (
          <ToolPageHero eyebrow={data.eyebrow} title={data.title} description={data.description} href={data.starter ? "#draft-form" : "#studio"} cta={data.cta ?? "Start writing — free"} note={data.note ?? "No card required · Private by default"} />
        )}
        {studioFirst?.refill ? (
          <LyricStudio {...studioProps} refill={studioFirst.refill}>{belowStudio}</LyricStudio>
        ) : (
          <>
            <LyricStudio {...studioProps} />
            {belowStudio}
          </>
        )}
      </main>
    </PageShell>
  );
}

function ToolProof({ proof }: { proof: ProofExample }) {
  return (
    <section className="tool-proof-section">
      <div className="tool-proof-copy">
        <p className="plain-eyebrow">{proof.eyebrow}</p>
        <h2>{proof.title}</h2>
        <p>{proof.description}</p>
        <ul>{proof.notes.map((note) => <li key={note}>{note}</li>)}</ul>
      </div>
      <div className="tool-proof-example">
        <div><span>{proof.briefLabel}</span><p>{proof.brief}</p></div>
        <div><span>{proof.resultLabel}</span><pre>{proof.result}</pre></div>
      </div>
    </section>
  );
}

export function ToolPageHero({ eyebrow, title, description, href, cta, note }: { eyebrow: string; title: string; description: string; href: string; cta: string; note: string }) {
  return <section className="subpage-hero tool-page-hero"><div className="tool-page-copy"><p className="plain-eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></div><div className="tool-page-action"><HashLink className="button button-primary" href={href}>{cta}</HashLink><span>{note}</span></div></section>;
}

function ToolPaths({ links }: { links: readonly (readonly [string, string])[] }) {
  return <section className="tool-paths"><p className="plain-eyebrow">From this page</p><h2>Choose the next rap task</h2><div>{links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</div></section>;
}

export function RelatedTools() {
  const links = [["Rap Generator", "/"], ["AI Rap Generator", "/ai-rap-generator"], ["Rap Song Generator", "/rap-song-generator"], ["AI Rap Song Generator", "/ai-rap-song-generator"], ["Birthday Rap", "/birthday-rap-generator"], ["Tribute Rap", "/tribute-rap-generator"], ["Friend-Group Rap", "/friend-group-rap-generator"], ["Rap Line Generator", "/rap-line-generator"], ["Rap Hook Generator", "/rap-hook-generator"], ["Rap Verse Generator", "/rap-verse-generator"], ["Rap Lyrics Generator", "/rap-lyrics-generator"], ["AI Rap Lyrics Generator", "/ai-rap-lyrics-generator"], ["Rap Song Lyrics Generator", "/rap-song-lyrics-generator"], ["Freestyle Rap Generator", "/freestyle-rap-generator"], ["Rap Battle Generator", "/rap-battle-generator"], ["Diss Track Generator", "/diss-track-generator"], ["Rap Name Generator", "/rap-name-generator"], ["AI Roast Generator", "/ai-roast-generator"]];
  return <section className="related-tools"><p className="plain-eyebrow">Keep creating</p><h2>Browse all rap tools</h2><div>{links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</div></section>;
}
