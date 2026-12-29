import test from "node:test";
import assert from "node:assert/strict";
import { SAMPLE, START, schedule, slip, shift, show, valid, gap, weekday, calendar } from "../public/prototype/one-container-12-steps/plan.js";

const base = { sail: "2027-03-02", docs: "2027-02-25", customs: "2027-02-26", port: "2027-02-27", ...START, typed: ["docs", "customs", "port"] };
const at = (s, id) => s.rows.find(r => r.id === id);

test("counting back crosses months, years and a leap day", () => {
  assert.equal(shift("2027-03-01", -1), "2027-02-28");
  assert.equal(shift("2028-03-01", -1), "2028-02-29");
  assert.equal(shift("2027-01-02", -3), "2026-12-30");
  assert.equal(gap("2026-12-30", "2027-01-02"), 3);
  assert.equal(weekday("2027-03-02"), 2);
  assert.deepEqual([show("2027-03-02", true), show("2027-03-02", false)], ["3/2（二）", "Tue 2 Mar"]);
  for (const bad of ["", "2027-02-30", "2027-3-2", "soon", undefined]) assert.equal(valid(bad), false);
});
test("the goods date leans on the port cut-off, the spare days and the road, in that order", () => {
  const s = schedule(base, "2027-01-01");
  assert.deepEqual([at(s, "gate").on, s.load, s.ready], ["2027-02-25", "2027-02-24", "2027-02-23"]);
  assert.equal(at(s, "docs").on, "2027-02-23");
  assert.equal(at(s, "book").on, "2027-02-09");
  assert.equal(s.arrive, "2027-03-22");
  assert.deepEqual([...s.rows].map(r => r.on), [...s.rows].map(r => r.on).sort());
  assert.ok(s.rows.every(r => !r.sample && !r.past));
});
test("a line is called a sample until its own cut-off is typed in", () => {
  const s = schedule({ ...base, typed: ["port"] }, "2027-01-01");
  assert.deepEqual(s.rows.filter(r => r.sample).map(r => r.id).sort(), ["customs", "docs"]);
  assert.deepEqual(Object.keys(SAMPLE).sort(), ["customs", "docs", "port"]);
});
test("past dates, weekends and impossible cut-offs are said out loud; gaps are not guessed", () => {
  const s = schedule(base, "2027-02-24");
  assert.ok(s.late.includes("ready") && !s.late.includes("load"));
  assert.deepEqual(schedule({ ...base, port: "2027-03-05" }, "2027-01-01").odd, ["port"]);
  const w = schedule({ ...base, sail: "2027-03-06", port: "2027-03-01" }, "2027-01-01");
  assert.equal(at(w, "gate").weekend, true);
  assert.equal(at(w, "sail").weekend, false, "ships sail on weekends");
  for (const hole of [{ sail: "" }, { port: "x" }, { buffer: 1.5 }, { haul: -1 }, { transit: NaN }]) assert.equal(schedule({ ...base, ...hole }, "2027-01-01"), null);
});
test("a short crossing never asks for the papers before the ship sails", () => {
  assert.equal(at(schedule({ ...base, transit: 1, buffer: 5 }, "2027-01-01"), "papers").on, base.sail);
});
test("being late eats the spare days first, then the ship", () => {
  assert.deepEqual([0, 1, 2, 3].map(n => slip(base, n)), [{ left: 2, missed: false, over: 0 }, { left: 1, missed: false, over: 0 }, { left: 0, missed: false, over: 0 }, { left: 0, missed: true, over: 1 }]);
  // The same answer the dates give: finishing three days late puts the box at the port one day after the cut-off.
  const s = schedule(base, "2027-01-01");
  assert.equal(gap(base.port, shift(s.ready, 3 + 1 + base.haul)), 1);
});
test("the calendar file has one whole-day entry for each date", () => {
  const s = schedule(base, "2027-01-01"), text = calendar(s.rows, r => `A, b; ${r.id}`, false, new Date("2027-01-01T00:00:00Z"));
  assert.equal(text.match(/BEGIN:VEVENT/g).length, s.rows.length);
  assert.match(text, /DTSTART;VALUE=DATE:20270302\r\nDTEND;VALUE=DATE:20270303\r\nSUMMARY:A\\, b\\; sail/);
  assert.equal(new Set(text.match(/UID:.+/g)).size, s.rows.length);
});
