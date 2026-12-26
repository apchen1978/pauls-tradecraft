// make-onepager.mjs — 從 JSON 資料檔產生一頁簡介 PDF（單一管線、雙語）
// 資料來源：content/onepager-zh.json / content/onepager-en.json（可經 CLI 指定其他資料檔）
// 用法：
//   node scripts/make-onepager.mjs                    -> 產生 ZH（預設）
//   node scripts/make-onepager.mjs en                 -> 產生 EN
//   node scripts/make-onepager.mjs zh                 -> 產生 ZH
//   node scripts/make-onepager.mjs path/to/file.json  -> 用指定資料檔（依 locale 欄位決定輸出名）
// 每次網站更新時由 GitHub Actions 自動重跑兩個 locale → PDF 永遠同步
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function loadHeroBackdropUri() {
  const port = path.join(ROOT, "public/images/hero-starport.webp");
  if (fs.existsSync(port)) return `data:image/webp;base64,${fs.readFileSync(port).toString("base64")}`;
  // Prefer JPEG so Chrome print-to-pdf embeds native /DCTDecode (~170 KB EN PDF instead of >1 MB lossless Flate)
  const jpgPath = path.join(__dirname, "assets", "editorial-pitch", "onepager-hero.jpg");
  if (fs.existsSync(jpgPath)) {
    return `data:image/jpeg;base64,${fs.readFileSync(jpgPath).toString("base64")}`;
  }
  const webpPath = path.join(__dirname, "assets", "editorial-pitch", "hero-showroom.webp");
  if (fs.existsSync(webpPath)) {
    return `data:image/webp;base64,${fs.readFileSync(webpPath).toString("base64")}`;
  }
  return "";
}

const HERO_BACKDROP_URI = loadHeroBackdropUri();

export function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function link(href, label, cls = "") {
  const attr = cls ? ` class="${cls}"` : "";
  return `<a${attr} href="${esc(href)}">${esc(label)}</a>`;
}

function splitDash(text) {
  const str = String(text ?? "");
  const cut = str.indexOf("—");
  if (cut < 0) return { head: "", body: str.trim() };
  const rawBody = str.slice(cut + 1).trim();
  const body = rawBody.replace(/^[a-z]/, (c) => c.toUpperCase());
  return {
    head: str.slice(0, cut).trim(),
    body,
  };
}

