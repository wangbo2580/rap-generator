"use client";

import { arrangeBattle, replyCue } from "@/lib/battle-script";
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

const reverseTurns = [
  "An empty plate? They took one bite and ran.\nMy queue goes round the block before you heat the pan.",
  "One pot on the stove and the whole street knows,\nBy the time your timer rings, my empty plate shows.",
  "A second helping? Look who’s back in line.\nYour chef came down the block to get a taste of mine.",
  "A queue that long for a dinner this small?\nI had time for a second helping before your first call.",
];

export function BattleExample() {
  const start = useStarter();
  const [edits, setEdits] = useState<Record<number, string>>({});
  const [two, setTwo] = useState(false);
  const [names, setNames] = useState(["Microwave Max", "Slow-Cook Sam"]);
  const [reversed, reverse] = useState(false);
  const [copied, setCopied] = useState("");
  const defaults = reversed ? reverseTurns : turns;
  const text = defaults.map((line, i) => edits[i] ?? line);
  const { turns: active, ready, validNames, lyrics } = arrangeBattle(names, text, reversed, two);
  const [first, second] = reversed ? [1, 0] : [0, 1];
  const edited = active.some(({ slot }) => edits[slot] !== undefined);

  function chooseLength(value: boolean) {
    setTwo(value);
    setCopied("");
  }

  function next(i: number) {
    if (i === 2) chooseLength(true);
    requestAnimationFrame(() => {
      const field = document.getElementById("battle-turn-" + i);
      field?.focus();
      field?.scrollIntoView({ block: "center" });
    });
    trackEvent("battle_turn_next", { variant: i === 2 ? "continue" : "answer" });
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(lyrics);
      setCopied("Copied the script with both names.");
      trackEvent("copy_result_click", { mode: "battle" });
    } catch {
      setCopied("Copy blocked. Select the script below to copy it manually.");
    }
  }

  return <section className={styles.panel} aria-label="Kitchen battle" data-clarity-mask="true">
    <div className={styles.row}>
      <h2>Speed vs. flavor</h2>
      <div className={styles.actions}>
        <button aria-pressed={!two} onClick={() => chooseLength(false)}>1 round</button>
        <button aria-pressed={two} onClick={() => chooseLength(true)}>2 rounds</button>
      </div>
    </div>
    <p>Fictional kitchen battle. Edit either turn. Try answering “every bite” with a different piece of evidence.</p>
    <div className={styles.grid}>
      {["Fast cook", "Slow cook"].map((role, i) => <label key={role}>{role}
        <input autoComplete="off" value={names[i]} maxLength={36} onChange={e => {
          setNames(names.map((name, j) => i === j ? e.target.value : name));
          setCopied("");
        }} />
      </label>)}
    </div>
    <div className={styles.actions}>
      <button type="button" onClick={() => {
        reverse(!reversed);
        setCopied("");
        trackEvent("battle_opener_swapped", { variant: reversed ? "fast" : "slow" });
      }}>Swap opener</button>
      <small>Sample turns change with the opener. Your edits stay with each cook.</small>
    </div>
    {!validNames && <p role="alert">Give each cook a different name before keeping the script.</p>}
    {edited && <p>Read each reply against the new opening. You can rewrite either part below.</p>}
    {active.map((_, i) => i % 2 === 0 &&
      <div key={i} className={styles.grid} style={{ marginTop: 18 }}>
        {[active[i], active[i + 1]].map((part, offset) => {
          const pos = i + offset;
          const cue = pos > 0 ? replyCue(active[pos - 1].text) : "";
          return <div key={part.slot}>
            <label htmlFor={"battle-turn-" + pos}>{part.title} · {offset ? "Answer" : "Opening"}</label>
            {cue && <p id={"cue-" + pos}>Answer <q>{cue}</q></p>}
            <textarea id={"battle-turn-" + pos} aria-describedby={cue ? "cue-" + pos : undefined}
              value={part.text} rows={4} maxLength={760} onChange={e => {
                setEdits({ ...edits, [part.slot]: e.target.value });
                setCopied("");
              }} />
            {pos < 3 && <div className={styles.actions}>
              <button type="button" disabled={!part.text.trim()} onClick={() => next(pos + 1)}>
                {pos === 1 ? "Continue to round 2" : "Write reply " + (i / 2 + 1)}
              </button>
            </div>}
          </div>;
        })}
      </div>)}
    <div className={styles.actions}>
      <button className={styles.primary} disabled={!ready} onClick={() => {
        if (start({ lyrics })) trackEvent("battle_rounds_kept", { variant: two ? "two" : "one", outcome: edited ? "edited" : "example" });
      }}>Keep {two ? "both rounds" : "this round"}</button>
      <button disabled={!ready} onClick={copy}>Copy battle script</button>
      <button disabled={!validNames} onClick={() => start({
        story: "Fictional kitchen rivals debate speed versus flavor. " + names[0].trim() + " cooks in seconds and " + names[1].trim() + " takes all day.",
        person: names[first].trim(), responder: names[second].trim(), rounds: two ? "two short rounds each" : "one round each",
        limits: "Only joke about cooking. Leave out identity, appearance and private life.",
      })}>Try these rivals</button>
    </div>
    {copied && <p role="status">{copied}</p>}
    {copied.startsWith("Copy blocked") && <pre className={styles.pair}>{lyrics}</pre>}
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
