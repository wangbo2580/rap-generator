import test from "node:test";
import assert from "node:assert/strict";
import { canWrite, labelParts, samples, tributeChecks, writeCard } from "../src/lib/occasion-card";

test("two birthday versions keep the same guest and memory", () => {
  const details = { ...samples.birthday, name: "  Lee  ", memory: "We saved the window seat" };
  const warm = writeCard("birthday", details, false);
  const playful = writeCard("birthday", details, true);
  assert.notEqual(warm, playful);
  for (const lines of [warm, playful]) {
    assert.match(lines, /^Lee,/);
    assert.match(lines, /Happy birthday/);
    assert.equal(lines.split("\n")[1], details.memory);
    assert.equal(lines.split("\n").length, 4);
  }
});

test("reader roles alternate only on spoken lines and swap without rewriting", () => {
  const { friends } = samples;
  assert.equal(labelParts("One\n  \nTwo\nThree", friends, false), "Jo: One\n\nKit: Two\nJo: Three");
  assert.equal(labelParts("One\nTwo", friends, true), "Kit: One\nJo: Two");
  assert.equal(canWrite({ ...friends, partner: " JO " }, true), false);
  assert.equal(canWrite({ ...friends, name: " " }, true), false);
  assert.equal(canWrite({ ...friends, memory: " " }, false), false);
  assert.equal(canWrite(samples.tribute, false), true);
});

test("a tribute needs the whole greeting name and an intact memory line", () => {
  const { tribute } = samples;
  const lines = writeCard("tribute", tribute, false);
  assert.deepEqual(tributeChecks(lines, tribute), { name: true, memory: true });
  assert.deepEqual(tributeChecks(lines.replace("Ren", "Rene"), tribute), { name: false, memory: true });
  assert.deepEqual(tributeChecks(lines.replace("rain", "snow"), tribute), { name: true, memory: false });
  assert.equal(tributeChecks(lines.replace("rain", "rain today"), tribute).memory, false);
  assert.equal(tributeChecks(lines.toLowerCase(), tribute).name, false);
});