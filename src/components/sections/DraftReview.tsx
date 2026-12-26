"use client";

import { reviewDraft } from "@/lib/draft-review";
import styles from "./draft-review.module.css";

export function DraftReview({text, target, credits}: {
  text:string; target:string; credits?:number;
}) {
  const {groups,repeats,long}=reviewDraft(text);
  function jump(start:number) {
    const field=document.getElementById(target);
    if(!(field instanceof HTMLTextAreaElement)) return;
    field.focus({preventScroll:true});
    const lineEnd=text.indexOf("\n",start);
    field.setSelectionRange(start,lineEnd<0?text.length:lineEnd);
    field.scrollTop=(text.slice(0,start).split("\n").length-1)*parseFloat(getComputedStyle(field).lineHeight);
    field.scrollIntoView({block:"center"});
  }
  return <details className={styles.review} data-clarity-mask="true">
    <summary>Check song structure · {groups.reduce((sum,g)=>sum+g.lines,0)} lines</summary>
    <p>Choose a section or line to edit it. Checks stay in this page and never change your words.</p>
    {!groups.length && <p>Paste lyrics with a tag such as [Verse] or [Hook] on its own line.</p>}
    {groups.length>0 && !groups.some(g=>/^(hook|chorus)\b/i.test(g.label)) && <p>No hook or chorus tag found. Skip it for a straight verse.</p>}
    {groups.length>0 && !groups.some(g=>/^verse\b/i.test(g.label)) && <p>No verse tag found. Add [Verse] if you want a marked verse.</p>}
    <div>{groups.map(g=><button type="button" key={g.start} onClick={()=>jump(g.start)}>{g.label} · {g.lines || "Empty section"}</button>)}</div>
    {repeats.length>0 && <p>Repeated lines can be intentional in a hook.</p>}
    {repeats.map(r=><button key={r.line} type="button" onClick={()=>jump(r.start)}>Line {r.line} repeats line {r.first}</button>)}
    {long.map(r=><button key={r.line} type="button" onClick={()=>jump(r.start)}>Line {r.line} exceeds 16 words · check breath</button>)}
    <p>One MP3 needs 100 credits. {credits===undefined?"Sign in to check your balance.":credits>=100?"Your current balance covers one track.":`You have ${credits} credits and need ${100-credits} more.`}</p>
    <a href="/pricing#studio-budget" target="_blank" rel="noopener">Compare costs in a new tab</a>
  </details>
}