export function renderOnePagerHtml(data, locale = "zh") {
  const isCJK = locale === "zh";
  const sansStack = isCJK
    ? '"Noto Sans CJK TC", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", "Segoe UI", sans-serif'
    : '"Geist Variable", "Segoe UI", "Helvetica Neue", Arial, sans-serif';
  const serifStack = isCJK
    ? '"Noto Serif CJK TC", "Noto Serif TC", "Songti TC", "PMingLiU", "Noto Sans CJK TC", Georgia, serif'
    : 'Georgia, "Noto Serif", "Times New Roman", serif';
  const monoStack = '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace';
  const htmlLang = isCJK ? "zh-Hant" : "en";
  const roman = ["I", "II", "III", "IV", "V", "VI"];

  // Services: clean editorial rows with left Roman rail inside the primary narrative column
  const servicesList = (data.services || [])
    .map((s, i) => {
      const { head, body } = splitDash(s);
      const num = roman[i] || String(i + 1).padStart(2, "0");
      if (!head) {
        return `<li class="svc-row"><span class="svc-idx mono">${num}</span><div class="svc-copy"><p class="svc-body">${esc(body)}</p></div></li>`;
      }
      return `<li class="svc-row"><span class="svc-idx mono">${num}</span><div class="svc-copy"><strong class="svc-head">${esc(head)}</strong><p class="svc-body">${esc(body)}</p></div></li>`;
    })
    .join("");

  // One link per row, including the description and evidence label.
  const worksList = data.works.map((work, i) => {
    const { head, body } = splitDash(work);
    const documented = new URL(data.workLinks[i]).pathname === "/ai-lab/orchestration/";
    const label = documented ? (isCJK ? "真實執行紀錄" : "Documented run") : (isCJK ? "示範資料" : "Sample data");
    return `<li><a class="work-card" href="${esc(data.workLinks[i])}">
      <span class="work-num mono">${String(i + 1).padStart(2, "0")}</span>
      <span class="work-title">${esc(head)}<small>${label}</small></span>
      <span class="work-body">${esc(body)}</span>
      <svg width="14" height="14" aria-hidden="true" viewBox="0 0 12 12" fill="none" stroke="#856d36" stroke-width="1.4"><path d="M2 10l8-8M4 2h6v6"/></svg>
    </a></li>`;
  }).join("");

  const worksSecondaryList = (data.worksSecondary || [])
    .map((w) => `<li>${esc(w)}</li>`)
    .join("");

  // Deliverables: quiet stacked dossier items inside the warm-stone right rail
  const deliverables = (data.deliverables || [])
    .map(
      (item, index) =>
        `<article class="deliverable"><span class="deliv-num mono">${String(index + 1).padStart(2, "0")}</span><div class="deliv-copy"><h3>${esc(item.title)}</h3><p>${esc(item.body)}</p></div></article>`
    )
    .join("");

  const stats = (data.stats || [])
    .map((s) => `<div class="stat"><b class="serif">${esc(s.value)}</b><span>${esc(s.label)}</span></div>`)
    .join("");

  const leverage = data.leverage
    ? `<section class="leverage"><p class="eyebrow">${esc(data.leverageTitle || "")}</p><p class="leverage-body">${esc(data.leverage)}</p></section>`
    : "";

  const garage = data.garageBody
    ? `<section class="garage"><p class="eyebrow">${data.garageHref ? link(data.garageHref, data.garageLabel || "", "eyebrow-link") : esc(data.garageLabel || "")}</p><h3 class="serif">${esc(data.garageTitle || "")}</h3><p class="garage-body">${esc(data.garageBody)}</p></section>`
    : "";

  const featured = data.featuredTitle
    ? `<section class="featured"><p class="eyebrow">${esc(data.featuredLabel || "")}</p><h3 class="serif">${data.featuredHref ? link(data.featuredHref, data.featuredTitle) : esc(data.featuredTitle)}</h3><p class="featured-body">${esc(data.featuredBody || "")}</p></section>`
    : "";

  const worksHeading = data.worksHref
    ? link(data.worksHref, data.worksTitle || "", "works-heading-link")
    : esc(data.worksTitle || "");
  const worksLead = data.worksLead ? `<p class="works-lead">${esc(data.worksLead)}</p>` : "";
  const disclaimer = data.disclaimer ? `<p class="disclaimer">${esc(data.disclaimer)}</p>` : "";

  const siteHref = data.url ? `https://${String(data.url).replace(/^https?:\/\//, "")}` : "";
  const site = data.url ? link(siteHref + "/?lang=" + locale, data.url, "footer-site") : "";
  const email = data.email ? link(`mailto:${data.email}`, data.email) : "";
  const line = data.lineUrl ? link(data.lineUrl, data.lineLabel || "LINE") : "";
  const contactLink = link(siteHref + "/?lang=" + locale + "#contact", isCJK ? "聯絡 Paul" : "Contact Paul", "footer-contact");
  const contact = [contactLink, email, line].filter(Boolean).join('<span class="dot"> · </span>');
  const left = [esc(data.brand || ""), site].filter(Boolean).join('<span class="dot"> · </span>');

  const heroImg = HERO_BACKDROP_URI
    ? `<img class="hero-photo" src="${HERO_BACKDROP_URI}" alt="" />`
    : "";

  return `<!doctype html>
<html lang="${htmlLang}">
<head>
<meta charset="utf-8">
<title>${esc(data.brand)} | ${esc(data.worksTitle)}</title>
<style>
  /* Swiss Architectural Luxury Monograph:
     1) Deep Cool Obsidian-Slate Cinematic Hero (#090B0E + bespoke architectural light/shadow)
     2) Asymmetric Editorial Two-Column Spread (55% Crisp Pure White #FFFFFF | 45% Cool Slate #EEF0F2 full-bleed rail)
     3) Full-Width Gallery Showcase (Cool mist #F6F7F9 + pure white #FFFFFF architectural cards)
     4) Deep Obsidian Closing Invitation & Footer Bookend — ZERO warm pink/beige/taupe cast */
  @page { size: A4; margin: 0; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    width: 210mm;
    height: 297mm;
    overflow: hidden;
    font-family: ${sansStack};
    background: #ffffff;
    color: #12161a;
    display: flex;
    flex-direction: column;
    -webkit-font-smoothing: antialiased;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .serif { font-family: ${serifStack}; }
  .mono { font-family: ${monoStack}; }
  a { color: inherit; text-decoration: none; }

  /* ===== MOVEMENT 1: DEEP COOL OBSIDIAN CINEMATIC HERO ===== */
  .hero {
    position: relative;
    overflow: hidden;
    background: radial-gradient(circle at 82% 28%, #161b20 0%, #090b0e 72%);
    color: #f4f6f8;
    padding: 9.4mm 14.5mm 6mm;
    flex-shrink: 0;
  }
  .hero-photo {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 80% 65%;
    opacity: 0.94;
  }
  .hero-scrim {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(96deg, rgba(9, 11, 14, 0.97) 0%, rgba(10, 13, 16, 0.90) 47%, rgba(12, 16, 20, 0.34) 74%, rgba(9, 11, 14, 0.14) 100%),
      linear-gradient(180deg, rgba(9, 11, 14, 0.14) 0%, rgba(9, 11, 14, 0.04) 54%, rgba(9, 11, 14, 0.88) 100%);
  }
  .hero-inner {
    position: relative;
    z-index: 2;
  }
  .kicker {
    display: inline-flex;
    align-items: center;
    gap: 3mm;
    font-size: 7.4pt;
    font-weight: 700;
    letter-spacing: ${isCJK ? "1.7pt" : "1.1pt"};
    color: #d4ba7a;
    text-transform: uppercase;
  }
  .kicker::before {
    content: "";
    display: inline-block;
    width: 6.5mm;
    height: 0.35mm;
    background: #b59a58;
  }
  .hero h1 {
    text-wrap: balance;
    margin-top: 3mm;
    max-width: ${isCJK ? "126mm" : "136mm"};
    font-size: ${isCJK ? "20.4pt" : "17.6pt"};
    line-height: ${isCJK ? "1.24" : "1.18"};
    font-weight: 600;
    letter-spacing: ${isCJK ? "0.2pt" : "-0.25pt"};
    color: #f7f8fa;
  }
  .hero-rule {
    width: 13mm;
    height: 0.45mm;
    background: #b59a58;
    margin: 2.6mm 0 2.2mm;
  }
  .lead-demo {
    display: inline-block;
    margin: 0 0 1.4mm;
    color: #ffe0a1;
    font-size: 11pt;
    font-weight: 700;
    line-height: 1.3;
    text-decoration: underline;
    text-underline-offset: 2pt;
  }
  .review-link { margin-left: 5mm; font-size: 9pt; color: #f2e5c9; text-decoration: underline; text-underline-offset: 2pt; }
  .positioning {
    font-size: 8.8pt;
    font-weight: 600;
    color: #d4ba7a;
    letter-spacing: ${isCJK ? "1.2pt" : "0.9pt"};
  }
  .sub {
    margin-top: 1.9mm;
    max-width: 138mm;
    font-size: ${isCJK ? "8.4pt" : "8.15pt"};
    line-height: ${isCJK ? "1.5" : "1.43"};
    color: rgba(235, 240, 245, 0.84);
  }
  .stats {
    position: relative;
    z-index: 2;
    margin-top: 3.8mm;
    padding-top: 2.8mm;
    border-top: 0.3mm solid rgba(212, 186, 122, 0.36);
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 5mm;
  }
  .stat {
    position: relative;
    padding-left: 3.6mm;
    border-left: 0.3mm solid rgba(235, 240, 245, 0.22);
  }
  .stat:first-child {
    padding-left: 0;
    border-left: none;
  }
  .stat b {
    display: block;
    font-size: 16.5pt;
    font-weight: 500;
    line-height: 1.05;
    color: #e4cb8e;
    letter-spacing: 0.2pt;
  }
  .stat span {
    display: block;
    margin-top: 1.1mm;
    font-size: 7.3pt;
    line-height: 1.32;
    color: rgba(235, 240, 245, 0.78);
  }

  /* ===== MOVEMENT 2: CRISP COOL ARCHITECTURAL CANVAS ===== */
  .editorial {
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    background: #ffffff;
  }

  /* Upper Asymmetric Magazine Spread: 55% Crisp Pure White | 45% Cool Architectural Slate Rail */
  .spread {
    display: grid;
    grid-template-columns: 1.23fr 1fr;
    border-bottom: 0.32mm solid #dce1e6;
    flex: 1 1 auto;
  }
  .col-main {
    background: linear-gradient(180deg, #ffffff 0%, #fafbfc 100%);
    padding: 6.2mm 7.6mm 5.6mm 14.5mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 4mm;
  }
  .col-rail {
    background: linear-gradient(180deg, #f0f2f5 0%, #e9edf1 100%);
    border-left: 0.32mm solid #d8dee4;
    padding: 6.2mm 14.5mm 5.6mm 6.8mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 3.6mm;
  }

  .col-main > section:has(.services), .col-rail > section:has(.deliverables) {
    display: flex;
    flex: 1;
    flex-direction: column;
  }
  .spread :is(.services, .deliverables) {
    flex: 1;
    justify-content: space-around;
  }
  .sec-head {
    display: flex;
    align-items: center;
    gap: 2.3mm;
    margin-bottom: 2.6mm;
  }
  .sec-head::before {
    content: "";
    display: inline-block;
    width: 4.2mm;
    height: 0.38mm;
    background: #a08648;
    flex-shrink: 0;
  }
  .sec-head h2 {
    font-size: 7.2pt;
    font-weight: 700;
    letter-spacing: 1.25pt;
    text-transform: uppercase;
    color: #7d6630;
  }
  .col-rail .sec-head h2 {
    font-size: ${isCJK ? "6.6pt" : "7.1pt"};
    letter-spacing: ${isCJK ? "0.65pt" : "1.2pt"};
    white-space: nowrap;
  }

  /* Left Column: Services as sleek horizontal numbered rows */
  .services {
    list-style: none;
    display: flex;
    flex-direction: column;
  }
  .svc-row {
    display: grid;
    grid-template-columns: 7.5mm 1fr;
    gap: 2.2mm;
    align-items: baseline;
    padding: 2.4mm 0;
    border-top: 0.28mm solid #e2e6ea;
  }
  .svc-row:first-child {
    border-top: 0.45mm solid #12161a;
    padding-top: 2.6mm;
  }
  .svc-row:last-child {
    padding-bottom: 0;
  }
  .svc-idx {
    font-size: 7.2pt;
    font-weight: 700;
    letter-spacing: 0.8pt;
    color: #856d36;
  }
  .svc-head {
    display: block;
    font-size: ${isCJK ? "9.5pt" : "9.1pt"};
    font-weight: 700;
    line-height: 1.25;
    color: #12161a;
  }
  .svc-body {
    margin-top: 0.9mm;
    font-size: 8.9pt;
    line-height: ${isCJK ? "1.5" : "1.4"};
    color: #404850;
  }

  /* Left Column Bottom: How I Work editorial manifesto (clean architectural gold rule) */
  .leverage {
    margin: 4.5mm 14mm;
    padding: 0.6mm 0 0.6mm 3.8mm;
    border-left: 0.55mm solid #a08648;
  }
  .eyebrow {
    font-size: ${isCJK ? "7pt" : "6.7pt"};
    font-weight: 700;
    letter-spacing: ${isCJK ? "1.1pt" : "0.95pt"};
    text-transform: uppercase;
    color: #7d6630;
  }
  .eyebrow-link {
    border-bottom: 0.3mm solid rgba(125, 102, 48, 0.48);
    padding-bottom: 0.15mm;
  }
  .leverage-body {
    margin-top: 1.2mm;
    font-size: 9pt;
    line-height: ${isCJK ? "1.52" : "1.42"};
    color: #2c333a;
  }

  /* Right Cool-Slate Rail: Deliverables stacked cleanly */
  .deliverables {
    display: flex;
    flex-direction: column;
  }
  .deliverable {
    display: grid;
    grid-template-columns: 6.5mm 1fr;
    gap: 1.8mm;
    align-items: baseline;
    padding: 2.4mm 0;
    border-top: 0.26mm solid #d5dbe1;
  }
  .deliverable:first-child {
    border-top: 0.45mm solid #12161a;
    padding-top: 2.2mm;
  }
  .deliverable:last-child {
    padding-bottom: 0;
  }
  .deliv-num {
    font-size: 6.8pt;
    font-weight: 700;
    letter-spacing: 0.8pt;
    color: #856d36;
  }
  .deliverable h3 {
    font-size: ${isCJK ? "8.7pt" : "8.4pt"};
    font-weight: 700;
    line-height: 1.25;
    color: #12161a;
  }
  .deliverable p {
    margin-top: 0.65mm;
    font-size: 8.8pt;
    line-height: ${isCJK ? "1.45" : "1.37"};
    color: #464f58;
  }

  /* Right Rail Bottom: Digital Garage in cool slate / charcoal / brass */
  .garage {
    padding-top: 3mm;
    border-top: 0.4mm solid #c5cdd5;
  }
  .garage h3 {
    margin-top: 1.2mm;
    font-size: ${isCJK ? "10.2pt" : "9.8pt"};
    font-weight: 600;
    line-height: 1.28;
    color: #12161a;
  }
  .garage-body {
    margin-top: 1.1mm;
    font-size: ${isCJK ? "7.6pt" : "7.35pt"};
    line-height: ${isCJK ? "1.48" : "1.4"};
    color: #424b54;
  }

  /* Optional featured highlight */
  .featured {
    padding: 2.6mm 3.4mm;
    border-left: 0.65mm solid #a08648;
    background: #f4f6f8;
  }
  .featured h3 {
    margin-top: 0.8mm;
    font-size: 9.8pt;
    font-weight: 600;
    color: #12161a;
  }
  .featured-body {
    margin-top: 0.8mm;
    font-size: 7.8pt;
    line-height: 1.44;
    color: #404850;
  }

  /* ===== LOWER GALLERY BAND: COOL MIST + PURE WHITE ARCHITECTURAL CARDS ===== */
  .works-band {
    background: #f6f7f9;
    padding: 5.4mm 14.5mm 5.8mm;
    flex-shrink: 0;
  }
  .works-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 6mm;
    margin-bottom: 3mm;
  }
  .works-heading {
    display: flex;
    align-items: center;
    gap: 2.6mm;
    font-size: ${isCJK ? "12.4pt" : "11.6pt"};
    font-weight: 600;
    line-height: 1.2;
    color: #12161a;
    flex-shrink: 0;
  }
  .works-heading::before {
    content: "";
    display: inline-block;
    width: 5mm;
    height: 0.45mm;
    background: #a08648;
  }
  .works-heading-link {
    border-bottom: 0.3mm solid rgba(160, 134, 72, 0.5);
    padding-bottom: 0.25mm;
  }
  .works-lead {
    font-size: ${isCJK ? "7.55pt" : "7.25pt"};
    line-height: 1.35;
    color: #5b646e;
    text-align: right;
  }
  .works { list-style: none; background: white; border-top: .55mm solid #a08648; }
  .works li + li { border-top: .25mm solid #d5dbe1; }
  .work-card {
    display: grid;
    grid-template-columns: 8mm 48mm 1fr 4mm;
    gap: 3mm;
    align-items: center;
    padding: 4.3mm 3mm;
  }
  .works li:first-child { background: #10283b; color: white; }
  .work-num { font-size: 10pt; color: #856d36; }
  .work-title { font-size: 10pt; font-weight: 700; line-height: 1.32; }
  .work-title small { display:block; margin-top: 1mm; color: #57636e; font-size: 7.6pt; font-weight: 500; }
  .works li:first-child :is(small, .work-num) { color: #f1d097; }
  .works li:first-child svg { stroke: #f1d097; }
  .work-body { font-size: 9.1pt; line-height: 1.48; text-wrap: pretty; }
  .works-secondary-label {
    font-size: 7pt;
    color: #5b646e;
    letter-spacing: 1pt;
    text-transform: uppercase;
    margin-top: 2.2mm;
  }
  .works-secondary {
    list-style: none;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.6mm 6mm;
    margin-top: 1mm;
  }
  .works-secondary li {
    font-size: 7pt;
    color: #5b646e;
    line-height: 1.4;
  }

  /* ===== MOVEMENT 3: DEEP OBSIDIAN CLOSING BOOKEND & FOOTER ===== */
  .closing {
    flex-shrink: 0;
    background: linear-gradient(155deg, #111519 0%, #090b0e 100%);
    color: #f4f6f8;
    padding: 4.8mm 14.5mm 5.2mm;
    border-top: 0.5mm solid #b59a58;
  }
  .closing-kicker {
    display: inline-flex;
    align-items: center;
    gap: 2.4mm;
    font-size: 7pt;
    font-weight: 700;
    letter-spacing: 1.5pt;
    text-transform: uppercase;
    color: #d4ba7a;
  }
  .closing-kicker::before {
    content: "";
    display: inline-block;
    width: 4.5mm;
    height: 0.35mm;
    background: #b59a58;
  }
  .process {
    margin-top: 1.6mm;
    font-size: ${isCJK ? "9.6pt" : "9.2pt"};
    line-height: ${isCJK ? "1.42" : "1.36"};
    font-weight: 500;
    color: #f7f8fa;
  }
  .footer {
    margin-top: 3mm;
    padding-top: 2.2mm;
    border-top: 0.28mm solid rgba(235, 240, 245, 0.16);
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 6mm;
    font-size: 7.4pt;
    color: rgba(235, 240, 245, 0.68);
  }
  .footer-row {
    display: flex;
    align-items: baseline;
    gap: 4mm;
    letter-spacing: 0.6pt;
    color: #d4ba7a;
    font-weight: 600;
    flex-shrink: 0;
  }
  .footer-site, .footer-contact {
    border-bottom: 0.3mm solid rgba(212, 186, 122, 0.55);
    padding-bottom: 0.2mm;
  }
  .disclaimer {
    font-size: 7.2pt;
    line-height: 1.35;
    color: rgba(235, 240, 245, 0.52);
  }

  /* Fine-tuned EN proportions so both locales fit comfortably on 1 A4 page across Windows & Ubuntu */
  .latin .hero { padding: 8.2mm 14mm 5.2mm; }
  .latin .hero h1 { font-size: 17.2pt; margin-top: 2.6mm; }
  .latin .hero-rule { margin: 2.3mm 0 2mm; }
  .latin .stats { margin-top: 3.3mm; padding-top: 2.5mm; }
  .latin .col-main { padding: 4.8mm 6.8mm 4.4mm 14mm; gap: 2.8mm; }
  .latin .col-rail { padding: 4.8mm 14mm 4.4mm 6.2mm; gap: 2.6mm; }
  .latin .sec-head { margin-bottom: 2mm; }
  .latin .garage { padding-top: 2.4mm; }
  .latin .works-band { padding: 4.4mm 14mm 4.6mm; }
  .latin .works-header { gap: 2mm; margin-bottom: 3mm; }
  .latin .works-lead { text-align: left; padding-left: 7.6mm; }
  .latin .work-body { font-size: 8.8pt; }
  .latin .work-card { grid-template-columns: 8mm 38mm 1fr 4mm; }
  .latin .closing { padding: 4.1mm 14mm 4.5mm; }
  .latin .footer { margin-top: 2.5mm; padding-top: 1.9mm; }
</style>
</head>
<body class="${isCJK ? "cjk" : "latin"}">
  <header class="hero">
    ${heroImg}
    <div class="hero-scrim"></div>
    <div class="hero-inner">
      <div class="kicker">${esc(data.kicker || "")}</div>
      <h1 class="serif">${esc(data.title || "")}</h1>
      <div class="hero-rule"></div>
      ${link(data.leadHref, data.leadDemo, "lead-demo")}
      ${link(data.workLinks[1], data.reviewLabel, "review-link")}
      ${data.positioning ? `<p class="positioning">${esc(data.positioning)}</p>` : ""}
      <p class="sub">${esc(data.subtitle || "")}</p>
      <div class="stats">${stats}</div>
    </div>
  </header>

  <main class="editorial">
    <section class="works-band">
      <div class="works-header">
        <h2 class="works-heading serif">${worksHeading}</h2>
        ${worksLead}
      </div>
      <ul class="works">${worksList}</ul>
      ${data.worksSecondary && data.worksSecondary.length ? `<p class="works-secondary-label">${esc(data.worksSecondaryLabel || "")}</p><ul class="works-secondary">${worksSecondaryList}</ul>` : ""}
    </section>
    <div class="spread">
      <div class="col-main">
        ${featured}
        <section>
          <div class="sec-head"><h2>${esc(data.servicesTitle || "")}</h2></div>
          <ul class="services">${servicesList}</ul>
        </section>
      </div>

      <aside class="col-rail">
        ${deliverables ? `<section><div class="sec-head"><h2>${esc(data.deliverablesTitle || "")}</h2></div><div class="deliverables">${deliverables}</div></section>` : ""}
        ${garage}
      </aside>
    </div>

    ${leverage}
  </main>

  <section class="closing">
    <div class="closing-kicker">${esc(data.processTitle || "")}</div>
    <p class="process serif">${esc(data.process || "")}</p>
    <footer class="footer">
      ${disclaimer}
      <div class="footer-row"><span>${left}</span>${contact ? `<span>${contact}</span>` : ""}</div>
    </footer>
  </section>

  <script>
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        document.body.classList.add("fonts-ready");
      });
    } else {
      document.body.classList.add("fonts-ready");
    }
  </script>
</body>
</html>`;
}

