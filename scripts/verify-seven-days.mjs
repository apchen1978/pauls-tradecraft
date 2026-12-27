import test from "node:test";
import assert from "node:assert/strict";
import { BUYERS, BOOKS, BUDGET, freight, outcome, nextDay, spent, summary } from "../public/prototype/seven-days/model.js";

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
