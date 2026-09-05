import Link from "next/link";
import { LyricStudio } from "./LyricStudio";
import { FAQSection } from "./FAQSection";
import { PageShell } from "@/components/layout/PageShell";

type Mode = "rap" | "diss" | "roast";
export type ToolPageData = {
  eyebrow: string; title: string; description: string; mode: Mode; compact?: boolean;
  introTitle: string; intro: string; points: readonly [string, string][]; faqs: readonly (readonly [string, string])[];
};

export function ToolLanding({ data }: { data: ToolPageData }) {
  return <PageShell><main><ToolPageHero eyebrow={data.eyebrow} title={data.title} description={data.description} href="#studio" cta="Start writing — free" note="No card required · Private by default" /><LyricStudio defaultMode={data.mode} compact={data.compact} direct /><section className="task-section"><div><p className="plain-eyebrow">Built for this task</p><h2>{data.introTitle}</h2><p>{data.intro}</p></div><div className="task-points">{data.points.map(([title, text], index) => <article key={title}><span>0{index + 1}</span><h3>{title}</h3><p>{text}</p></article>)}</div></section><FAQSection faqs={data.faqs} title={`About the ${data.title.toLowerCase()}`} /><RelatedTools /></main></PageShell>;
}

export function ToolPageHero({ eyebrow, title, description, href, cta, note }: { eyebrow: string; title: string; description: string; href: string; cta: string; note: string }) {
  return <section className="subpage-hero tool-page-hero"><div className="tool-page-copy"><p className="plain-eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></div><div className="tool-page-action"><a className="button button-primary" href={href}>{cta}</a><span>{note}</span></div></section>;
}

export function RelatedTools() {
  const links = [["Rap Generator", "/"], ["Rap Lyrics Generator", "/rap-lyrics-generator"], ["Diss Track Generator", "/diss-track-generator"], ["Rap Name Generator", "/rap-name-generator"], ["AI Roast Generator", "/ai-roast-generator"]];
  return <section className="related-tools"><p className="plain-eyebrow">Keep creating</p><h2>Browse all rap tools</h2><div>{links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</div></section>;
}