// Paul 2026-12-22: the A4 sheet is tiny on a phone, so the same data also makes a web page (/files/onepager-zh.html and -en.html) laid out the way common phone apps are:
// a top bar, a hero card, three fact tiles, a sticky row of section tabs, a swipeable row of project cards (the next one peeks in), grouped lists, and a bottom action bar with
// one solid button. Colour comes from the pictures; gold means "act". The PDF is not touched: only the words are shared.
const WORK_ART = { "/prototype/trade-radar/": "/images/cover-trade-radar-800.webp", "/ai-lab/orchestration/": "/ai-lab/orchestration/hero-800.webp", "/prototype/before-sailing/": "/prototype/before-sailing/harbor-800.webp" };
const APP_CSS = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html { background: #07090e; scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
  @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
  body { font: 16px/1.65 system-ui, "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif; color: #eef1f5; background: #07090e; max-width: 640px; margin: 0 auto; padding-bottom: calc(92px + env(safe-area-inset-bottom)); overflow-x: hidden; }
  a { color: inherit; text-decoration: none; }
  .bar { position: sticky; top: 0; z-index: 30; display: flex; align-items: center; justify-content: space-between; height: 56px; padding: 0 8px; background: rgba(7, 9, 14, .92); backdrop-filter: blur(10px); }
  .bar a { display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; padding: 0 10px; border-radius: 999px; font-size: 14px; color: #c9d1dc; }
  .bar b { font-size: 15px; letter-spacing: .3px; }
  .hero { margin: 4px 16px 0; border-radius: 22px; overflow: hidden; position: relative; background: #101a2a; }
  .hero img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 78% 60%; }
  .hero::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(8, 12, 20, .55) 0%, rgba(8, 12, 20, .86) 45%, #0d1422 100%); }
  .hero-in { position: relative; z-index: 1; padding: 24px 20px 20px; }
  .kicker { font-size: 12px; line-height: 1.5; color: #d9c48a; letter-spacing: .6px; }
  h1 { font-size: 28px; line-height: 1.32; margin-top: 12px; }
  .tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 14px; }
  .tags span { font-size: 13px; line-height: 1; padding: 8px 11px; border-radius: 999px; background: rgba(255, 255, 255, .1); }
  .sub { margin-top: 14px; font-size: 15px; color: #cbd3de; }
  .review-link { display: inline-flex; align-items: center; min-height: 44px; font-size: 14px; color: #f1dfaa; text-decoration: underline; text-underline-offset: 4px; }
  .lead { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 52px; margin-top: 16px; padding: 10px 16px; border-radius: 16px; background: rgba(217, 196, 138, .16); color: #f1dfaa; font-weight: 700; line-height: 1.45; font-size: 15px; }
  .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 12px 16px 0; }
  .stat { background: #111826; border-radius: 16px; padding: 12px 8px; text-align: center; }
  .stat b { display: block; font-size: 22px; line-height: 1.25; color: #f1dfaa; }
  .stat span { display: block; margin-top: 4px; font-size: 12px; line-height: 1.45; color: #aeb8c6; }
  .tabs { position: sticky; top: 56px; z-index: 20; display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; padding: 10px 16px; margin-top: 12px; background: #07090e; }
  .tabs a { flex: 0 0 auto; display: inline-flex; align-items: center; min-height: 40px; padding: 0 16px; border-radius: 999px; background: #151d2c; font-size: 14px; color: #dbe2ec; }
  .tabs a[aria-current="true"] { background: #eef1f5; color: #0b1019; font-weight: 700; }
  section { scroll-margin-top: 118px; padding-top: 20px; }
  h2 { font-size: 22px; line-height: 1.35; margin: 0 16px; }
  .hint { margin: 4px 16px 0; font-size: 14px; color: #9ba6b5; }
  .works { display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding: 0 16px; padding: 14px 16px 6px; scrollbar-width: none; }
  .works::-webkit-scrollbar, .tabs::-webkit-scrollbar { display: none; }
  .work { flex: 0 0 82%; scroll-snap-align: start; display: flex; flex-direction: column; border-radius: 20px; overflow: hidden; background: #111826; }
  .work img { display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover; background: #1a2436; }
  .work div { padding: 14px 16px 16px; }
  .work small { display: inline-block; font-size: 12px; padding: 3px 9px; border-radius: 999px; background: rgba(255, 255, 255, .09); color: #cbd3de; }
  .work h3 { font-size: 18px; line-height: 1.4; margin-top: 8px; }
  .work p { margin-top: 6px; font-size: 14px; color: #b8c2cf; }
  .work em { display: block; margin-top: 10px; font-style: normal; font-weight: 700; font-size: 14px; color: #e4cd92; }
  .group { margin: 12px 16px 0; border-radius: 20px; background: #111826; overflow: hidden; }
  .row { display: flex; gap: 14px; padding: 16px; }
  .row + .row { border-top: 1px solid rgba(255, 255, 255, .08); }
  .row i { flex: 0 0 34px; height: 34px; display: grid; place-items: center; border-radius: 10px; background: #1c2638; font-style: normal; font-size: 13px; color: #e4cd92; }
  .row h3 { font-size: 16px; line-height: 1.4; }
  .row p { margin-top: 4px; font-size: 14.5px; color: #b8c2cf; }
  .note { margin: 14px 16px 0; padding: 16px; border-radius: 20px; background: #151b29; border-left: 3px solid #d9c48a; }
  .note b { font-size: 14px; color: #e4cd92; }
  .note p { margin-top: 6px; font-size: 15px; color: #d4dbe5; }
  .talk { margin: 14px 16px 0; padding: 22px 20px; border-radius: 22px; background: linear-gradient(160deg, #17233a, #0e1524); }
  .talk p { font-size: 18px; line-height: 1.7; }
  .foot { margin: 18px 16px 0; font-size: 12.5px; color: #8e99a8; }
  .foot a { text-decoration: underline; }
  .dock { position: fixed; left: 0; right: 0; bottom: 0; z-index: 30; display: flex; gap: 10px; max-width: 640px; margin: 0 auto; padding: 10px 16px calc(10px + env(safe-area-inset-bottom)); background: rgba(9, 12, 18, .94); backdrop-filter: blur(12px); border-top: 1px solid rgba(255, 255, 255, .08); }
  .dock a { display: inline-flex; align-items: center; justify-content: center; min-height: 50px; border-radius: 999px; font-weight: 700; font-size: 15px; }
  .dock .primary { flex: 1.4; background: #e4cd92; color: #14110a; }
  .dock .ghost { flex: 1; background: #1a2334; color: #eef1f5; }
`;
// The tab of the section on screen is the lit one (the usual app behaviour).
const APP_JS = `
  const links = [...document.querySelectorAll(".tabs a")], mark = () => {
    let on = links[0];
    for (const a of links) { const s = document.querySelector(a.hash); if (s && s.getBoundingClientRect().top < innerHeight * .4) on = a; }
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) on = links[links.length - 1];
    links.forEach((a) => a.setAttribute("aria-current", a === on ? "true" : "false"));
  };
  addEventListener("scroll", mark, { passive: true }); mark();
`;

export function renderOnePagerWebHtml(data, locale = "zh") {
  const zh = locale === "zh", other = zh ? "en" : "zh";
  const t = zh ? { back: "‹ 作品集", swap: "EN", tabs: ["作品", "做法", "資料", "聊聊"], open: "打開看看 ›", talk: "聯絡我", pdf: "下載 PDF" }
    : { back: "‹ Portfolio", swap: "中文", tabs: ["Work", "Approach", "Files", "Talk"], open: "Open ›", talk: "Contact me", pdf: "Download PDF" };
  const pdf = `/files/Paul-Tradecraft-OnePager-${locale.toUpperCase()}.pdf`;
  const rows = (items) => items.map((it, i) => `<div class="row"><i>${String(i + 1).padStart(2, "0")}</i><div>${it.head ? `<h3>${esc(it.head)}</h3>` : ""}<p>${esc(it.body)}</p></div></div>`).join("");
  const works = (data.works || []).map((work, i) => {
    const { head, body } = splitDash(work), url = new URL(data.workLinks[i]);
    const documented = url.pathname === "/ai-lab/orchestration/";
    const label = documented ? (zh ? "真實執行紀錄" : "Documented run") : (zh ? "示範資料" : "Sample data");
    const art = WORK_ART[url.pathname];
    return `<a class="work" href="${esc(data.workLinks[i])}">${art ? `<img src="${art}" alt="" width="800" height="450" loading="${i ? "lazy" : "eager"}">` : ""}<div><small>${label}</small><h3>${esc(head)}</h3><p>${esc(body)}</p><em>${t.open}</em></div></a>`;
  }).join("");
  const tags = String(data.positioning || "").split("·").map((x) => x.trim()).filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join("");
  return `<!doctype html>
<html lang="${zh ? "zh-Hant" : "en"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#07090e">
<title>${esc(data.brand)} | ${esc(data.title)}</title>
<style>${APP_CSS}</style>
</head>
<body>
  <header class="bar"><a href="/?lang=${locale}">${t.back}</a><b>${esc(data.brand)}</b><a href="/files/onepager-${other}.html" hreflang="${other}">${t.swap}</a></header>
  <div class="hero"><img src="/images/hero-starport.webp" alt=""><div class="hero-in">
    <p class="kicker">${esc(data.kicker || "")}</p>
    <h1>${esc(data.title || "")}</h1>
    <div class="tags">${tags}</div>
    <p class="sub">${esc(data.subtitle || "")}</p>
    <a class="lead" href="${esc(data.leadHref)}"><span>${esc(data.leadDemo)}</span><span aria-hidden="true">›</span></a>
    <a class="review-link" href="${esc(data.workLinks[1])}">${esc(data.reviewLabel)}</a>
  </div></div>
  <div class="stats">${(data.stats || []).map((s) => `<div class="stat"><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join("")}</div>
  <nav class="tabs">${["works", "approach", "files", "talk"].map((id, i) => `<a href="#${id}">${t.tabs[i]}</a>`).join("")}</nav>
  <section id="works"><h2>${esc(data.worksTitle || "")}</h2>${data.worksLead ? `<p class="hint">${esc(data.worksLead)}</p>` : ""}<div class="works">${works}</div></section>
  <section id="approach"><h2>${esc(data.servicesTitle || "")}</h2><div class="group">${rows((data.services || []).map(splitDash))}</div>
    ${data.leverage ? `<div class="note"><b>${esc(data.leverageTitle || "")}</b><p>${esc(data.leverage)}</p></div>` : ""}</section>
  <section id="files"><h2>${esc(data.deliverablesTitle || "")}</h2><div class="group">${rows((data.deliverables || []).map((d) => ({ head: d.title, body: d.body })))}</div></section>
  <section id="talk"><h2>${esc(data.processTitle || "")}</h2><div class="talk"><p>${esc(data.process || "")}</p></div>
    <p class="foot">${esc(data.disclaimer || "")}<br>${esc(data.brand || "")} · <a href="https://${esc(data.url || "")}/?lang=${locale}">${esc(data.url || "")}</a></p></section>
  <nav class="dock"><a class="primary" href="/?lang=${locale}#contact">${t.talk}</a><a class="ghost" href="${pdf}" download>${t.pdf}</a></nav>
  <script>${APP_JS}</script>
</body>
</html>`;
}

export function chromeCandidates() {
  return [
    process.env.CHROME_PATH,
    "/usr/local/bin/google-chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ].filter(Boolean);
}

function main() {
  const arg = process.argv[2] || "zh";
  const LOCALE_DIR = path.join(ROOT, "content");

  let dataPath;
  let locale;
  if (arg === "zh" || arg === "en") {
    locale = arg;
    dataPath = path.join(LOCALE_DIR, `onepager-${locale}.json`);
  } else {
    dataPath = path.resolve(arg);
  }

  const data = JSON.parse(fs.readFileSync(dataPath, "utf-8"));
  locale = locale || data.locale || "zh";
  if (locale !== "zh" && locale !== "en") locale = "zh";

  // the phone-readable web page needs no Chrome, so it is written first
  fs.mkdirSync(path.join(ROOT, "public", "files"), { recursive: true });
  fs.writeFileSync(path.join(ROOT, "public", "files", `onepager-${locale}.html`), renderOnePagerWebHtml(data, locale), "utf-8");

  const html = renderOnePagerHtml(data, locale);
  const tmpHtml = path.join(ROOT, `.onepager-${locale}.html`);
  fs.writeFileSync(tmpHtml, html, "utf-8");

  const chrome = chromeCandidates().find((c) => fs.existsSync(c));
  if (!chrome) {
    console.error("[onepager] Chrome not found; skipping PDF generation");
    process.exit(0);
  }

  const outName = `Paul-Tradecraft-OnePager-${locale.toUpperCase()}.pdf`;
  const outPdf = path.join(ROOT, "public", "files", outName);
  fs.mkdirSync(path.dirname(outPdf), { recursive: true });

  const r = spawnSync(chrome, [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--no-sandbox",
    "--disable-setuid-sandbox",
    "--disable-dev-shm-usage",
    "--disable-background-networking",
    "--disable-sync",
    "--disable-extensions",
    "--disable-component-update",
    "--font-render-hinting=none",
    "--no-pdf-header-footer",
    "--virtual-time-budget=5000",
    `--print-to-pdf=${outPdf}`,
    pathToFileURL(tmpHtml).href,
  ], { stdio: "inherit", timeout: 180000 });

  fs.rmSync(tmpHtml, { force: true });

  if (r.status === 0 && fs.existsSync(outPdf)) {
    console.log(`[onepager] ${locale.toUpperCase()} PDF generated: ${outPdf} (${fs.statSync(outPdf).size} bytes)`);
  } else {
    console.error(`[onepager] ${locale.toUpperCase()} PDF generation failed`);
    process.exit(1);
  }
}

const invoked = process.argv[1] ? path.resolve(process.argv[1]) : "";
if (invoked && invoked === fileURLToPath(import.meta.url)) main();
