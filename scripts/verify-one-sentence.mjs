import test from "node:test";
import assert from "node:assert/strict";
import { HANDS, FACTORY, BOSS, ending, secondClear } from "../public/prototype/one-sentence/model.js";
const KINDS = ["clear", "loud", "vague"];
const every = KINDS.flatMap(a => KINDS.flatMap(b => KINDS.map(c => [a, b, c])));

test("all 27 ways to pass it on have an ending that fits", () => {
  for (const hand of HANDS) assert.deepEqual(Object.keys(hand.options).sort(), KINDS);
  assert.notEqual(Object.keys(HANDS[0].options)[0], "clear");
  for (const picks of every) {
    const e = ending(picks);
    assert.ok(e.title && e.message[0] && e.message[1], picks.join());
    assert.equal(e.drift, picks.filter(k => k !== "clear").length);
    assert.equal(e.slip === -1, e.drift === 0);
    if (e.drift) assert.notEqual(picks[e.slip], "clear");
    assert.ok(FACTORY[picks[0]] && BOSS[picks[1]](picks[0]));
  }
});
test("a date is never confirmed unless the factory was asked for one", () => {
  assert.match(secondClear("clear")[1], /27 日寄出/);
  for (const first of ["loud", "vague"]) {
    assert.doesNotMatch(secondClear(first)[1], /\d/);
    assert.doesNotMatch(ending([first, "clear", "loud"]).message[1], /23/);
  }
});
test("only an unbroken line ends well", () => {
  assert.equal(ending(["clear", "clear", "clear"]).mood, "open");
  assert.equal(ending(["clear", "loud", "clear"]).mood, "skeptical");
  assert.match(ending(["clear", "loud", "loud"]).message[1], /答應/);
});
