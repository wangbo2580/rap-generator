import type { ReactNode } from "react";

import { PageShell } from "./PageShell";

type Section = { title: string; content: ReactNode };

export function InfoPage({ eyebrow, title, intro, updated, notice, sections }: { eyebrow: string; title: string; intro: ReactNode; updated?: string; notice?: ReactNode; sections: Section[] }) {
  return (
    <PageShell>
      <main className="info-page">
        <header className="info-hero">
          <p className="plain-eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <div className="info-intro">{intro}</div>
          {updated ? <p className="updated">Last updated: {updated}</p> : null}
        </header>
        {notice ? <aside className="policy-notice"><strong>Pre-launch status</strong><div>{notice}</div></aside> : null}
        <div className="info-content">{sections.map((section) => <section key={section.title}><h2>{section.title}</h2><div>{section.content}</div></section>)}</div>
      </main>
    </PageShell>
  );
}

export function ContactBlock({ email }: { email: string }) {
  return <p><strong>Rap Generator</strong><br />Operated by an individual based in China<br /><a href={`mailto:${email}`}>{email}</a></p>;
}
