"use client";

import { useState } from "react";
import { songParts } from "@/lib/song-order";
import { trackEvent } from "@/lib/analytics";
import styles from "./draft-review.module.css";

export function SongOrder({ text, edit }: { text: string; edit: (value: string) => void }) {
  const [plan, setPlan] = useState<{ source: string; order: number[] }>();
  const [undo, setUndo] = useState<{ before: string; after: string }>();
  const { parts, render } = songParts(text);
  const order = plan?.source === text ? plan.order : parts.map((_, i) => i);
  const preview = render(order);
  const empty = parts.some(p => !p.lines);
  const ready = parts.length > 1 && parts[0].body.trimStart().startsWith("[");
  function move(i: number, direction: number) {
    const next = order.slice();
    next.splice(i + direction, 0, ...next.splice(i, 1));
    setPlan({ source: text, order: next });
    trackEvent("song_order_preview", { variant: direction < 0 ? "up" : "down" });
  }
  return <details className={styles.review} data-clarity-mask="true">
    <summary>Reorder verses, hooks and bridges</summary>
    {!ready ? <p>Start each section with a tag on its own line, like [Verse], [Hook] or [Bridge]. Add at least two sections to try a new order.</p> : <>
      <p>Move a whole section. The numbers identify its original place, even when a hook repeats. Your draft stays as written until you apply the preview.</p>
      {order.map((id, i) => {
        const label = (id + 1) + ". " + parts[id].label;
        return <div key={id}>
          <strong>{label}</strong> · {parts[id].lines || "Empty section"}
          <button type="button" aria-label={"Move up " + label} disabled={!i} onClick={() => move(i, -1)}>↑ Up</button>
          <button type="button" aria-label={"Move down " + label} disabled={i === order.length - 1} onClick={() => move(i, 1)}>↓ Down</button>
        </div>;
      })}
      <pre aria-label="Song order preview" style={{whiteSpace:"pre-wrap", overflowWrap:"anywhere", maxHeight:280, overflow:"auto"}}>{preview}</pre>
      {empty && <p>Fill or remove empty tags in the editor first. No sections will be dropped.</p>}
      <button type="button" disabled={empty || preview === text} onClick={() => {
        setUndo({ before: text, after: preview });
        setPlan(undefined);
        edit(preview);
        trackEvent("song_order_applied");
      }}>Apply order</button>
      <button type="button" disabled={!plan || plan.source !== text} onClick={() => setPlan(undefined)}>Reset preview</button>
      {undo?.after === text && <button type="button" onClick={() => {
        setPlan(undefined);
        edit(undo.before);
        setUndo(undefined);
        trackEvent("song_order_undone");
      }}>Undo order</button>}
    </>}
  </details>;
}
