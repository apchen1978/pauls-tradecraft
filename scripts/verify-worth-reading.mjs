import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MAILS, NEEDS, PICKS, byId, ending, readLetter, CHECKS, fixPrompt } from "../prototype/worth-reading/model.js";

const letter = (id, lang = 0) => { const m = byId(id); return [m.subject[lang], [m.first, ...m.body].map(x => x[lang]).join("\n")]; };
const trios = MAILS.flatMap((a, i) => MAILS.slice(i + 1).flatMap((b, j) => MAILS.slice(i + j + 2).map(c => [a.id, b.id, c.id])));

test("all 56 choices of three, with every reply, lead to an ending in both languages", () => {
  assert.equal(trios.length, 56);
  for (const opened of trios) for (let bits = 0; bits < 8; bits++) {
    const acts = Object.fromEntries(opened.map((id, i) => [id, bits >> i & 1 ? "reply" : "leave"])), e = ending(opened, acts);
    for (const pair of [e.title, ...e.lines.map(l => l[1])]) assert.ok(pair[0] && /[\u4e00-\u9fff]/.test(pair[1]) && !/[\u4e00-\u9fff]/.test(pair[0]));
    assert.equal(e.missed.length, MAILS.length - PICKS);
    // Doing what the fraud asks is never a good day.
    if (acts.bank === "reply") assert.match(e.title[0], /cost more/);
  }
});
test("the best three are all worth it, and good letters left closed are said out loud", () => {
  const all = { leo: "reply", omar: "reply", mei: "reply", viktor: "reply" };
  assert.match(ending(["leo", "omar", "mei"], all).title[0], /three worth it/);
  assert.match(ending(["viktor", "omar", "mei"], all).title[0], /three worth it/);
  assert.ok(ending(["coop", "urgent", "aurora"], {}).lines.every(l => l[0] === "bad"));
  assert.equal(NEEDS.length, 3);
});
test("the clear letter has everything, the empty one has nothing, in both languages", () => {
  for (const lang of [0, 1]) {
    const good = readLetter(...letter("leo", lang)), empty = readLetter(...letter("coop", lang));
    assert.deepEqual([good.missing, good.empty, good.top], [[], 0, []]);
    assert.deepEqual(empty.missing, Object.keys(CHECKS));
    assert.ok(empty.empty >= 5 && empty.top.length === 2);
  }
});
test("subjects: a fake RE:, shouting, an empty word, a blank left in", () => {
  const top = (s, b = "Hi Ann, I saw your oak range.") => readLetter(s, b).top.map(x => x[0]).join(" ");
  assert.match(top("RE: URGENT!!! 50% OFF"), /wrote to you before.*advert/);
  assert.match(top("Hello"), /any letter/);
  assert.match(top(""), /empty/);
  assert.match(top("Oak shelves", "Hi [name], I saw your oak range."), /\[blank\]/);
  assert.equal(top("FOB price for oak shelves"), "");
});
test("marks never overlap, and questions are counted", () => {
  for (const m of MAILS) for (const lang of [0, 1]) {
    const [s, b] = letter(m.id, lang), r = readLetter(s, b);
    r.marks.forEach((x, i) => { assert.ok(x.end > x.at); if (i) assert.ok(x.at >= r.marks[i - 1].end); });
  }
  assert.equal(readLetter("x", "One? Two? Three? Four?").has.ask, false);
  assert.equal(readLetter("x", "One?").has.ask, true);
});
test("the request for an AI forbids making things up and keeps the letter as written", () => {
  for (const zh of [true, false]) {
    const text = fixPrompt("Hello", "We are a professional manufacturer.", zh);
    assert.match(text, zh ? /不要編造/ : /Do not make up/);
    assert.ok(text.endsWith("We are a professional manufacturer."));
  }
});
test("the deploy copies every file the page needs", () => {
  const line = readFileSync(new URL("../.github/workflows/deploy.yml", import.meta.url), "utf8").split("\n").find(l => l.includes("cp prototype/worth-reading/"));
  for (const file of ["index.html", "app.js", "model.js", "style.css"]) assert.ok(line.includes(`prototype/worth-reading/${file}`), file);
});
