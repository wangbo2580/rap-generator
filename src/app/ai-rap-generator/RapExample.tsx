import Link from "next/link";
import { rapExample, type RapExampleDelivery } from "./rap-example";
import styles from "./rap-generator.module.css";

const deliveryLabels: Record<RapExampleDelivery, string> = {
  conversational: "Conversational",
  punchy: "Punchy",
};

export function RapExample() {
  const { scene, verified, deliveryAnswer, narratorLink } = rapExample;

  return (
    <article className={styles.example}>
      <section className={styles.scene}>
        <div>
          <h2>{scene.title}</h2>
          <p>{scene.intro}</p>
        </div>
        <div className={styles.brief}>
          <h3>What should the rap be about?</h3>
          <blockquote>{scene.story}</blockquote>
          <dl className={styles.details}>
            <div><dt>Point of view</dt><dd>First person — I</dd></div>
            <div><dt>Hook anchor</dt><dd>“{scene.hookAnchor}”</dd></div>
          </dl>
        </div>
      </section>

      {verified ? (
        <>
          <section className={styles.comparison}>
            <h2>Two deliveries, the same four lines of Verse 1</h2>
            <p>Compare lines {verified.verse1StartLine}–{verified.verse1StartLine + 3} from each draft. Only the Delivery setting changed. The notes are suggestions for reading the words aloud, not measured audio timing.</p>
            <div className={styles.takes}>
              {verified.comparison.map(({ delivery, lines, notes }) => (
                <article className={styles.take} key={delivery}>
                  <h3>{deliveryLabels[delivery]}</h3>
                  <ol start={verified.verse1StartLine}>
                    {lines.map((line, index) => <li key={index}>{line}</li>)}
                  </ol>
                  <dl className={styles.details}>
                    <div><dt>Pauses</dt><dd>{notes.pauses}</dd></div>
                    <div><dt>Emphasis</dt><dd>{notes.stresses}</dd></div>
                    <div><dt>Chorus entry</dt><dd>{notes.chorusEntry}</dd></div>
                  </dl>
                </article>
              ))}
            </div>
          </section>

          <section className={styles.draft}>
            <h2>One draft, from the first verse to the second</h2>
            <p>Delivery: {deliveryLabels[verified.draft.source]}</p>
            <div className={styles.lyrics}>
              {verified.draft.sections.map(({ label, text }) => (
                <section key={label}>
                  <h3>{label}</h3>
                  <p>{text}</p>
                </section>
              ))}
            </div>
          </section>
        </>
      ) : null}

      <section className={styles.answer}>
        <h2>{deliveryAnswer.question}</h2>
        <div>
          <p>{deliveryAnswer.answer}</p>
          <Link href={narratorLink.href}>{narratorLink.label}</Link>
        </div>
      </section>
    </article>
  );
}
