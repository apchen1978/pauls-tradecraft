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

  // Works stay plain strings in JSON (the parity gate reads them); workLinks[i] links the title before "—"
  const worksList = (data.works || [])
    .map((w, i) => {
      const href = (data.workLinks || [])[i];
      const { head, body } = splitDash(w);
      const num = String(i + 1).padStart(2, "0");
      const tierCls = i < 2 ? "work-card work-flagship" : "work-card work-studio";
      if (!head) {
        return `<li class="${tierCls}"><span class="work-num mono">${num}</span><p class="work-body">${esc(w)}</p></li>`;
      }
      const titleHtml = href
        ? `<a class="work-title" href="${esc(href)}"><span>${esc(head)}</span><svg class="arrow" aria-hidden="true" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 9l6-6M5 3h4v4"/></svg></a>`
        : `<span class="work-title"><span>${esc(head)}</span></span>`;
      return `<li class="${tierCls}"><div class="work-head"><span class="work-num mono">${num}</span>${titleHtml}</div><p class="work-body">${esc(body)}</p></li>`;
    })
    .join("");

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
  const site = data.url ? link(siteHref, data.url, "footer-site") : "";
  const email = data.email ? link(`mailto:${data.email}`, data.email) : "";
  const line = data.lineUrl ? link(data.lineUrl, data.lineLabel || "LINE") : "";
  const contact = [email, line].filter(Boolean).join('<span class="dot"> · </span>');
  const left = [esc(data.brand || ""), site].filter(Boolean).join('<span class="dot"> · </span>');

  const heroImg = HERO_BACKDROP_URI
    ? `<img class="hero-photo" src="${HERO_BACKDROP_URI}" alt="" />`
    : "";

  return `<!doctype html>
<html lang="${htmlLang}">
<head>
<meta charset="utf-8">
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
    object-position: 84% 50%;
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
    letter-spacing: 1.7pt;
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
    font-size: ${isCJK ? "7.95pt" : "7.65pt"};
    line-height: ${isCJK ? "1.5" : "1.4"};
    color: #404850;
  }

  /* Left Column Bottom: How I Work editorial manifesto (clean architectural gold rule) */
  .leverage {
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
    font-size: ${isCJK ? "7.95pt" : "7.6pt"};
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
    padding: 2mm 0;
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
    font-size: ${isCJK ? "7.5pt" : "7.25pt"};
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
  .works {
    list-style: none;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2.4mm 4.2mm;
  }
  .work-card {
    background: #ffffff;
    border: 0.25mm solid #dde2e7;
    border-top: 0.5mm solid #a08648;
    padding: 2mm 2.7mm 2.1mm;
  }
  .work-studio {
    border-top-color: #2b333b;
  }
  .work-head {
    display: flex;
    align-items: baseline;
    gap: 2mm;
  }
  .work-num {
    font-size: 6.7pt;
    font-weight: 700;
    letter-spacing: 0.8pt;
    color: #856d36;
    flex-shrink: 0;
  }
  .work-studio .work-num {
    color: #525b64;
  }
  .work-title {
    flex: 1 1 auto;
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 2mm;
    font-size: ${isCJK ? "8.8pt" : "8.45pt"};
    font-weight: 700;
    color: #12161a;
  }
  .work-title .arrow {
    width: 7.4pt;
    height: 7.4pt;
    color: #856d36;
    flex-shrink: 0;
  }
  .work-body {
    margin-top: 0.85mm;
    font-size: ${isCJK ? "7.25pt" : "7.15pt"};
    line-height: ${isCJK ? "1.42" : "1.33"};
    color: #444d56;
  }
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
  .footer-site {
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
  .latin .svc-row { padding: 1.7mm 0; }
  .latin .svc-body { font-size: 7.45pt; line-height: 1.37; }
  .latin .deliverable { padding: 1.5mm 0; }
  .latin .deliverable p { font-size: 7.15pt; line-height: 1.34; }
  .latin .garage { padding-top: 2.4mm; }
  .latin .works-band { padding: 4.4mm 14mm 4.6mm; }
  .latin .works-header { flex-direction: column; gap: 0.6mm; margin-bottom: 2.1mm; }
  .latin .works-lead { text-align: left; padding-left: 7.6mm; }
  .latin .works { gap: 1.9mm 4mm; }
  .latin .work-card { padding: 1.8mm 2.6mm 1.9mm; }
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
      ${data.leadDemo ? link(data.leadHref, data.leadDemo, "lead-demo") : ""}
      ${data.positioning ? `<p class="positioning">${esc(data.positioning)}</p>` : ""}
      <p class="sub">${esc(data.subtitle || "")}</p>
      <div class="stats">${stats}</div>
    </div>
  </header>

  <main class="editorial">
    <div class="spread">
      <div class="col-main">
        ${featured}
        <section>
          <div class="sec-head"><h2>${esc(data.servicesTitle || "")}</h2></div>
          <ul class="services">${servicesList}</ul>
        </section>
        ${leverage}
      </div>

      <aside class="col-rail">
        ${deliverables ? `<section><div class="sec-head"><h2>${esc(data.deliverablesTitle || "")}</h2></div><div class="deliverables">${deliverables}</div></section>` : ""}
        ${garage}
      </aside>
    </div>

    <section class="works-band">
      <div class="works-header">
        <h2 class="works-heading serif">${worksHeading}</h2>
        ${worksLead}
      </div>
      <ul class="works">${worksList}</ul>
      ${data.worksSecondary && data.worksSecondary.length ? `<p class="works-secondary-label">${esc(data.worksSecondaryLabel || "")}</p><ul class="works-secondary">${worksSecondaryList}</ul>` : ""}
    </section>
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
