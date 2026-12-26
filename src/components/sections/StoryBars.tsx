"use client";

import { useDraftField } from "./StudioTask";

import { useEffect, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { jokes, lifetime, perspectives, readRoast, roast, roastKey, scenes, usable } from "@/lib/story-bars";
import { useStarter } from "./StudioStarter";
import styles from "./workshop.module.css";

function DraftActions({ text, mode }: { text: string; mode: "verse" | "roast" }) {
  const start = useStarter();
  const [notice, tell] = useState("");
  const valid = usable(text);
  useEffect(() => tell(""), [text]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      tell("Copied your edited bars.");
      trackEvent("copy_result_click", { mode });
    } catch { tell("Select the draft above and copy it manually."); }
  }
  function useDraft() {
    if (mode === "verse") {
      if (start({ lyrics: text })) trackEvent("verse_loaded", { mode });
      return;
    }
    if (start({ lyrics: text })) {
      trackEvent("roast_loaded", { mode: "diss" });
      return;
    }
    try {
      const old = readRoast(sessionStorage.getItem(roastKey), Date.now());
      if (old && old !== text && !confirm("Replace the roast waiting for review in Diss?")) return;
      sessionStorage.setItem(roastKey, JSON.stringify({ lyrics: text, until: Date.now() + lifetime }));
      trackEvent("roast_sent", { mode, destination: "diss" });
      location.assign("/diss-track-generator#studio");
    } catch { tell("This tab can’t carry your draft. Copy your bars and paste them into Diss."); }
  }
  return <>
    <div className={styles.actions}>
      <button disabled={!valid} className={styles.primary} onClick={useDraft}>{mode === "verse" ? "Keep this verse in the editor" : "Review in Diss"}</button>
      <button disabled={!text.trim()} onClick={copy}>Copy my bars</button>
      <a href="#draft-form">AI draft options</a>
    </div>
    <p role="status">{notice || (!valid ? "Write at least 20 characters to continue in the editor." : "This exercise uses editable examples. No AI request or credits used.")}</p>
  </>;
}

export function VerseWorkshop() {
  const [scene, setScene] = useDraftField("StoryBars.scene", scenes[0]);
  const [voice, choose] = useDraftField("StoryBars.voice", 0);
  const [edits, setEdits] = useDraftField<(string | undefined)[]>("StoryBars.edits", []);
  const { place, moment, quote } = scene;
  const versions = perspectives(place, moment, quote);
  const valid = [place, moment, quote].every(s => s.trim());
  const text = edits[voice] ?? versions[voice];
  function change(next: typeof scene) {
    if (edits.some(s => s !== undefined) && !confirm("Rebuild both views with the new scene? Your edited lines here will be replaced.")) return;
    setEdits([]); setScene(next);
  }
  return <section className={styles.panel} aria-label="Verse perspectives" data-clarity-mask="true">
    <h2>Two sides of one night</h2>
    <p>Tell the same moment as the person taking the risk or the friend watching. Each version keeps the scene and the words someone said.</p>
    <div className={styles.actions}>{scenes.map(s =>
      <button key={s.label} aria-pressed={scene === s} onClick={() => {
        if (scene === s || (!scenes.includes(scene) && !confirm("Replace your scene with this example?"))) return;
        change(s);
      }}>{s.label}</button>)}</div>
    <div className={styles.storyFields}>
      <label>Where it happened<input maxLength={70} value={place} onChange={e => change({ ...scene, place: e.target.value })}/></label>
      <label>What changed<input maxLength={125} value={moment} onChange={e => change({ ...scene, moment: e.target.value })}/></label>
      <label>Words from a friend<input maxLength={90} value={quote} onChange={e => change({ ...scene, quote: e.target.value })}/></label>
    </div>
    {valid ? <>
      <div className={styles.picks}>{["My view", "My friend’s view"].map((name,i) =>
        <button key={name} className={styles.voice} aria-pressed={voice === i} onClick={() => {
          choose(i); trackEvent("verse_view_chosen", { mode: "verse", variant: i ? "friend" : "self" });
        }}><strong>{name}</strong><span>{(edits[i] ?? versions[i]).split("\n").slice(0,2).join("\n") || "Empty draft"}</span></button>)}</div>
      <label>Edit {voice ? "my friend’s view" : "my view"}<textarea rows={8} maxLength={3500} value={text} onChange={e => {
        const next = edits.slice(); next[voice] = e.target.value; setEdits(next);
      }}/></label>
      <small>Switch views to compare. Each keeps its own edits until you change the scene or leave this page.</small>
      <DraftActions mode="verse" text={text}/>
    </> : <p role="status">Complete all three details to compare both views.</p>}
  </section>;
}

