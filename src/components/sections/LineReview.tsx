"use client";

import { useState } from "react";
import { lineReview, restoreLine } from "@/lib/line-review";
import { trackEvent } from "@/lib/analytics";
import styles from "./draft-review.module.css";

export function LineReview({ text, edit, original }: {
  text: string; edit: (value: string) => void; original?: string;
}) {
  const [saved, save] = useState<string>();
  const [undo, remember] = useState<{ before: string; after: string }>();
  const base = saved ?? original;
  const changes = base === undefined ? [] : lineReview(base, text);
  const [position, choose] = useState(0);
  const row = changes?.find(change => change.index === position) ?? changes?.[0];
  return <details className={styles.review} data-clarity-mask="true">
    <summary>Compare and restore individual lines</summary>
    <p>Compare the same line numbers. Check the words before restoring, especially if you moved a line. A saved comparison lasts only in this editor.</p>
    <button type="button" disabled={!text.trim() || base === text} onClick={() => {
      if (base !== undefined && !confirm("Replace the comparison with your current draft? Your lyrics will stay as written.")) return;
      save(text);
      remember(undefined);
      choose(0);
      trackEvent("line_comparison_saved");
    }}>{base === undefined ? "Save comparison" : "Use current draft as comparison"}</button>
    {base === undefined ? <p>Save a copy here before you edit the lyrics above.</p>
      : !changes ? <p>Line count or section tags changed. Return to the earlier structure or save a new comparison.</p>
      : !row ? <p>No changes yet. Edit a line above to compare.</p> : <>
        <label>Changed line
          <select value={row.index} onChange={e => choose(Number(e.target.value))}>
            {changes.map(r => <option value={r.index} key={r.index}>Line {r.index + 1}</option>)}
          </select>
        </label>
        <p style={{whiteSpace:"pre-wrap"}}><strong>Before · </strong>{row.line || "(blank)"}</p>
        <p style={{whiteSpace:"pre-wrap"}}><strong>Now · </strong>{row.now || "(blank)"}</p>
        {row.size > 3500 && <p>Trim {row.size - 3500} characters before restoring this line.</p>}
        <button type="button" disabled={row.size > 3500} onClick={() => {
          const after = restoreLine(base, text, row.index);
          remember({before:text, after});
          edit(after);
          trackEvent("line_restored");
        }}>Restore line {row.index + 1}</button>
      </>}
    {undo?.after === text && <button type="button" onClick={() => {
      edit(undo.before);
      remember(undefined);
      trackEvent("line_restore_undone");
    }}>Undo line restore</button>}
  </details>;
}
