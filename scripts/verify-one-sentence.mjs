import test from "node:test";
import assert from "node:assert/strict";
import { HANDS, FACTORY, BOSS, ending, secondClear, film, passOn, readSentence, TRY, READ } from "../public/prototype/one-sentence/model.js";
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

test("the replay has five scenes, ends on Grace, and stays under a minute", () => {
  for (const picks of every) {
    const scenes = film(picks), e = ending(picks);
    assert.equal(scenes.length, 5);
    assert.equal(scenes[4].text, e.message[1]);
    assert.equal(scenes.slice(1, 4).filter(s => !s.ok).length, e.drift);
    assert.ok(scenes.every(s => s.text && s.left && s.dwell >= 2600));
    assert.ok(scenes.reduce((sum, s) => sum + s.dwell, 0) < 60000);
  }
  assert.equal(film(["clear", "clear", "loud"])[3].left, "壞消息，沒說出口");
});
test("a visitor's sentence: tone, date, and received or shipped", () => {
  const read = text => { const r = readSentence(text); return [r.tone, r.date, r.point]; };
  assert.deepEqual(read("We’d love to receive the samples by March 20, if possible."), ["wish", "date", "arrive"]);
  assert.deepEqual(read("We need the goods ASAP. Please ship soon."), ["need", "soon", "ship"]);
  assert.deepEqual(read("The shipment must arrive no later than May 6."), ["firm", "date", "arrive"]);
  assert.deepEqual(read("客戶希望 10 月底前收到"), ["wish", "date", "arrive"]);
  assert.deepEqual(read("Thank you for the catalogue."), ["none", "none", "none"]);
  assert.deepEqual(read("Please send me the price list."), ["none", "none", "none"]);
});
test("a need is not a deadline, a denial is not a demand, and may is not May", () => {
  assert.equal(readSentence("It is not a deadline.").tone, "none");
  assert.equal(readSentence("You don’t need to rush.").tone, "none");
  assert.equal(readSentence("We need 500 pcs.").tone, "need");
  assert.equal(readSentence("We may order in the spring.").date, "none");
  assert.equal(readSentence("Could be in May.").date, "date");
});
test("what goes to the factory keeps the client's words; what is open becomes a question", () => {
  for (const text of TRY) {
    const r = passOn(text);
    assert.ok(r.factory.includes(text));
    for (const k of ["tone", "date", "point"]) assert.ok(READ[k][r[k]], `${k} ${r[k]}`);
    // Marks never overlap and always point at the words themselves.
    r.marks.forEach((m, i) => { assert.equal(text.slice(m.at, m.end), m.word); if (i) assert.ok(m.at >= r.marks[i - 1].end); });
  }
  assert.match(passOn(TRY[1]).ask[0][0], /Which date/);
  assert.equal(passOn(TRY[2]).ask.length, 0);
});
