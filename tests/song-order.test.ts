import test from "node:test";
import assert from "node:assert/strict";
import { songParts } from "../src/lib/song-order";

test("repeated hooks, spaces and the last bridge survive a move", () => {
  const s = songParts("  \n[Hook]\nFirst\n\n[Hook]\nSecond\n[Bridge]\nTurn");
  assert.equal(s.render([2, 0, 1]), "  \n[Bridge]\nTurn\n\n[Hook]\nFirst\n[Hook]\nSecond");
  assert.throws(() => s.render([0, 1, 1]));
  assert.throws(() => s.render([0, 1]));
});
test("round trips leading lines, blanks, trailing newline and an empty tag", () => {
  for (const text of ["", "  ", " A line\n\n[Verse]\nhi\n[Hook]\n", "[Verse]\n\n[Bridge]\n  \n[Hook]\nZ"]) {
    const s = songParts(text);
    assert.equal(s.render(s.parts.map((_, i) => i)), text);
  }
  assert.equal(songParts("[Hook]\n[Verse]\nA").parts[0].lines, 0);
});
