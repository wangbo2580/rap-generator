import test from "node:test";
import assert from "node:assert/strict";
import { arrangeBattle, replyCue } from "../src/lib/battle-script";

const rivals = ["Crisp", "Stew"];
const text = ["fast one", "slow one", "fast two", "slow two"];

test("swapping the opener keeps edited turns with their owner across both rounds", () => {
  const battle = arrangeBattle(rivals, text, true, true);
  assert.deepEqual(battle.turns.map(t => t.slot), [1, 0, 3, 2]);
  assert.equal(battle.lyrics, "[Round 1 — Stew]\nslow one\n\n[Round 1 — Crisp]\nfast one\n\n[Round 2 — Stew]\nslow two\n\n[Round 2 — Crisp]\nfast two");
  assert.deepEqual(arrangeBattle(rivals, text, false, false).turns.map(t => t.text), text.slice(0,2));
});

test("only the visible rounds are required, with separate names", () => {
  assert.equal(arrangeBattle([" a ", "A"], text, true, true).ready, false);
  assert.equal(arrangeBattle(["   ", "B"], text, false, true).ready, false);
  const partial = [...text.slice(0, 3), "  "];
  assert.equal(arrangeBattle(rivals, partial, false, true).ready, false);
  assert.equal(arrangeBattle(rivals, partial, true, false).ready, true);
  assert.equal(arrangeBattle(["A".repeat(36), "B".repeat(36)], Array(4).fill("a".repeat(760)), true, true).ready, true);
});

test("the handoff prompt uses the last spoken line", () => {
  assert.equal(replyCue("One\n Two  \n \n"), "Two");
  assert.equal(replyCue("   "), "");
});
