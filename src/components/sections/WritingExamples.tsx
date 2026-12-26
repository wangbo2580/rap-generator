"use client";

import { useDraftField } from "./StudioTask";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { sampleTracks } from "@/lib/sample-tracks";
import { useStarter } from "./StudioStarter";
import styles from "./workshop.module.css";

const extraBars = [
  "Corner store closing, your light starts to fade,",
  "I point mine down at the tracks that we made.",
  "Left at the fence where the old court stood,",
  "Right past the stump where we learned we could.",
  "You used to hold the seat, counting to ten,",
  "Let go at seven and I never knew when.",
  "Now you lose a pedal on the last little climb,",
  "I put my feet down too, take your time.",
].join("\n");

export function LyricsExample({ example, brief }: { example: string; brief: string }) {
  const start = useStarter();
  const [verse, hook] = example.replace("[Verse 1]\n", "").split("\n\n[Hook]\n");
  const [parts, setParts] = useState([verse, extraBars, hook]);
  const [long, setLong] = useState(false);
  const [edited, setEdited] = useState(false);
  const bars = long ? "16 bars" : "8 bars";
  const lines = parts.filter((_, i) => i !== 1 || long).map(text => text.split("\n").filter(line => line.trim()).length);
  const lyrics = "[Verse 1]\n" + parts[0] + (long ? "\n" + parts[1] : "") + "\n\n[Hook]\n" + parts[2];
  return <section className={styles.panel} aria-label="Editable example">
    <div className={styles.row}>
      <h2>Saturday in the garage</h2>
      <div className={styles.actions}>{[false, true].map(value =>
        <button key={String(value)} aria-pressed={value === long} onClick={() => setLong(value)}>{value ? 16 : 8} bars</button>)}</div>
    </div>
    <p>{brief}</p>
    <div className={styles.grid}>
      <div>{parts.slice(0, long ? 2 : 1).map((text, i) =>
        <label key={i}>{i ? "Verse continued" : "Verse"} · {lines[i]} lines
          <textarea rows={8} value={text} maxLength={1100} onChange={e => {
            setEdited(true);
            setParts(parts.map((part, index) => index === i ? e.target.value : part));
          }} />
        </label>)}</div>
      <div>
        <label>Hook · {lines.at(-1)} lines
          <textarea rows={4} value={parts[2]} maxLength={800} onChange={e => {
            setEdited(true);
            setParts([parts[0], parts[1], e.target.value]);
          }} />
        </label>
        <p>Try cutting “off again” from line four. Say it over four taps and leave a beat for the eye roll.</p>
        <div className={styles.actions}>
          <button className={styles.primary} onClick={() => {
            if (start({ lyrics })) trackEvent("verse_kept", { variant: long ? "16" : "8", outcome: edited ? "edited" : "example" });
          }}>Use these lyrics</button>
          <button onClick={() => start({ story: brief, person: "My brother", tone: "confident", bars })}>Use this story</button>
        </div>
      </div>
    </div>
  </section>;
}

const turns = [
  "I beat the dinner bell, you barely found the pot,\nOne spin around the plate and every bite is hot.",
  "Every bite? That ice cube in the middle disagrees,\nYour plate is doing laps, your peas are still on freeze.",
  "You took six hours just to get the gravy right,\nI fed the whole block twice before they dimmed the light.",
  "They came back twice? That explains the line,\nThey brought your frozen dinners here to trade for mine.",
];

export function BattleExample() {
  const start = useStarter();
  const [text, setText] = useState(turns);
  const [two, setTwo] = useState(false);
  const speakers = ["Microwave Max", "Slow-Cook Sam"];
  const active = text.slice(0, two ? 4 : 2);
  const title = (i: number) => "Round " + (i < 2 ? 1 : 2) + " — " + speakers[i % 2];
  return <section className={styles.panel} aria-label="Kitchen battle">
    <div className={styles.row}>
      <h2>Speed vs. flavor</h2>
      <div className={styles.actions}>
        <button aria-pressed={!two} onClick={() => setTwo(false)}>1 round</button>
        <button aria-pressed={two} onClick={() => setTwo(true)}>2 rounds</button>
      </div>
    </div>
    <p>Fictional kitchen battle. Edit either turn. Try answering “every bite” with a different piece of evidence.</p>
    <div className={styles.grid}>{active.map((turn, i) =>
      <label key={i}>{title(i)}
        <textarea value={turn} rows={4} maxLength={760} onChange={e => setText(text.map((line, j) => i === j ? e.target.value : line))} />
      </label>)}</div>
    <div className={styles.actions}>
      <button className={styles.primary} disabled={active.some(line => !line.trim())} onClick={() => {
        if (start({ lyrics: active.map((line, i) => "[" + title(i) + "]\n" + line).join("\n\n") })) {
          trackEvent("battle_rounds_kept", { variant: two ? "two" : "one", outcome: active.some((line,i) => line !== turns[i]) ? "edited" : "example" });
        }
      }}>Keep {two ? "both rounds" : "this round"}</button>
      <button onClick={() => start({
        story: "Fictional kitchen rivals debate speed versus flavor. Max cooks in seconds and Sam takes all day.",
        person: speakers[0], responder: speakers[1], rounds: two ? "two short rounds each" : "one round each",
        limits: "Only joke about cooking. Leave out identity, appearance and private life.",
      })}>Try these rivals</button>
    </div>
  </section>;
}

const angles = [
  { id: "birthday-roast", label: "Always late", story: "A fictional adult friend arrives after the birthday candles go out. We saved a slice because the party starts when they walk in.", details: "Cold candles, a saved slice, a grand entrance" },
  { id: "roommate-mix", label: "Kitchen rules", story: "My fictional adult roommate claims the blue mug and sets six alarms, then sleeps through them all. End with our Tuesday pizza truce.", details: "Blue mug, six alarms, Tuesday pizza" },
];

export function DissExample() {
  const start = useStarter();
  const [index, setIndex] = useDraftField("WritingExamples.index", 0);
  const angle = angles[index];
  const sample = sampleTracks.find(t => t.id === angle.id)!;
  const [limits, setLimits] = useDraftField("WritingExamples.limits", "Leave out family, appearance, money and private details.");
  return <section className={styles.panel} aria-label="Diss track examples">
    <div className={styles.row}>
      <h2>Pick a running joke</h2>
      <div className={styles.actions}>{angles.map((a, i) =>
        <button key={a.id} aria-pressed={i === index} onClick={() => setIndex(i)}>{a.label}</button>)}</div>
    </div>
    <div className={styles.grid}>
      <div>
        <p>{angle.story}</p>
        <label>Off-limits topics<input maxLength={300} value={limits} onChange={e => setLimits(e.target.value)} /></label>
        <div className={styles.actions}><button className={styles.primary} onClick={() => start({ story: angle.story, limits, details: angle.details })}>Use this joke and limits</button></div>
      </div>
      <div className={styles.record}>
        <strong>{sample.title} · {sample.style}</strong>
        <p>“{sample.excerpt}”</p>
        <audio key={sample.id} controls preload="none" aria-label={sample.title} src={sample.src}
          onPlaying={() => trackEvent("sample_audio_play", { sample_id: sample.id, placement: "diss" })} />
        <small>Existing sample · Your own MP3 costs 100 Studio Credits after lyric approval. <a href="/pricing">See prices</a></small>
      </div>
    </div>
  </section>;
}
