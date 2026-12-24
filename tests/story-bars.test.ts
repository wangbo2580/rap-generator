import { test } from "node:test";
import assert from "node:assert/strict";
import { jokes, lifetime, perspectives, readRoast, roast, roastKey, usable } from "../src/lib/story-bars";
import { battleKey } from "../src/lib/couplets";

test("two voices keep the same place, incident and exact words",()=>{
  const lines = perspectives("Pier 6","A bell rang twice","Try again!");
  assert.notEqual(lines[0],lines[1]);
  for (const text of lines) {
    const rows = text.split("\n");
    assert.equal(rows.length,8);
    assert.match(rows[0],/Pier 6/);
    assert.equal(rows[2],"A bell rang twice");
    assert.match(rows[4],/“Try again!”/);
    assert.ok(usable(text));
  }
});

test("both endings preserve the original joke and the user's twist",()=>{
  for (const j of jokes) {
    const a=roast(j.line,j.twist,true).split("\n");
    const b=roast(j.line,j.twist,false).split("\n");
    assert.deepEqual(a.slice(0,2),[j.line,j.twist]);
    assert.deepEqual(a.slice(0,2),b.slice(0,2));
    assert.equal(a.length,4);
    assert.notDeepEqual(a.slice(2),b.slice(2));
  }
});

test("only a fresh editable draft is accepted on the Diss page",()=>{
  assert.notEqual(roastKey,battleKey);
  const now=123, lyrics="My exact line\nMy second line\nA third";
  const raw=JSON.stringify({lyrics,until:now+lifetime});
  assert.equal(readRoast(raw,now),lyrics);
  for(const at of [now-10,now+lifetime,now+lifetime+1])assert.equal(readRoast(raw,at),"");
  for(const input of [null,"{","{}",JSON.stringify({lyrics:"oops",until:now+150})])assert.equal(readRoast(input,now),"");
  assert(!usable(" ".repeat(23))&&!usable("x".repeat(3501)));
  assert(usable("x".repeat(3500)));
});
