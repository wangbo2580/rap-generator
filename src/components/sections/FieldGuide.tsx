import styles from "./field-guide.module.css";

export type Chapter = readonly [string, ...string[]];
export function FieldGuide({ title, chapters, back, action }: {
  title: string; chapters: readonly Chapter[]; back: string; action: string;
}) {
  return <section className={styles.guide} aria-labelledby="guide-title">
    <div className={styles.index}>
      <p className="plain-eyebrow">Field notes</p>
      <h2 id="guide-title">{title}</h2>
      <nav aria-label="In this guide">{chapters.map(([heading], i) =>
        <a href={"#note-" + (i+1)} key={heading}><span>{String(i+1).padStart(2,"0")}</span>{heading}</a>)}</nav>
      <a href={back} className={styles.back}>{action} ↑</a>
    </div>
    <div>{chapters.map(([heading,...paragraphs],i)=>
      <section key={heading} id={"note-" + (i+1)}>
        <h3>{heading}</h3>
        {paragraphs.map((p,j)=>p.startsWith("> ") ? <blockquote key={j}>{p.slice(2)}</blockquote> : <p key={j}>{p}</p>)}
      </section>)}
      <a href={back} className={styles.back}>{action} ↑</a>
    </div>
  </section>
}
