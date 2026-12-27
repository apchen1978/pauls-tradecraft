// 自動檢查中文版文案有沒有出現禁用詞。詞的清單在 zh-copy-rules.json。
//   npm test                            跟其他檢查一起跑
//   node scripts/verify-zh-copy.mjs     單獨跑，直接列出檔名與行數
//
// How it decides what a Chinese reader sees: code is parsed, not searched, so comments, imports, English object keys and class
// names never count. A piece of text is English copy when it sits under an `en` key, on the English side of a language
// test, or is the English half of a pair such as t('未確認', 'Unknown'). It is Chinese copy when it contains Chinese, sits
// on the Chinese side, or is plain page text. A bare value such as barrier: "HIGH" is data, because code cannot tell whether
// a page prints it as it stands; when one does, name its file and field under shownFields in the rules file.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { parse } from "@babel/parser";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const CONFIG = JSON.parse(readFileSync(new URL("./zh-copy-rules.json", import.meta.url), "utf8"));
const CJK = /[㐀-鿿]/;
const escape = (word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const compileRules = (rules) => rules.map((rule) => {
  const words = rule.words.map(escape).join("|");
  const allowed = rule.allowedPhrases?.length ? new RegExp(rule.allowedPhrases.map(escape).join("|"), "g") : null;
  return { ...rule, allowed, pattern: new RegExp(rule.wholeWord ? `(?<![A-Za-z0-9_])(?:${words})(?![A-Za-z0-9_]|-[A-Za-z])` : words, rule.ignoreCase ? "gi" : "g") };
});

const blank = (text) => text.replace(/[^\n]/g, " ");
// Inside a string of markup only the words and the readable attributes count; tags, classes and ids are blanked in place.
const visibleOnly = (raw) => raw.replace(/<!--[\s\S]*?(?:-->|$)/g, blank).replace(/<\/?[A-Za-z][^<>]*(?:>|$)/g, (tag) => {
  let kept = "", last = 0;
  for (const m of tag.matchAll(/\s(?:title|alt|aria-label|placeholder)\s*=\s*(["'])([\s\S]*?)\1/g)) {
    const from = m.index + m[0].length - 1 - m[2].length;
    kept += blank(tag.slice(last, from)) + m[2]; last = from + m[2].length;
  }
  return kept + blank(tag.slice(last));
});

const keyName = (key) => key?.name ?? key?.value ?? "";
const langOfName = (name) => (/^(en|english)$|[a-z]En(glish)?$|^(en|english)[A-Z_]|_en$|(^|_)EN$/.test(name) ? "en" : /^(zh|chinese)$|[a-z]Zh$|^zh[A-Z_]|_zh$|(^|_)ZH$/.test(name) ? "zh" : null);
// "en" or "zh": which language the true side of a condition serves
function langOfTest(node, source) {
  if (node.type === "UnaryExpression" && node.operator === "!") { const inner = langOfTest(node.argument, source); return inner && (inner === "en" ? "zh" : "en"); }
  if (node.type === "LogicalExpression") return langOfTest(node.left, source) ?? langOfTest(node.right, source);
  if (node.type === "BinaryExpression" && /^[!=]==?$/.test(node.operator)) {
    const value = [node.left, node.right].find((side) => side.type === "StringLiteral")?.value;
    const lang = /^en/i.test(value ?? "") ? "en" : /^zh/i.test(value ?? "") ? "zh" : null;
    return lang && (node.operator[0] === "!" ? (lang === "en" ? "zh" : "en") : lang);
  }
  const name = source.slice(node.start, node.end).match(/(?:^|\.)(is)?(zh|en|chinese|english)$/i)?.[2]?.toLowerCase();
  return name ? (/^z|^c/.test(name) ? "zh" : "en") : null;
}

export function readScript(source, shownFields = []) {
  const pieces = [];
  const tree = parse(source, { sourceType: "unambiguous", errorRecovery: true, allowReturnOutsideFunction: true, plugins: ["jsx", "importAttributes"] });
  const textOf = (node) => source.slice(node.start, node.end);
  function context(trail) {
    for (let i = trail.length - 1; i > 0; i--) {
      const node = trail[i], up = trail[i - 1];
      let lang = null;
      if (up.type === "ObjectProperty" && up.value === node) lang = langOfName(keyName(up.key)) ?? (CJK.test(keyName(up.key)) && !CJK.test(textOf(node)) ? "en" : null); // a phrase list keyed by the Chinese
      else if (up.type === "VariableDeclarator" && up.init === node) lang = langOfName(keyName(up.id));
      else if (up.type === "ConditionalExpression" && up.test !== node) { lang = langOfTest(up.test, source); if (lang && up.alternate === node) lang = lang === "en" ? "zh" : "en"; }
      else if (up.type === "IfStatement" && up.test !== node) { lang = langOfTest(up.test, source); if (lang && up.alternate === node) lang = lang === "en" ? "zh" : "en"; }
      else if (up.type === "LogicalExpression" && up.operator === "&&" && up.right === node) lang = langOfTest(up.left, source);
      else if (up.type === "CallExpression" || (up.type === "ArrayExpression" && up.elements.length === 2)) {
        const list = up.type === "CallExpression" ? up.arguments : up.elements;
        if (list.includes(node) && !CJK.test(textOf(node)) && list.some((other) => other && other !== node && CJK.test(textOf(other)) && /Literal|Conditional|Binary/.test(other.type))) lang = "en";
      }
      if (lang) return lang;
    }
    return null;
  }
  function add(node, trail, from, to) {
    let raw = source.slice(from, to);
    if (node.type === "TemplateLiteral") for (const inner of node.expressions) raw = raw.slice(0, inner.start - from - 2) + blank(raw.slice(inner.start - from - 2, inner.end - from + 1)) + raw.slice(inner.end - from + 1);
    const text = visibleOnly(raw), lang = context(trail);
    if (lang === "en") return;
    const up = trail[trail.length - 2];
    const compared = up && ((up.type === "BinaryExpression" && /[=!]==?/.test(up.operator)) || up.type === "SwitchCase" || (up.type === "MemberExpression" && up.property === node));
    const field = up?.type === "ObjectProperty" && up.value === node && shownFields.includes(keyName(up.key));
    const shown = field || node.type === "JSXText" || (up?.type === "JSXExpressionContainer" && trail[trail.length - 3]?.type === "JSXElement") || (up?.type === "JSXAttribute" && /^(title|alt|aria-label|placeholder)$/.test(up.name.name));
    if (!compared && (lang === "zh" || CJK.test(text) || shown)) pieces.push({ text, offset: from });
  }
  (function walk(node, trail) {
    if (!node || typeof node.type !== "string") return;
    const path = [...trail, node];
    if (/^(Import|Export(All|Named)?)Declaration$/.test(node.type) && node.source) return;
    if (node.type === "ObjectProperty" && !node.computed && node.key.type === "StringLiteral" && CJK.test(node.key.value)) pieces.push({ text: source.slice(node.key.start, node.key.end), offset: node.key.start });
    if (node.type === "StringLiteral" || node.type === "JSXText") add(node, path, node.start, node.end);
    else if (node.type === "TemplateLiteral") add(node, path, node.start, node.end);
    for (const [name, value] of Object.entries(node)) {
      if (/^(loc|start|end|extra|comments|leadingComments|trailingComments|innerComments|errors|tokens)$/.test(name)) continue;
      if (node.type === "ObjectProperty" && name === "key" && !node.computed) continue;
      if (node.type === "JSXAttribute" && !/^(title|alt|aria-label|placeholder)$/.test(node.name.name) && node.value?.type === "StringLiteral") continue;
      for (const child of Array.isArray(value) ? value : [value]) if (child && typeof child === "object") walk(child, path);
    }
  })(tree.program, []);
  return pieces;
}

const VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/i;
export function readHtml(source) {
  const pieces = [], stack = [], pageLang = source.match(/<html[^>]*\blang=["']?([a-z]+)/i)?.[1]?.toLowerCase() === "en" ? "en" : "zh";
  const attr = (tag, name) => tag.match(new RegExp(`\\s${name}\\s*=\\s*(["'])([\\s\\S]*?)\\1`, "i"))?.[2] ?? null;
  const token = /<!--[\s\S]*?-->|<(script|style)\b[^>]*>([\s\S]*?)<\/\1\s*>|<\/?[A-Za-z][^>]*>/g;
  const lang = () => [...stack].reverse().find((item) => item.lang)?.lang ?? pageLang;
  const swapped = () => stack.some((item) => item.swapped);
  const text = (from, to) => { const value = source.slice(from, to); if (value.trim() && lang() !== "en" && !(swapped() && !CJK.test(value))) pieces.push({ text: value, offset: from }); };
  let last = 0;
  for (const m of source.matchAll(token)) {
    text(last, m.index); last = m.index + m[0].length;
    if (m[0].startsWith("<!--")) continue;
    if (m[1]) {
      const body = m.index + m[0].indexOf(">") + 1, type = attr(m[0].slice(0, m[0].indexOf(">") + 1), "type") ?? "";
      if (m[1].toLowerCase() === "script" && m[2].trim() && !/json|text\//i.test(type.replace("text/javascript", ""))) for (const piece of readScript(m[2])) pieces.push({ ...piece, offset: piece.offset + body });
      continue;
    }
    const name = m[0].match(/^<\/?([A-Za-z][\w-]*)/)[1].toLowerCase();
    if (m[0][1] === "/") { const at = stack.map((item) => item.name).lastIndexOf(name); if (at >= 0) stack.length = at; continue; }
    const marks = [attr(m[0], "lang"), attr(m[0], "data-lang"), attr(m[0], "data-lang-block"), attr(m[0], "data-language"), ...(attr(m[0], "class") ?? "").split(/\s+/)];
    const own = name === "html" ? null : marks.some((mark) => /^en(-|$)/i.test(mark ?? "")) ? "en" : marks.some((mark) => /^zh(-|$)/i.test(mark ?? "")) ? "zh" : null;
    if (!VOID.test(name) && !m[0].endsWith("/>")) stack.push({ name, lang: own, swapped: /\sdata-(copy|i18n|t|text|key|en)\b/i.test(m[0]) });
    if ((own ?? lang()) !== "en") {
      const words = visibleOnly(m[0]);
      if (CJK.test(words)) pieces.push({ text: words, offset: m.index });
      if (name === "meta" && /description|title/i.test(attr(m[0], "name") ?? attr(m[0], "property") ?? "") && CJK.test(attr(m[0], "content") ?? "")) { const content = attr(m[0], "content"); pieces.push({ text: content, offset: m.index + m[0].indexOf(content) }); }
    }
  }
  text(last, source.length);
  return pieces;
}

// A .json file is Chinese copy when it holds Chinese; one-word values without Chinese (barrier: "HIGH") are data.
export const readJson = (source) => {
  const offset = 1, pieces = readScript(`(${source}\n)`);
  return pieces.map((piece) => ({ ...piece, offset: piece.offset - offset }));
};

export function check(source, file, rules = compileRules(CONFIG.rules), shownFields = CONFIG.shownFields[file] ?? []) {
  if (/\.en\.json$/.test(file)) return [];
  const kind = extname(file), pieces = kind === ".html" ? readHtml(source) : kind === ".json" ? readJson(source) : readScript(source, shownFields);
  const found = new Map();
  for (const { text, offset } of pieces) for (const rule of rules) {
    // Mask complete approved terms for this rule only, preserving source offsets.
    const candidate = rule.allowed ? text.replace(rule.allowed, blank) : text;
    for (const hit of candidate.matchAll(rule.pattern)) {
      const at = offset + hit.index, line = source.slice(0, at).split("\n").length;
      const near = text.slice(Math.max(0, hit.index - 24), hit.index + hit[0].length + 24).replace(/\s+/g, " ").trim();
      found.set(`${at}:${rule.name}`, { file, line, word: hit[0], rule: rule.name, why: rule.why, near });
    }
  }
  return [...found.values()].sort((a, b) => a.line - b.line);
}

// Blank an approved sentence before checking, so only that sentence is let through.
export const letThrough = (source, file, exceptions = CONFIG.exceptions) => exceptions.filter((item) => item.file === file).reduce((text, item) => text.replaceAll(item.sentence, blank(item.sentence)), source);

export function scanSite(root = ROOT, config = CONFIG) {
  const files = [...config.scan.files], rules = compileRules(config.rules);
  const visit = (dir) => { for (const item of readdirSync(join(root, dir), { withFileTypes: true })) { const path = `${dir}/${item.name}`; if (item.isDirectory()) visit(path); else if (config.scan.extensions.includes(extname(item.name))) files.push(path); } };
  config.scan.folders.forEach(visit);
  const kept = files.filter((file) => !config.scan.skip.some((part) => `/${file}`.includes(part)));
  const read = (file) => readFileSync(join(root, file), "utf8").replaceAll("\r\n", "\n");
  const expired = config.exceptions.filter((item) => !kept.includes(item.file) || !read(item.file).includes(item.sentence));
  return { count: kept.length, expired, hits: kept.flatMap((file) => check(letThrough(read(file), file, config.exceptions), file, rules)) };
}

export const report = ({ count, hits }) => (hits.length
  ? `中文版有 ${hits.length} 處用了禁用詞：\n` + hits.map((hit) => `  ${hit.file}:${hit.line}  「${hit.word}」（${hit.rule}）  …${hit.near}…`).join("\n") + "\n" + [...new Set(hits.map((hit) => `${hit.rule}：${hit.why}`))].join("\n")
  : `中文版沒有禁用詞（檢查了 ${count} 個檔案）。`);

if (process.env.NODE_TEST_CONTEXT) {
  const lines = (source, file = "sample.js") => check(source, file).map((hit) => `${hit.line}:${hit.word}`);
  test("中文文案裡的禁用詞會被抓到，並指出行數", () => {
    assert.deepEqual(lines('const copy = {\n  zh: "狀態 UNKNOWN",\n  en: "State UNKNOWN",\n};'), ["2:UNKNOWN"]);
    assert.deepEqual(lines('const a = lang === "en" ? "High" : "High";'), ["1:High"]);
    assert.deepEqual(lines("const row = { zh: 'low' };"), ["1:low"]);
    assert.deepEqual(lines("const t = zh ? '這筆的淨貢獻' : 'Net';\nconst u = `<b class=\"high\">實拿 ${x}</b>`;"), ["1:淨貢獻", "2:實拿"]);
    assert.deepEqual(check("const row = { score: 'UNKNOWN', tone: 'low' };", "sample.js", undefined, ["score"]).map((hit) => hit.word), ["UNKNOWN"]);
    assert.deepEqual(lines("const words = { '實拿金額': 'Take-home' };"), ["1:實拿"]);
    assert.deepEqual(lines("const V = () => <p>Not_Identified</p>;", "sample.jsx"), ["1:Not_Identified"]);
    assert.deepEqual(lines('<html lang="zh-Hant"><body>\n<p>證據 <b>HIGH</b></p>\n<img alt="風險 medium"></body></html>', "sample.html"), ["2:HIGH", "3:medium"]);
    assert.deepEqual(lines("const row = { zh: '草稿：PLANNED — Not Sent', en: 'NOT SENT' };"), ["1:PLANNED", "1:Not Sent"]);
    assert.deepEqual(lines('{\n "note": "買方身分 UNKNOWN"\n}', "case.json"), ["2:UNKNOWN"]);
  });
  test("英文版、註解和程式內部的值不會誤報", () => {
    assert.deepEqual(lines("// 狀態 UNKNOWN\n/* 實拿 */\nconst x = { en: 'Unknown', status: 'unknown' };"), []);
    assert.deepEqual(lines("t('未確認', 'Unknown'); const label = { LOW: ['容易', 'Low'], zh: '低' };"), []);
    assert.deepEqual(lines("const s = { zh: '高', en: 'High' }; if (row.barrier === 'HIGH') el.className = 'is-unknown';"), []);
    assert.deepEqual(lines('<html lang="zh-Hant"><!-- 實拿 --><p class="unknown">待確認</p><span class="en">HIGH</span><section lang="en">Still unknown</section></html>', "sample.html"), []);
    assert.deepEqual(lines('{ "name": "公司甲", "barrier": "HIGH" }', "case.json"), []);
    assert.deepEqual(lines('{ "note": "UNKNOWN 中文" }', "case.en.json"), []);
    assert.deepEqual(lines("const s = { zh: 'highlight、slow、low-fidelity', en: '' };"), []);
    assert.deepEqual(lines("const words = { '快用完的東西': 'Item running low' }; const row = { name: '公司甲', barrier: 'HIGH' };"), []);
  });
  test("接受「中國大陸」與「大陸」，抓出單用「中國」的文案", () => {
    assert.deepEqual(lines("const zh = '中國大陸製，從中國大陸出貨';"), []);
    assert.deepEqual(lines("const zh = '中國大陸市場與中國進口依賴';"), ["1:中國"]);
    assert.deepEqual(lines('{"note":"大陸到日本"}', "case.json"), []);
    assert.deepEqual(lines('<p>中國製</p>', "sample.html"), ["1:中國"]);
    assert.deepEqual(lines("const V = () => <p>中国大陆工廠</p>;", "sample.jsx"), ["1:中国"]);
    assert.deepEqual(lines("const zh = '中國大陸 UNKNOWN';"), ["1:UNKNOWN"]);
  });
  test("例外只放行登記的那一句", () => {
    const exceptions = [{ file: "a.js", sentence: "查不到就寫 UNKNOWN。" }], source = "const zh = `查不到就寫 UNKNOWN。\n狀態 UNKNOWN`;";
    assert.deepEqual(lines(letThrough(source, "a.js", exceptions), "a.js"), ["2:UNKNOWN"]);
    assert.equal(lines(letThrough(source, "b.js", exceptions), "b.js").length, 2);
  });
  test("沒有過期的例外", () => { assert.deepEqual(scanSite().expired.map((item) => `${item.file}：${item.sentence}`), [], "這些例外的句子已經不在了，請從 zh-copy-rules.json 拿掉"); });
  test("網站中文版沒有禁用詞", () => { const result = scanSite(); assert.ok(result.count > 100, "掃描範圍不對，檔案太少"); assert.equal(result.hits.length, 0, report(result)); });
} else if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = scanSite();
  console.log(report(result));
  process.exitCode = result.hits.length ? 1 : 0;
}
