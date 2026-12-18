import assert from "node:assert/strict";
import test from "node:test";
import { initialCues, nextCues, practiceVerse } from "../src/lib/freestyle";

test("a round replaces all cues and a skip changes only the active word", () => {
  for (const random of [0, 0.5, 0.9999]) {
    const words = nextCues(initialCues, undefined, () => random);
    assert.equal(new Set(words).size, 4);
    assert.ok(words.every((word, i) => word && word !== initialCues[i]));
    for (let i = 0; i < 4; i++) {
      const swapped = nextCues(words, i, () => random);
      assert.notEqual(swapped[i], words[i]);
      assert.equal(swapped.filter((w, j) => w !== words[j]).length, 1);
      const lines = practiceVerse(swapped).split("\n");
      assert.equal(lines.length, 8);
      swapped.forEach((w, j) => assert.ok(lines[j * 2].includes(w)));
    }
  }
});
