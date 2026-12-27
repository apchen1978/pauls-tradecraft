import test from "node:test";
import assert from "node:assert/strict";
import { events, balance, lowest, profit, verdict, own, playScript, dwell } from "../public/prototype/eight-weeks/model.js";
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

test("the story of the eight weeks: one step per week, in order, and the lowest week closes it", () => {
  const list = events({ take: true }), levels = balance(list), script = playScript(list, levels);
  assert.deepEqual(script.steps.map(s => s.week), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(script.steps.map(s => s.level), levels);
  assert.deepEqual(script.low, { amount: -140, week: 8 });
  assert.match(script.steps[1].text, /舊客戶付款 ＋50 萬/);
  assert.match(script.steps[1].text, /大單布料 −100 萬/);
  assert.match(script.closing, /第 8 週見底，缺 140 萬/);
  const calm = playScript(events(), balance(events()));
  assert.match(calm.closing, /最低的一週是第 8 週，水位還剩 20 萬/);
});
test("a caption stays long enough to read, longer for more words, and the whole story is under a minute", () => {
  assert.ok(dwell("薪水 −60 萬") >= 2600);
  assert.ok(dwell("布料貨款（舊單） −25 萬，舊客戶付款 ＋50 萬，大單布料 −100 萬 水位剩 33 萬") > dwell("貸款 −10 萬 水位剩 23 萬"));
  for (const plan of [{}, { take: true }, { take: true, deposit: 30, batch: true }, { take: true, deposit: 50, batch: true, supplier: true, late: true }]) {
    const list = events(plan), s = playScript(list, balance(list), "大單的貨款要到第 14 週才收得到。");
    const total = s.steps.reduce((sum, x) => sum + x.dwell, 0) + s.closingDwell;
    assert.ok(total >= 25000 && total <= 60000, `${JSON.stringify(plan)} plays for ${Math.round(total / 1000)} s`);
  }
});
test("an empty week is said out loud, and the late-payer test moves the money it moves", () => {
  const list = events({ take: false }).filter(e => e[0] !== 7), s = playScript(list, balance(list));
  assert.equal(s.steps[6].text, "這一週沒有進出");
  const late = playScript(events({ late: true }), balance(events({ late: true })));
  assert.match(late.steps[6].text, /舊客戶付款（晚了兩週） ＋45 萬/);
});
