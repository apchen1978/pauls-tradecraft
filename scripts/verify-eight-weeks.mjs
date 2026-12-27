import test from "node:test";
import assert from "node:assert/strict";
import { events, balance, lowest, profit, verdict, own } from "../public/prototype/eight-weeks/model.js";
const low = plan => lowest(balance(events(plan)));

test("the quiet eight weeks stay above water; the order without help does not", () => {
  assert.deepEqual(balance(events()), [108, 133, 123, 63, 96, 90, 80, 20]);
  assert.deepEqual(low({ take: true }), { amount: -140, week: 8 });
  assert.equal(profit({ take: true }), 140);
});
test("each move helps a different week and costs profit; none is enough by habit", () => {
  assert.ok(low({ take: true, batch: true }).amount < 0 && low({ take: true, supplier: true }).amount < 0 && low({ take: true, deposit: 30 }).amount < 0);
  assert.deepEqual(low({ take: true, deposit: 30, batch: true }), { amount: 5, week: 4 });
  assert.ok(profit({ take: true, deposit: 50, batch: true, supplier: true }) < profit({ take: true, deposit: 30, batch: true }));
});
test("a thin plan is told apart from one that survives a late payer", () => {
  assert.equal(verdict({ take: true })[0], "broke");
  assert.equal(verdict({ take: true, deposit: 30, batch: true })[0], "thin");
  assert.equal(verdict({ take: true, deposit: 50, batch: true })[0], "safe");
  const paid = late => events({ late }).reduce((s, e) => s + e[2], 0);
  assert.equal(paid(true), paid(false), "late money is late, not lost");
});
test("the visitor's own order finds the smallest deposit that works", () => {
  const r = own({ cash: 100, monthly: 50, order: 300, cost: 180, deposit: 0, payWeek: 12 });
  assert.deepEqual([r.amount, r.week, r.need], [-180, 8, 60]);
  assert.ok(own({ cash: 100, monthly: 50, order: 300, cost: 180, deposit: r.need, payWeek: 12 }).amount >= 0);
  assert.equal(own({ cash: 0, monthly: 400, order: 10, cost: 5, deposit: 0, payWeek: 3 }).need, null);
});
