"use client";

import { writtenLines } from "@/lib/line-edits";
import { trackEvent } from "@/lib/analytics";
import { useState, useEffect } from "react";
import { reviewDraft } from "@/lib/draft-review";
import styles from "@/components/sections/workshop.module.css";

export function BarCount() {
  const [draft, setDraft] = useState("");
  const [goal, setGoal] = useState(8);
  const lines = reviewDraft(draft).groups.reduce((sum, group) => sum + group.lines, 0);
  const [group, pick] = useState(0);
  const [speed, setSpeed] = useState(3);
  const [cursor, mark] = useState<number | null>(null);
  const [message, tell] = useState("");
  const rows = writtenLines(draft).slice(group*4, group*4+4);
  const playing = cursor !== null;
  useEffect(()=>{
    if(!playing) return;
    const timer = window.setInterval(()=>mark(n=>n===null ? null : (n+1)%4),speed*1000);
    return ()=>window.clearInterval(timer);
  },[playing,speed]);
  function reset(){mark(null);tell("");}
  return <section className={styles.panel} id="bar-count" data-clarity-mask="true"
    style={{maxWidth:920, width:"92%", margin:"28px auto", scrollMarginTop:100}}>
    <h2>Count a verse in groups of four</h2>
    <p>Paste a copy here. One written line counts as one slot. Blank lines and short section tags such as [Verse] are skipped. Only your delivery can tell you how many musical bars you use.</p>
    <div className={styles.grid}>
      <label>Lines to count
        <textarea rows={6} value={draft} onChange={e=>{setDraft(e.target.value);reset();pick(0);}} placeholder={"[Verse]\nPaste your lines here…"} />
      </label>
      <div>
        <label>Target length
          <select value={goal} onChange={e=>setGoal(Number(e.target.value))}>
            {[4,8,16,24].map(n=><option key={n} value={n}>{n} lines</option>)}
          </select>
        </label>
        <p role="status"><strong>{lines} / {goal} lines</strong> · {goal===lines ? "Target reached" : goal>lines ? (goal-lines)+" to go" : (lines-goal)+" over target"}</p>
        <p>Full groups of four · {Math.floor(lines/4)}<br />Extra lines · {lines%4}</p>
        <a href="#studio" style={{textDecoration:"underline"}}>Go back to the studio</a>
      </div>
    </div>
    {lines>0 && <>
      <p>Select four written lines to practice on repeat. The highlight moves at reading speed, without audio. Your target never cuts off extra lines.</p>
      <div className={styles.grid}>
        <label>Practice group<select value={group} onChange={e=>{pick(Number(e.target.value));reset();}}>
          {Array.from({length:Math.ceil(lines/4)},(_,i)=><option key={i} value={i}>Group {i+1} · {i*4+1}–{Math.min(lines,i*4+4)}</option>)}
        </select></label>
        <label>Seconds per line<select value={speed} onChange={e=>setSpeed(Number(e.target.value))}>
          {[2,3,4,6].map(n=><option value={n} key={n}>{n} seconds</option>)}
        </select></label>
      </div>
      <ol className={styles.loop} start={group*4+1}>{rows.map(({line,index},i)=>
        <li key={index} aria-current={cursor===i ? "step" : undefined}>{line}</li>)}</ol>
      <div className={styles.actions}>
        <button type="button" className={styles.primary} disabled={rows.length<4} onClick={()=>{
          mark(playing ? null : 0);
          trackEvent("bar_loop",{mode:playing?"stop":"start"});
        }}>{playing ? "Stop loop" : "Loop four lines"}</button>
        <button type="button" onClick={async()=>{
          try {await navigator.clipboard.writeText(rows.map(row=>row.line).join("\n"));tell("Group copied.");trackEvent("copy_result_click",{mode:"bars_group"});}
          catch {tell("Select the lines above and copy them manually.");}
        }}>Copy this group</button>
      </div>
      <p aria-live="polite">{message || (rows.length<4 ? "Add "+(4-rows.length)+" more to loop this group." : "Edits in the counter stop playback and return to group one.")}</p>
    </>}
  </section>;
}
