import assert from "node:assert/strict";
import test from "node:test";
import { changeEnding, splitEnding, writtenLines, introFor } from "../src/lib/line-edits";
import { reviewDraft } from "../src/lib/draft-review";
import { nameSet } from "../src/lib/rap-starters";

test("edit only the selected rhyme, retaining tags, whitespace and punctuation",()=>{
  const text="[Hook]\n\n  One last train...  \nOne last train!\n";
  assert.equal(changeEnding(text,2,"rain"),text.replace("train...","rain..."));
  assert.equal(changeEnding(text,2,"two words"),undefined);
  assert.equal(changeEnding(text,0,"stop"),undefined);
  assert.equal(changeEnding("a".repeat(3498)+" b",0,"too"),undefined);
  assert.deepEqual(splitEnding("A late-night!"),{prefix:"A ",word:"late-night",tail:"!"});
  assert.equal(splitEnding("?!"),undefined);
});
test("read groups in source order even beyond the target",()=>{
  for(const n of [8,16,24,27]){
    const lines=Array.from({length:n},(_,i)=>"Seat "+(i+1));
    const text="[Verse]\n"+lines.join("\n\n");
    const rows=writtenLines(text);
    assert.deepEqual(rows.slice(4,8).map(r=>r.line),lines.slice(4,8));
    assert.equal(rows.length,reviewDraft(text).groups[0].lines);
    assert.equal(rows.at(-1)?.line,lines.at(-1));
  }
});
test("intro marker is singular, preserves custom words and meets editor minimum",()=>{
  const names=nameSet("Warm drums","Late shifts",1).map(n=>n.name);
  assert.deepEqual(names,["Golden Tempo","Rooftop Signal","Midnight Verse","True Story","Static Chapter","Northside Cipher"]);
  assert.equal(introFor(names[0],"Last bus home, {name} at the window."),"Last bus home, Golden Tempo at the window.");
  for (const pattern of ["no marker","{name}","twice {name} or {name}"]) assert.equal(introFor(names[0],pattern),undefined);
});
