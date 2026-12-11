// make-bible-chart-pdf.mjs: builds the blank, printable Bible reading chart (A4 portrait, 3 pages) that the reading chart page offers as a download.
// The PDF is committed (public/files/Bible-Reading-Chart-Blank.pdf) like the Capability Brief; run this only when the layout or the book list changes:
//   node scripts/make-bible-chart-pdf.mjs
// It needs Chrome (the same channel the Playwright tests use) and a CJK font on the machine.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "files", "Bible-Reading-Chart-Blank.pdf");

// Same books and chapter counts as public/prototype/bible-chart/index.html (a test compares the totals: 66 books, 1,189 chapters).
const BOOKS = [
 ["創世記",50],["出埃及記",40],["利未記",27],["民數記",36],["申命記",34],["約書亞記",24],["士師記",21],["路得記",4],["撒母耳記上",31],["撒母耳記下",24],
 ["列王紀上",22],["列王紀下",25],["歷代志上",29],["歷代志下",36],["以斯拉記",10],["尼希米記",13],["以斯帖記",10],["約伯記",42],["詩篇",150],["箴言",31],
 ["傳道書",12],["雅歌",8],["以賽亞書",66],["耶利米書",52],["耶利米哀歌",5],["以西結書",48],["但以理書",12],["何西阿書",14],["約珥書",3],["阿摩司書",9],
 ["俄巴底亞書",1],["約拿書",4],["彌迦書",7],["那鴻書",3],["哈巴谷書",3],["西番雅書",3],["哈該書",2],["撒迦利亞書",14],["瑪拉基書",4],
 ["馬太福音",28],["馬可福音",16],["路加福音",24],["約翰福音",21],["使徒行傳",28],["羅馬書",16],["哥林多前書",16],["哥林多後書",13],["加拉太書",6],["以弗所書",6],
 ["腓立比書",4],["歌羅西書",4],["帖撒羅尼迦前書",5],["帖撒羅尼迦後書",3],["提摩太前書",6],["提摩太後書",4],["提多書",3],["腓利門書",1],["希伯來書",13],["雅各書",5],
 ["彼得前書",5],["彼得後書",3],["約翰一書",5],["約翰二書",1],["約翰三書",1],["猶大書",1],["啟示錄",22],
];
const OT = 39, PER_ROW = 20;
const total = BOOKS.reduce((a, b) => a + b[1], 0);
if (BOOKS.length !== 66 || total !== 1189) throw new Error(`book list is wrong: ${BOOKS.length} books, ${total} chapters`);

// A4 portrait, 12 mm margins: 273 mm of height. Cells are 7 mm; every book after the first on a page adds a 1.4 mm gap.
// Pages are filled by height (not by row count) so nothing spills onto an extra sheet.
const CELL = 6, GAP = 1.2, PAGE_H = 266, BAR_H = 9, FOOT_H = 9, HEAD_H = 36, VERSE_H = 24;
const pages = []; let page = { rows: [], head: true, section: "舊約" }, used = HEAD_H + BAR_H;
const limit = (last) => PAGE_H - FOOT_H - (last ? VERSE_H : 0);
BOOKS.forEach(([name, n], i) => {
  const rows = Math.ceil(n / PER_ROW), h = rows * CELL + (page.rows.length ? GAP : 0);
  const startsNT = i === OT, lastBook = i === BOOKS.length - 1;
  // keep room for the closing verse on the New Testament page: leave the final book there if it would not fit
  if (startsNT || used + h > limit(i >= OT)) { pages.push(page); page = { rows: [], head: false, section: i < OT ? "舊約（續）" : "新約" }; used = BAR_H; }
  used += rows * CELL + (page.rows.length ? GAP : 0);
  for (let r = 0; r < rows; r++) page.rows.push({ name: r === 0 ? name : "", first: r === 0, from: r * PER_ROW + 1, to: Math.min((r + 1) * PER_ROW, n) });
});
pages.push(page);

const row = (r) => `<div class="row${r.first ? " first" : ""}"><div class="name">${r.name}</div>${Array.from({ length: PER_ROW }, (_, k) => {
  const c = r.from + k; return c <= r.to ? `<div class="box"><i>${c}</i></div>` : `<div class="box none"></div>`; }).join("")}</div>`;
