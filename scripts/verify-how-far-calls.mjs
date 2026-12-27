import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { CLIENTS, SILENT, LIMIT, spent, read } from "../public/prototype/how-far-calls/model.js";
const file = name => new URL(`../public/prototype/how-far-calls/${name}`, import.meta.url);
const plan = pick => Object.fromEntries([...CLIENTS, SILENT].map(c => [c.id, c.options.find((o, i) => pick(o.at(-1), i, c))[0]]));

test("each request has one answer that keeps the client, and it is not always in the same place", () => {
  for (const c of [...CLIENTS, SILENT]) assert.equal(c.options.filter(o => o.at(-1) === "hold").length, 1, c.id);
  assert.ok(new Set(CLIENTS.map(c => c.options.findIndex(o => o.at(-1) === "hold"))).size > 1);
});
test("every caller has portraits and a recording for each line", () => {
  let bytes = 0;
  for (const c of [...CLIENTS, SILENT]) for (const mood of ["", "-open", "-skeptical"]) assert.ok(existsSync(file(`${c.id}${mood}.webp`)), c.id + mood);
  for (const c of CLIENTS) for (const key of ["ask", ...c.options.map(o => o[0])]) { const size = statSync(file(`audio/${c.id}-${key}.mp3`)).size; assert.ok(size > 5000, c.id + key); bytes += size; }
  assert.ok(bytes < 900_000);
});
test("the director's limit covers sound choices; only the remake goes to the owner", () => {
  const best = plan(kind => kind === "hold");
  assert.ok(spent(best) + SILENT.options[0][3] <= LIMIT);
  assert.equal(read(best).held, 5);
  assert.deepEqual(CLIENTS.flatMap(c => c.options.filter(o => o[4]).map(o => c.id + o[0])), ["amelieremake"]);
  assert.ok(CLIENTS.flatMap(c => c.options).filter(o => o[4]).every(o => o[3] > LIMIT));
});
test("saying yes to everyone runs past the limit, and forgetting the quiet client changes the ending", () => {
  assert.ok(spent({ oscar: "give", elena: "all" }) > LIMIT);
  assert.match(read({ ...plan(kind => kind === "hold"), kenji: "wait" }).title, /安靜的那位/);
});
