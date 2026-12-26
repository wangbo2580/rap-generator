import { test } from "node:test";
import assert from "node:assert/strict";
import { reviewDraft } from "../src/lib/draft-review";
import { estimateRenders } from "../src/app/pricing/Estimate";

test("labels, unmarked openings, spacing, empty sections and editor offsets", () => {
  const text="Rain 🎤\n[Verse 1]\n\n RAIN  🎤 \n[Hook]\n[Outro]\n"+"go ".repeat(17);
  const { groups, repeats, long }=reviewDraft(text);
  assert.deepEqual(groups.map(g=>[g.label,g.lines]),[["Opening lines",1],["Verse 1",1],["Hook",0],["Outro",1]]);
  assert.deepEqual(repeats,[{line:4,first:1,start:text.indexOf(" RAIN")}]);
  assert.deepEqual(long,[{line:7,start:text.indexOf("go ")}]);
  assert.equal(reviewDraft("go ".repeat(16)).long.length,0);
  assert.deepEqual(reviewDraft(" \n  "),{groups:[],repeats:[],long:[]});
});

test("deduct available credits before calculating packs", () => {
  assert.equal(estimateRenders(7,99).packs,2);
  assert.equal(estimateRenders(7,100).packs,1);
  assert.deepEqual(estimateRenders(7,150),{cost:700,packs:1,packTotal:"4.99",packBalance:50,monthlyBalance:650});
  assert.equal(estimateRenders(1,100).packs,0);
  assert.equal(estimateRenders(1,700).packBalance,600);
});