export function RoastWorkshop() {
  const [setup, setSetup] = useDraftField("StoryBars.setup", jokes[0].line);
  const [turn, setTurn] = useDraftField("StoryBars.turn", jokes[0].twist);
  const [self, flip] = useDraftField("StoryBars.self", false);
  const [edited, edit] = useDraftField<string | undefined>("StoryBars.edited", undefined);
  const text = edited ?? roast(setup, turn, self);
  const ready = !!setup.trim() && !!turn.trim();
  function reset() {
    if (edited !== undefined && !confirm("Rebuild these four bars? This replaces your edits here.")) return false;
    edit(undefined); return true;
  }
  return <section className={styles.panel} aria-label="Friendly roast workshop" data-clarity-mask="true">
    <h2>Turn a joke into four bars</h2>
    <p>Pick a harmless habit of a consenting adult friend or fictional rival. Joke about the situation. Leave out names, private details, appearance and identity.</p>
    <div className={styles.actions}>{jokes.map(j =>
      <button key={j.label} aria-pressed={setup === j.line && turn === j.twist} onClick={() => {
        if (setup === j.line && turn === j.twist) return;
        if (!jokes.some(x => x.line === setup && x.twist === turn) && !confirm("Replace your joke with this example?")) return;
        if (reset()) {setSetup(j.line); setTurn(j.twist);}
      }}>{j.label}</button>)}</div>
    <div className={styles.storyFields}>
      <label>Your one-line joke<input maxLength={180} value={setup} onChange={e => {if (reset()) setSetup(e.target.value);}}/></label>
      <label>Exaggerate the scene<input maxLength={180} value={turn} onChange={e => {if (reset()) setTurn(e.target.value);}}/></label>
    </div>
    <div className={styles.actions}>{["End with a compliment", "Turn it back on me"].map((name,i) =>
      <button key={name} aria-pressed={self === !!i} onClick={() => {
        if (self !== !!i && reset()) {flip(!!i);trackEvent("roast_ending_chosen", { mode: "roast", variant: i ? "self" : "friend" });}
      }}>{name}</button>)}</div>
    {ready ? <>
      <label>Edit or remove any line<textarea rows={5} maxLength={3500} value={text} onChange={e => edit(e.target.value)}/></label>
      <small>Read it back. Would they laugh too? Keep the lines that land, then continue in the editor on this page.</small>
      <DraftActions text={text} mode="roast"/>
    </> : <p role="status">Add both the joke and the twist to build your draft.</p>}
  </section>;
}

export function RoastPickup() {
  const start = useStarter();
  const [incoming, set] = useState("");
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(roastKey);
      const value = readRoast(raw, Date.now());
      if (!value) { if (raw) sessionStorage.removeItem(roastKey); return; }
      set(value);
      const timer = setTimeout(() => {
        if (sessionStorage.getItem(roastKey) === raw) sessionStorage.removeItem(roastKey);
        set("");
      }, JSON.parse(raw!).until - Date.now());
      return () => clearTimeout(timer);
    } catch { /* Keep the regular editor available. */ }
  }, []);
  if (!incoming) return null;
  function clear() {
    set("");
    try {sessionStorage.removeItem(roastKey);} catch { /* Storage unavailable. */ }
  }
  return <section className={styles.panel} aria-label="Review incoming roast" data-clarity-mask="true">
    <h2>Your roast, ready for review</h2>
    <p className={styles.pair}>{incoming}</p>
    <p>Keep the joke if it lands. You can add a hook or cut a line in the editor.</p>
    <div className={styles.actions}><button className={styles.primary} onClick={() => {
      try {
        if (readRoast(sessionStorage.getItem(roastKey),Date.now()) !== incoming) {set("");return;}
      } catch {set("");return;}
      if (start({lyrics:incoming})) {clear();trackEvent("roast_loaded",{mode:"diss"});}
    }}>Use roast in Diss editor</button><button onClick={clear}>Discard incoming roast</button></div>
  </section>;
}
