import assert from "node:assert/strict";
import test from "node:test";
import { cueError, cueLevels, initialCues, nextCues, practiceVerse, retrySet } from "../src/lib/freestyle";
import { freshRound, readRound, saveRound } from "../src/lib/practice-round";

test("every difficulty gives four distinct editable cues, and incomplete or duplicate choices are rejected", () => {
  for (const { words } of cueLevels) {
    assert.equal(cueError(words), "");
    const lines = practiceVerse(words).split("\n");
    assert.equal(lines.length, 8);
    words.forEach((w, i) => assert.ok(lines[2 * i].includes(w)));
  }
  assert.match(cueError(["bus", "stage", "noon"]), /four slots/);
  assert.match(cueError(["bus", "stage", "", "noon"]), /four slots/);
  assert.match(cueError(["bus", "stage", "stage", "noon"]), /different words/);
});

test("retries keep first occurrence, fill from the displayed set, and carry excess to another pass", () => {
  const retry = retrySet(["subway", "mic", "subway"], initialCues);
  assert.deepEqual(retry, { words: ["subway", "mic", "receipt", "sunrise"], waiting: [] });
  const backlog = retrySet(["bus", "ticket", "tram", "train", "dusk", "taxi", "train"], initialCues);
  assert.deepEqual(backlog, { words: ["bus", "ticket", "tram", "train"], waiting: ["dusk", "taxi"] });
  assert.deepEqual(retrySet(backlog.waiting, backlog.words).words, ["dusk", "taxi", "bus", "ticket"]);
  for (const words of [retry.words, backlog.words]) {
    for (let i = 0; i < 4; i++) {
      const swapped = nextCues(words, i, () => 0);
      assert.equal(cueError(swapped), "");
      assert.notEqual(swapped[i], words[i]);
    }
  }
});

test("a stored round contains only timer settings and cue IDs, and resumes paused without repeating start", () => {
  const round = { ...freshRound(cueLevels[2].words, 12), status: "running" as const, remaining: 3, index: 1,
    skipped: ["stage", "club"], waiting: ["stamp"] };
  const raw = saveRound({ ...round, ...{ lyrics: "Private draft" } }, 100);
  assert.doesNotMatch(raw, /Private|lyrics|concert|postcard|stage|stamp/);
  assert.deepEqual(readRound(raw, 200), { ...round, status: "paused" });
  assert.equal(readRound(raw, 100 + 30 * 60 * 1000), null);
  for (const edit of [{ words: [0, 1, 1, 2] }, { index: 4 }, { seconds: 3 }, { remaining: -1 },
    { skipped: [999] }, { status: "running" }, { mode: "invalid" }]) {
    assert.equal(readRound(JSON.stringify({ ...JSON.parse(raw), ...edit }), 222), null);
  }
  assert.equal(readRound("broken", 200), null);
});
