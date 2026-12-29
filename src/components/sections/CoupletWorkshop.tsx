"use client";

import { useDraftField } from "./StudioTask";

import { useEffect, useRef, useState } from "react";
import { useStarter } from "./StudioStarter";
import { splitEnding } from "@/lib/line-edits";
import { angles, battleKey, families, nextLines, pendingPick, sets, suggestedFamily } from "@/lib/couplets";
import { trackEvent } from "@/lib/analytics";
import styles from "./workshop.module.css";

export function CoupletWorkshop({ battle = false }: { battle?: boolean }) {
  const start = useStarter();
  const [topic, setTopic] = useDraftField("CoupletWorkshop.topic", 0);
  const [opening, setOpening] = useDraftField("CoupletWorkshop.opening", battle ? sets[0].setup : "I ran three blocks for the last train.");
  const [family, setFamily] = useDraftField("CoupletWorkshop.family", 0);
  const [index, select] = useDraftField("CoupletWorkshop.index", 0);
  const [edits, edit] = useDraftField<Record<string,string>>("CoupletWorkshop.edits", {});
  const [message, tell] = useState("");
  const endingInput = useRef<HTMLInputElement>(null);
  const preview = useRef<HTMLParagraphElement>(null);
  const mode = battle ? "punchline" : "next_line";
  const options = battle ? sets[topic].ends : nextLines(opening, family);
  const key = (i: number) => (battle ? topic : family) + "-" + options[i];
  const ending = edits[key(index)] ?? options[index];
  const [locks, lock] = useDraftField<Record<string,boolean>>("CoupletWorkshop.locks", {});
  const parts = splitEnding(ending);
  const locked = !battle && parts && locks[key(index)];
  const lyrics = opening + "\n" + ending;
  const valid = !!opening.trim() && !!ending.trim();
  function choose(i: number) {
    select(i); tell("");
    trackEvent("couplet_choice", { mode, variant: String(i+1) });
  }
  async function copy(single: boolean) {
    try {
      await navigator.clipboard.writeText(single ? ending : lyrics);
      tell(single ? "Ending copied." : "Both lines copied.");
      trackEvent("copy_result_click", { mode, variant: single ? "ending" : "pair" });
    } catch {
      if (single && locked) {
        const range = document.createRange();
        const node = preview.current?.firstChild;
        if (node) {
          range.setStart(node, opening.length+1); range.setEnd(node, lyrics.length);
          const s = window.getSelection(); s?.removeAllRanges(); s?.addRange(range);
        }
      } else if (single) {
        endingInput.current?.focus();
        endingInput.current?.select();
      } else if (preview.current) {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(preview.current);
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      tell(single ? "Copy the selected ending manually." : "Copy the selected pair manually.");
    }
  }
  function send() {
    if (!battle) {
      if (start({ lyrics })) trackEvent("couplet_loaded", { mode });
      return;
    }
    try {
      const old = pendingPick(sessionStorage.getItem(battleKey), Date.now());
      if (old && old !== lyrics && !confirm("Replace the pair waiting for review in Battle?")) return;
      sessionStorage.setItem(battleKey, JSON.stringify({ lyrics, until: Date.now()+600000 }));
      trackEvent("couplet_sent", { mode, destination: "battle" });
      location.assign("/rap-battle-generator#studio");
    } catch { tell("This tab can’t carry your lines. Copy them and paste into the battle editor."); }
  }

  return <section className={styles.panel} aria-label={battle ? "Punchline picker" : "Next line picker"} data-clarity-mask="true">
    <h2>{battle ? "One setup, three punchlines" : "Two ways to follow your line"}</h2>
    <p>{battle ? "Choose a premise or rewrite the setup. Try the same pause before each payoff." : "Paste a bar or try the example. Pick a rhyme, then edit either ending."}</p>
    {battle && <div className={styles.actions}>{sets.map((set, i) =>
      <button key={set.label} aria-pressed={topic === i} onClick={() => {
        if (opening !== sets[topic].setup && !confirm("Replace your setup with this example?")) return;
        setTopic(i);setOpening(set.setup);select(0);tell("");
      }}>{set.label}</button>)}</div>}
    <div className={battle ? undefined : styles.grid}>
      <label>{battle ? "Your setup" : "Your last line"}
        <input maxLength={240} value={opening} onChange={e => {
          const value = e.target.value;
          setOpening(value);tell("");
          const match = suggestedFamily(value);
          if (!battle && match >= 0) setFamily(match);
        }}/>
      </label>
      {!battle && <label>End sound
        <select value={family} onChange={e => {setFamily(Number(e.target.value));select(0);tell("");trackEvent("line_sound_change", { mode });}}>
          {families.map((words,i) => <option value={i} key={words[0]}>{words.slice(0,3).join(" / ")}</option>)}
        </select>
      </label>}
    </div>
    {!battle && suggestedFamily(opening) !== family && <small>Using your selected sound. Read it aloud to check the rhyme.</small>}
    <div className={styles.picks}>{options.map((text,i) =>
      <button key={key(i)} aria-pressed={index===i} onClick={()=>choose(i)}>
        <strong>{battle ? angles[i] : i===0 ? "A" : "B"}</strong>
        <span>{edits[key(i)] ?? text}</span>
      </button>)}</div>
    {locked && parts ? <label>Rewrite before “{parts.word}”
      <input aria-label="Words before locked ending" maxLength={239-parts.word.length-parts.tail.length} value={parts.prefix.replace(/ $/,"")}
        onChange={e=>{
          const next=e.target.value;
          edit({...edits,[key(index)]:(next ? next+" " : "")+parts.word+parts.tail});
          tell("");
        }} />
    </label> : <label>Edit the ending<input ref={endingInput} maxLength={240} value={ending} onChange={e=>{edit({...edits,[key(index)]:e.target.value});tell("");}}/></label>}
    {!battle && <div className={styles.actions}>
      <button type="button" aria-pressed={!!locked} disabled={!parts || parts.word.length+parts.tail.length>=239} onClick={()=>{
        lock({...locks,[key(index)]:!locked});tell("");
        trackEvent("ending_lock",{mode,variant:locked?"off":"on"});
      }}>{locked ? "Unlock last word" : "Lock last word"}</button>
      <small>{locked ? "Only the words before the ending will change." : "Lock this option’s final word and punctuation."}</small>
    </div>}
    <p className={styles.pair} aria-live="polite" ref={preview}>{valid ? lyrics : "Fill in both lines to continue."}</p>
    <div className={styles.actions}>
      <button className={styles.primary} disabled={!valid} onClick={send}>{battle ? "Take both lines to Battle" : "Edit both lines in the studio"}</button>
      {!battle && <button disabled={!valid} onClick={() => copy(true)}>Copy just the ending</button>}
      <button disabled={!valid} onClick={() => copy(false)}>Copy both lines</button>
      <a href="#draft-form">AI draft options</a>
    </div>
    <p role="status">{message || "Free editable examples. No AI draft or credits used."}</p>
    {battle && <small>Battle lets you review this pair before replacing a draft. The handoff is available in this tab for ten minutes.</small>}
  </section>;
}

export function BattlePickup() {
  const start = useStarter();
  const [value, set] = useState("");
  useEffect(()=>{
    try {
      const raw = sessionStorage.getItem(battleKey);
      const lyrics = pendingPick(raw,Date.now());
      if (!lyrics && raw) sessionStorage.removeItem(battleKey);
      set(lyrics);
    } catch { /* The regular editor remains available. */ }
  },[]);
  if (!value) return null;
  function clear() {
    set("");
    try {sessionStorage.removeItem(battleKey);} catch { /* Storage may be disabled. */ }
  }
  return <section className={styles.panel} aria-label="Review your punchline" data-clarity-mask="true">
    <h2>Your opening pair</h2>
    <p className={styles.pair}>{value}</p>
    <p>Keep both lines for the first voice. Write the comeback underneath.</p>
    <div className={styles.actions}><button className={styles.primary} onClick={()=>{
      if (start({ lyrics: value })) {clear();trackEvent("couplet_loaded",{mode:"battle"});}
    }}>Use pair in battle editor</button>
    <button onClick={clear}>Discard incoming pair</button></div>
  </section>;
}
