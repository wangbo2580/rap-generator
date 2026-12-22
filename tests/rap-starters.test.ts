import assert from "node:assert/strict";
import test from "node:test";
import { buildPrompt, nameSet, promptParts } from "../src/lib/rap-starters";

test("six different names and voices, each with its own two-line intro", () => {
  for (let seed = 1; seed <= 16; seed++) {
    const results = nameSet("dry humor", "", seed);
    assert.equal(new Set(results.map(x => x.name)).size, 6);
    assert.equal(new Set(results.map(x => x.persona)).size, 6);
    for (const item of results) {
      assert.equal(item.intro.split("\n").length, 2);
      assert.ok(item.intro.includes(item.name));
      assert.ok(item.persona.includes("story-first bars"));
    }
  }
});

test("another submission changes the set without putting private inputs into the intro", () => {
  const first = nameSet("quiet", "secret-theme", 1);
  assert.notDeepEqual(first.map(x => x.name).sort(), nameSet("quiet", "secret-theme", 2).map(x => x.name).sort());
  assert.ok(first.every(x => !x.intro.includes("secret-theme")));
});

test("all 81 mixes keep the selected ingredients intact", () => {
  const prompts = new Set<string>();
  for (const Scene of promptParts.Scene.keys()) for (const Mood of promptParts.Mood.keys())
    for (const Delivery of promptParts.Delivery.keys()) for (const Rhyme of promptParts.Rhyme.keys()) {
      const prompt = buildPrompt({ Scene, Mood, Delivery, Rhyme });
      assert.ok(prompt.endsWith([promptParts.Scene[Scene], promptParts.Mood[Mood], promptParts.Delivery[Delivery], promptParts.Rhyme[Rhyme]].join(" ")));
      prompts.add(prompt);
    }
  assert.equal(prompts.size, 81);
});
