"use client";

import { useState } from "react";
import { reviewDraft } from "@/lib/draft-review";
import styles from "@/components/sections/workshop.module.css";

export function BarCount() {
  const [draft, setDraft] = useState("");
  const [goal, setGoal] = useState(8);
  const lines = reviewDraft(draft).groups.reduce((sum, group) => sum + group.lines, 0);
  return <section className={styles.panel} id="bar-count" data-clarity-mask="true"
    style={{maxWidth:920, width:"92%", margin:"28px auto", scrollMarginTop:100}}>
    <h2>Count a verse in groups of four</h2>
    <p>Paste a copy here. One written line counts as one slot. Blank lines and short section tags such as [Verse] are skipped. Only your delivery can tell you how many musical bars you use.</p>
    <div className={styles.grid}>
      <label>Lines to count
        <textarea rows={6} value={draft} onChange={e=>setDraft(e.target.value)} placeholder={"[Verse]\nPaste your lines here…"} />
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
  </section>;
}
