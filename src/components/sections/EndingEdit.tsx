"use client";

import { useState } from "react";
import { changeEnding, splitEnding, writtenLines } from "@/lib/line-edits";
import { families, suggestedFamily } from "@/lib/couplets";
import { trackEvent } from "@/lib/analytics";
import styles from "./draft-review.module.css";

export function EndingEdit({text, edit}: {text:string; edit:(next:string)=>void}) {
  const [position, pick] = useState(0);
  const [word, type] = useState("");
  const [undo, keep] = useState<{before:string; after:string}>();
  const rows = writtenLines(text).filter(row => splitEnding(row.line));
  const row = rows[position] ?? rows[0];
  const current = row && splitEnding(row.line);
  const choices = row && families[suggestedFamily(row.line)];
  const preview = row && changeEnding(text, row.index, word);
  return <details className={styles.review} data-clarity-mask="true">
    <summary>Try a different end rhyme</summary>
    {!current ? <p>Write a line ending in a word first. Blank lines and section labels stay in place.</p> : <>
      <label>Line to change
        <select value={rows.indexOf(row)} onChange={e=>{pick(Number(e.target.value));type("");}}>
          {rows.map(({line,index},i)=><option key={index} value={i}>Line {index+1} · {line.slice(-40)}</option>)}
        </select>
      </label>
      <p>Replace “{current.word}” with one word. Read it aloud to check the sound and meaning.</p>
      {choices?.filter(w=>w!==current.word.toLowerCase()).slice(0,5).map(w=>
        <button type="button" key={w} onClick={()=>type(w)}>{w}</button>)}
      <label>New last word<input value={word} maxLength={60} onChange={e=>type(e.target.value)} /></label>
      <p aria-live="polite">{preview ? preview.split("\n")[row.index] : word ? "Use a different single word within the 3,500 character limit." : row.line}</p>
      <button type="button" disabled={!preview} onClick={()=>{
        if(!preview) return;
        keep({before:text,after:preview});edit(preview);type("");
        trackEvent("rhyme_applied",{mode:"ending"});
      }}>Replace last word</button>
      {undo && text===undo.after && <button type="button" onClick={()=>{
        edit(undo.before);keep(undefined);type("");trackEvent("rhyme_undone",{mode:"ending"});
      }}>Undo last replacement</button>}
      <p>Undo is available here until another edit or a change of mode.</p>
    </>}
  </details>;
}
