import test from "node:test";
import assert from "node:assert/strict";
import { families, nextLines, pendingPick, suggestedFamily, sets } from "../src/lib/couplets";

test("match the last word and offer two different endings without repeating it", () => {
  families.forEach((words, family) => words.forEach(word => {
    const line = "Here comes the " + word.toUpperCase() + "!";
    assert.equal(suggestedFamily(line), family);
    const options = nextLines(line, family);
    assert.equal(new Set(options).size, 2);
    for (const bar of options) assert(!bar.endsWith(" " + word + "."));
  }));
  assert.equal(suggestedFamily("new vocabulary"), -1);
});
test("three distinct flips per setup and an expiring handoff", () => {
  for (const item of sets) assert.equal(new Set(item.ends).size, 3);
  const lyrics = "Keep this line!\nHere is my flip.";
  const msg = JSON.stringify({lyrics, until: 5000});
  assert.equal(pendingPick(msg, 1000), lyrics);
  assert.equal(pendingPick(msg, 5000), "");
  for (const bad of [null, "no", "{}", JSON.stringify({lyrics: "x".repeat(3501), until: 5000})])
    assert.equal(pendingPick(bad, 1000), "");
});
