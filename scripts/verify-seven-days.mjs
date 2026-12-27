import test from "node:test";
import assert from "node:assert/strict";
import { BUYERS, BOOKS, BUDGET, freight, outcome, nextDay, spent, summary, CLUES, rank, asText } from "../public/prototype/seven-days/model.js";

const all = pick => Object.fromEntries(BUYERS.map(b => [b.id, pick(b)]));

test("every choice for every buyer leads to a readable week", () => {
  for (const buyer of BUYERS) for (const book of [null, ...Object.keys(BOOKS)]) for (const pay of ["mail", "buyer", "factory"]) {
    const result = outcome(buyer, { book, pay });
    assert.ok(["deal", "next", "shelf", "none"].includes(result.kind), `${buyer.id} ${book} ${pay}`);
    assert.ok(result.events.length && result.events.every(([day, text]) => day >= 1 && day <= 7 && text));
    assert.equal(result.cost > 0, pay === "factory" && book !== null);
  }
});
test("reading the cards wins; one habit for everybody does not", () => {
  const read = summary(all(b => b.want ? { book: b.want, pay: b.account ? "buyer" : "factory" } : { pay: "mail" }));
  assert.equal(read.deals, 5);
  assert.ok(read.spent <= BUDGET && read.quiet === 0);
  assert.equal(summary(all(() => ({ pay: "mail" }))).deals, 0);
  assert.ok(summary(all(b => ({ book: b.want ?? "all", pay: "buyer" }))).deals < 5);
});
test("the budget allows a mistake, not every parcel", () => {
  assert.ok(freight("vinyl") + freight("all") <= BUDGET);
  assert.ok(spent(all(b => ({ book: b.want ?? "all", pay: "factory" }))) > BUDGET);
});
test("empty days are skipped and the week always ends", () => {
  const plan = all(() => ({ pay: "mail" }));
  let day = 1, steps = 0;
  while (day < 7 && steps++ < 7) day = nextDay(plan, day);
  assert.equal(day, 7);
  assert.equal(steps, 2);
});

test("the visitor's cards: more known comes first, only-asks-how goes last, order is stable", () => {
  const keys = CLUES.map(([k]) => k);
  const rows = rank([{ name: "a", has: [] }, { name: "b", has: [...keys, "how"] }, { name: "c", has: keys }, { name: "d", has: ["use"] }, { name: "e", has: ["date"] }, { name: "f", has: [] }]);
  assert.deepEqual(rows.map(r => r.name), ["c", "e", "d", "a", "f", "b"]);
  assert.match(rows[0].next, /試單/);
  assert.equal(rows.find(r => r.name === "d").next, "先問時間");
  assert.equal(rows.find(r => r.name === "a").next, "先問用途");
  assert.match(rows.at(-1).next, /他是誰/);
  assert.match(asText(rank([{ name: "", has: [] }])), /^1\. 第 1 張：先問用途/);
});