const html = `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><title>讀經進度表（空白）</title><style>
@page { size: A4 portrait; margin: 12mm; }
* { box-sizing: border-box; } body { margin: 0; font-family: "Noto Sans TC", "Microsoft JhengHei", "PingFang TC", sans-serif; color: #193a35; }
.page { height: 266mm; overflow: hidden; page-break-after: always; position: relative; } .page:last-child { page-break-after: auto; }
h1 { margin: 0 0 1.5mm; font-size: 20pt; letter-spacing: .02em; }
.lead { margin: 0 0 2mm; font-size: 9pt; color: #44524b; line-height: 1.55; }
.dates { margin: 0 0 3mm; font-size: 9.5pt; } .dates u { display: inline-block; min-width: 9mm; text-decoration: none; border-bottom: .3mm solid #193a35; }
.bar { display: inline-block; margin: 0 0 1.6mm; padding: .6mm 4mm; background: #193a35; color: #fff; font-weight: 800; font-size: 11pt; border-radius: 1.2mm; }
.small { font-size: 8pt; color: #5a6b64; margin-left: 3mm; }
.row { display: flex; align-items: stretch; height: ${CELL}mm; } .row.first { margin-top: 1.2mm; } .row.first:first-of-type, .bar + .row { margin-top: 0; }
.name { width: 34mm; padding-right: 2mm; display: flex; align-items: center; justify-content: flex-end; font-weight: 700; font-size: 9.5pt; text-align: right; }
.box { width: ${CELL}mm; height: ${CELL}mm; border: .25mm solid #8c978f; margin: 0 -.125mm -.125mm 0; position: relative; }
.box i { position: absolute; left: .6mm; top: .3mm; font-style: normal; font-size: 5.2pt; color: #9aa59f; }
.box.none { border: 0; }
.verse { position: absolute; left: 0; right: 0; bottom: 0; border-top: .3mm solid #cfd6cd; padding-top: 3mm; font-size: 9pt; line-height: 1.7; color: #44524b; }
.verse small { display: block; color: #5a6b64; margin-top: 1mm; font-size: 8pt; }
.foot { position: absolute; right: 0; bottom: -1mm; font-size: 7pt; color: #8c978f; }
</style></head><body>
${pages.map((p, i) => `<section class="page">
  ${p.head ? `<h1>讀經進度表</h1>
  <p class="lead">全本聖經 66 卷、1189 章。讀完一章，在方格內劃一斜線；讀第二遍時，可劃成交叉線，或換不同顏色的筆。</p>
  <p class="dates">開始：<u></u> 年 <u></u> 月 <u></u> 日　預計完成：<u></u> 年 <u></u> 月 <u></u> 日　完成：<u></u> 年 <u></u> 月 <u></u> 日</p>` : ""}
  <div class="bar">${p.section}</div>${p.section === "舊約" ? `<span class="small">39 卷 · 929 章</span>` : p.section === "新約" ? `<span class="small">27 卷 · 260 章</span>` : ""}
  ${p.rows.map(row).join("")}
  ${i === pages.length - 1 ? `<div class="verse">「聖經都是神所默示的，於教訓、督責、使人歸正、教導人學義，都是有益的；叫屬神的人得以完全，預備行各樣的善事。」<small>提摩太後書 3:16–17（和合本）</small></div>` : ""}
  <div class="foot">${i + 1} / ${pages.length} · paulstradecraft.com/prototype/bible-chart/</div>
</section>`).join("\n")}
</body></html>`;

const tmp = path.join(process.env.TEMP || process.env.TMPDIR || ".", "bible-chart-blank.html");
fs.writeFileSync(tmp, html, "utf8");
const browser = await chromium.launch({ channel: "chrome" });
const pageObj = await browser.newPage();
await pageObj.goto(pathToFileURL(tmp).href);
await pageObj.pdf({ path: OUT, preferCSSPageSize: true, printBackground: true });
await browser.close();
console.log(`wrote ${path.relative(ROOT, OUT)}: ${pages.length} pages, ${(fs.statSync(OUT).size / 1024).toFixed(0)} KB`);
