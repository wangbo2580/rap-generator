import test from "node:test";
import assert from "node:assert/strict";
import { lineReview, restoreLine } from "../src/lib/line-review";

test("restore only the selected repeated line and keep blanks and spaces", () => {
  const old = "[Verse]\nsame\n\nsame\n";
  const now = "[Verse]\nchange  \n\nchange\n";
  assert.deepEqual(lineReview(old, now)?.map(x => x.index), [1,3]);
  assert.equal(restoreLine(old, now, 3), "[Verse]\nchange  \n\nsame\n");
  assert.equal(restoreLine(old, now, 2), now);
});
test("inconsistent lengths, moved section tags and overflows cannot replace text", () => {
  assert.equal(lineReview("a\nb", "b"), null);
  assert.equal(lineReview("[Hook]\na", "a\n[Hook]"), null);
  const current = "a\n" + "b".repeat(3498);
  assert.equal(restoreLine("ab\nx", current, 0), current);
  assert.equal(restoreLine("ab\nx", current.slice(0,-1), 0).length, 3500);
});
