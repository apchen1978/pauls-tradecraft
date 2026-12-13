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
  // Prefer JPEG so Chrome print-to-pdf embeds native /DCTDecode (~250 KB total PDF instead of ~2 MB lossless Flate)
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

  // services split cleanly into editorial 3-column architectural grid (echoing Photo-Story Pitch Slide 04)
  const servicesList = (data.services || [])
    .map((s, i) => {
      const { head, body } = splitDash(s);
      const num = roman[i] || String(i + 1).padStart(2, "0");
      if (!head) return `<li class="svc-item"><span class="idx mono">${num}</span><p class="svc-body">${esc(body)}</p></li>`;
      return `<li class="svc-item"><span class="idx mono">${num}</span><strong class="svc-head">${esc(head)}</strong><p class="svc-body">${esc(body)}</p></li>`;
    })
    .join("");

  // works stay plain strings in JSON (the parity gate reads them); workLinks[i] links the title before "—"
  const worksList = (data.works || [])
    .map((w, i) => {
      const href = (data.workLinks || [])[i];
      const { head, body } = splitDash(w);
      const num = String(i + 1).padStart(2, "0");
      if (!head) return `<li><span class="work-num mono">${num}</span><p class="work-body">${esc(w)}</p></li>`;
      const titleHtml = href
        ? `<a class="work-title" href="${esc(href)}">${esc(head)}<span class="arrow" aria-hidden="true">↗</span></a>`
        : `<span class="work-title">${esc(head)}</span>`;
      return `<li><div class="work-head"><span class="work-num mono">${num}</span>${titleHtml}</div><p class="work-body">${esc(body)}</p></li>`;
    })
    .join("");

  const worksSecondaryList = (data.worksSecondary || [])
    .map((w) => `<li>${esc(w)}</li>`)
    .join("");

  const deliverables = (data.deliverables || [])
    .map((item, index) => `<article class="deliverable"><span class="deliv-num mono">${String(index + 1).padStart(2, "0")}</span><h3>${esc(item.title)}</h3><p>${esc(item.body)}</p></article>`)
    .join("");

  const stats = (data.stats || [])
    .map((s) => `<div class="stat"><b class="serif">${esc(s.value)}</b><span>${esc(s.label)}</span></div>`)
    .join("");

  const leverage = data.leverage
    ? `<section class="leverage"><p class="eyebrow">${esc(data.leverageTitle || "")}</p><p class="duo-body">${esc(data.leverage)}</p></section>`
    : "";

  const garage = data.garageBody
    ? `<section class="garage"><p class="eyebrow eyebrow-pine">${data.garageHref ? link(data.garageHref, data.garageLabel || "") : esc(data.garageLabel || "")}</p><h3 class="serif">${esc(data.garageTitle || "")}</h3><p class="duo-body">${esc(data.garageBody)}</p></section>`
    : "";

  const featured = data.featuredTitle
    ? `<section class="featured"><p class="eyebrow">${esc(data.featuredLabel || "")}</p><h3 class="serif">${data.featuredHref ? link(data.featuredHref, data.featuredTitle) : esc(data.featuredTitle)}</h3><p class="featured-body">${esc(data.featuredBody || "")}</p></section>`
    : "";

  const worksHeading = data.worksHref
    ? link(data.worksHref, data.worksTitle || "", "section-link")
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
  /* Editorial Photo-Story aesthetic aligned with /editorial-pitch/:
     Obsidian charcoal cinematic hero & closing bookend (#0b0d0c / #121514),
     warm architectural chalk ivory body (#faf7f0 -> #ece5d7),
     graphite ink (#171a18), muted champagne/bronze gold (#d6b265 on dark, #8c6b2d on chalk). */
  @page { size: A4; margin: 0; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    width: 210mm;
    height: 297mm;
    overflow: hidden;
    font-family: ${sansStack};
    background: #f6f2e9;
    color: #171a18;
    display: flex;
    flex-direction: column;
    -webkit-font-smoothing: antialiased;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .serif { font-family: ${serifStack}; }
  .mono { font-family: ${monoStack}; }
  a { color: inherit; text-decoration: none; }

  /* ===== MOVEMENT 1: DARK OBSIDIAN CINEMATIC HERO ===== */
  .hero {
    position: relative;
    overflow: hidden;
    background: radial-gradient(circle at 82% 28%, #1a1e1c 0%, #0b0d0c 72%);
    color: #f5f1e8;
    padding: 11mm 14.5mm 7mm;
    flex-shrink: 0;
  }
  .hero-photo {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 82% 52%;
    opacity: 0.92;
  }
  .hero-scrim {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(96deg, rgba(10, 12, 11, 0.96) 0%, rgba(11, 13, 12, 0.89) 46%, rgba(12, 15, 14, 0.36) 74%, rgba(10, 12, 11, 0.14) 100%),
      linear-gradient(180deg, rgba(10, 12, 11, 0.12) 0%, rgba(10, 12, 11, 0.04) 54%, rgba(10, 12, 11, 0.86) 100%);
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
    color: #d6b265;
    text-transform: uppercase;
  }
  .kicker::before {
    content: "";
    display: inline-block;
    width: 6.5mm;
    height: 0.35mm;
    background: #b9934c;
  }
  .hero h1 {
    margin-top: 3.4mm;
    max-width: 134mm;
    font-size: ${isCJK ? "21pt" : "18pt"};
    line-height: ${isCJK ? "1.24" : "1.18"};
    font-weight: 600;
    letter-spacing: ${isCJK ? "0.2pt" : "-0.25pt"};
    color: #f7f3eb;
  }
  .hero-rule {
    width: 13mm;
    height: 0.45mm;
    background: #b9934c;
    margin: 3.2mm 0 2.6mm;
  }
  .positioning {
    font-size: 8.8pt;
    font-weight: 600;
    color: #d6b265;
    letter-spacing: ${isCJK ? "1.2pt" : "0.9pt"};
  }
  .sub {
    margin-top: 2mm;
    max-width: ${isCJK ? "132mm" : "136mm"};
    font-size: ${isCJK ? "8.6pt" : "8.3pt"};
    line-height: ${isCJK ? "1.56" : "1.46"};
    color: rgba(244, 240, 232, 0.86);
  }
  .stats {
    position: relative;
    z-index: 2;
    margin-top: 4.8mm;
    padding-top: 3.4mm;
    border-top: 0.3mm solid rgba(214, 178, 101, 0.36);
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 5mm;
  }
  .stat {
    position: relative;
    padding-left: 3.6mm;
    border-left: 0.3mm solid rgba(244, 240, 232, 0.24);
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
    color: #e6c67c;
    letter-spacing: 0.2pt;
  }
  .stat span {
    display: block;
    margin-top: 1.1mm;
    font-size: 7.3pt;
    line-height: 1.32;
    color: rgba(244, 240, 232, 0.82);
  }

  /* ===== MOVEMENT 2: WARM EDITORIAL CHALK BODY ===== */
  .editorial {
    flex: 1 1 auto;
    background: radial-gradient(circle at 12% 10%, #faf7f0 0%, #f3eee3 62%, #ece5d7 100%);
    padding: 7.2mm 14.5mm 6.8mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 4.4mm;
  }

  .sec-head {
    display: flex;
    align-items: center;
    gap: 2.6mm;
    margin-bottom: 2.3mm;
  }
  .sec-head::before {
    content: "";
    display: inline-block;
    width: 4.5mm;
    height: 0.35mm;
    background: #b9934c;
    flex-shrink: 0;
  }
  .sec-head h2 {
    font-size: 7.5pt;
    font-weight: 700;
    letter-spacing: 1.35pt;
    text-transform: uppercase;
    color: #8c6b2d;
  }
  .sec-head .section-link {
    border-bottom: 0.3mm solid rgba(140, 107, 45, 0.48);
    padding-bottom: 0.25mm;
  }

  /* Services: 3-column architectural hairline layout (Slide 04 rhythm) */
  .services {
    list-style: none;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 5.2mm;
  }
  .svc-item {
    border-top: 0.35mm solid rgba(23, 26, 24, 0.2);
    padding-top: 2.1mm;
  }
  .svc-item:first-child {
    border-top: 0.5mm solid #b9934c;
  }
  .idx {
    display: block;
    font-size: 6.8pt;
    font-weight: 700;
    letter-spacing: 1.1pt;
    color: #8c6b2d;
  }
  .svc-head {
    display: block;
    margin-top: 1mm;
    font-size: ${isCJK ? "9.2pt" : "8.8pt"};
    font-weight: 700;
    line-height: 1.28;
    color: #171a18;
  }
  .svc-body {
    margin-top: 1.1mm;
    font-size: ${isCJK ? "7.85pt" : "7.55pt"};
    line-height: ${isCJK ? "1.5" : "1.4"};
    color: rgba(23, 26, 24, 0.78);
  }

  /* Deliverables: quiet warm stone editorial band */
  .deliverables-wrap {
    background: rgba(226, 217, 200, 0.48);
    border-top: 0.3mm solid rgba(23, 26, 24, 0.1);
    border-bottom: 0.3mm solid rgba(23, 26, 24, 0.1);
    padding: 3.3mm 4.2mm 3.5mm;
  }
  .deliverables-wrap .sec-head {
    margin-bottom: 2.1mm;
  }
  .deliverables {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4.8mm;
  }
  .deliverable {
    padding-left: 2.6mm;
    border-left: 0.45mm solid rgba(185, 147, 76, 0.58);
  }
  .deliv-num {
    display: block;
    font-size: 6.8pt;
    font-weight: 700;
    letter-spacing: 1pt;
    color: #8c6b2d;
  }
  .deliverable h3 {
    margin-top: 0.7mm;
    font-size: ${isCJK ? "8.7pt" : "8.4pt"};
    font-weight: 700;
    line-height: 1.28;
    color: #171a18;
  }
  .deliverable p {
    margin-top: 0.8mm;
    font-size: ${isCJK ? "7.5pt" : "7.3pt"};
    line-height: ${isCJK ? "1.46" : "1.37"};
    color: rgba(23, 26, 24, 0.76);
  }

  /* Duo: How I Work + Digital Garage editorial asymmetric split */
  .duo {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6mm;
    align-items: start;
  }
  .leverage, .garage {
    padding: 0.5mm 0 0.5mm 3.4mm;
  }
  .leverage {
    border-left: 0.6mm solid #b9934c;
  }
  .garage {
    border-left: 0.6mm solid #1e4d40;
  }
  .eyebrow {
    font-size: ${isCJK ? "7pt" : "6.7pt"};
    font-weight: 700;
    letter-spacing: ${isCJK ? "1.15pt" : "0.85pt"};
    text-transform: uppercase;
    color: #8c6b2d;
  }
  .eyebrow-pine {
    color: #1e4d40;
  }
  .eyebrow-pine a {
    border-bottom: 0.3mm solid rgba(30, 77, 64, 0.42);
  }
  .garage h3 {
    margin-top: 1mm;
    font-size: ${isCJK ? "9.6pt" : "9.3pt"};
    font-weight: 600;
    line-height: 1.28;
    color: #171a18;
  }
  .duo-body {
    margin-top: 1.1mm;
    font-size: ${isCJK ? "7.85pt" : "7.5pt"};
    line-height: ${isCJK ? "1.5" : "1.4"};
    color: rgba(23, 26, 24, 0.78);
  }

  /* Optional featured highlight */
  .featured {
    padding: 2.8mm 3.6mm;
    border-left: 0.65mm solid #b9934c;
    background: rgba(185, 147, 76, 0.1);
  }
  .featured h3 {
    margin-top: 0.9mm;
    font-size: 10.2pt;
    font-weight: 600;
    color: #171a18;
  }
  .featured-body {
    margin-top: 0.9mm;
    font-size: 8pt;
    line-height: 1.45;
    color: rgba(23, 26, 24, 0.78);
  }

  /* Works: 2x3 gallery editorial grid */
  .works-section {
    display: flex;
    flex-direction: column;
  }
  .works-header {
    display: flex;
    flex-direction: column;
    gap: 0.9mm;
    margin-bottom: 2.4mm;
  }
  .works-header .sec-head {
    margin-bottom: 0;
  }
  .works-lead {
    font-size: ${isCJK ? "7.65pt" : "7.4pt"};
    line-height: 1.38;
    color: rgba(23, 26, 24, 0.66);
    padding-left: 7.1mm;
  }
  .works {
    list-style: none;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2.7mm 6.5mm;
  }
  .works li {
    border-top: 0.3mm solid rgba(23, 26, 24, 0.16);
    padding-top: 1.8mm;
  }
  .work-head {
    display: flex;
    align-items: baseline;
    gap: 2mm;
  }
  .work-num {
    font-size: 6.8pt;
    font-weight: 700;
    letter-spacing: 0.8pt;
    color: #8c6b2d;
    flex-shrink: 0;
  }
  .work-title {
    font-size: ${isCJK ? "9pt" : "8.6pt"};
    font-weight: 700;
    color: #171a18;
    border-bottom: 0.3mm solid rgba(185, 147, 76, 0.55);
    padding-bottom: 0.15mm;
  }
  .work-title .arrow {
    font-size: 7.4pt;
    color: #8c6b2d;
    margin-left: 1mm;
  }
  .work-body {
    margin-top: 0.9mm;
    font-size: ${isCJK ? "7.65pt" : "7.35pt"};
    line-height: ${isCJK ? "1.46" : "1.37"};
    color: rgba(23, 26, 24, 0.77);
  }
  .works-secondary-label {
    font-size: 7pt;
    color: rgba(23, 26, 24, 0.56);
    letter-spacing: 1pt;
    text-transform: uppercase;
    margin-top: 2.4mm;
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
    color: rgba(23, 26, 24, 0.62);
    line-height: 1.4;
  }

  /* ===== MOVEMENT 3: DARK OBSIDIAN CLOSING BOOKEND & FOOTER ===== */
  .closing {
    flex-shrink: 0;
    background: linear-gradient(155deg, #131615 0%, #0b0d0c 100%);
    color: #f4f0e8;
    padding: 5.4mm 14.5mm 5.8mm;
    border-top: 0.5mm solid #b9934c;
  }
  .closing-kicker {
    display: inline-flex;
    align-items: center;
    gap: 2.4mm;
    font-size: 7pt;
    font-weight: 700;
    letter-spacing: 1.5pt;
    text-transform: uppercase;
    color: #d6b265;
  }
  .closing-kicker::before {
    content: "";
    display: inline-block;
    width: 4.5mm;
    height: 0.35mm;
    background: #b9934c;
  }
  .process {
    margin-top: 1.8mm;
    font-size: ${isCJK ? "9.9pt" : "9.4pt"};
    line-height: ${isCJK ? "1.46" : "1.38"};
    font-weight: 500;
    color: #f6f2ea;
  }
  .footer {
    margin-top: 3.2mm;
    padding-top: 2.3mm;
    border-top: 0.28mm solid rgba(244, 240, 232, 0.16);
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 6mm;
    font-size: 7.4pt;
    color: rgba(244, 240, 232, 0.68);
  }
  .footer-row {
    display: flex;
    align-items: baseline;
    gap: 4mm;
    letter-spacing: 0.6pt;
    color: #d6b265;
    font-weight: 600;
    flex-shrink: 0;
  }
  .footer-site {
    border-bottom: 0.3mm solid rgba(214, 178, 101, 0.55);
    padding-bottom: 0.2mm;
  }
  .disclaimer {
    font-size: 7.2pt;
    line-height: 1.35;
    color: rgba(244, 240, 232, 0.54);
  }

  /* Fine-tuned rhythm per script so both ZH and EN breathe gracefully on 1 A4 page (with safety buffer for Linux Noto CJK metrics) */
  .cjk .hero { padding: 9.4mm 14.5mm 6mm; }
  .cjk .hero h1 { font-size: 20.4pt; max-width: 126mm; margin-top: 3mm; }
  .cjk .hero-rule { margin: 2.6mm 0 2.2mm; }
  .cjk .sub { font-size: 8.4pt; line-height: 1.5; max-width: 138mm; }
  .cjk .stats { margin-top: 3.8mm; padding-top: 2.8mm; }
  .cjk .editorial { padding: 5.8mm 14.5mm 5.4mm; gap: 3.4mm; }
  .cjk .deliverables-wrap { padding: 2.9mm 4mm 3.1mm; }
  .cjk .works { gap: 2.2mm 6.2mm; }
  .cjk .closing { padding: 4.6mm 14.5mm 5mm; }
  .cjk .process { font-size: 9.6pt; line-height: 1.42; }
  .latin .hero { padding: 9.4mm 14mm 6mm; }
  .latin .hero h1 { font-size: 17.6pt; max-width: 136mm; margin-top: 2.8mm; }
  .latin .hero-rule { margin: 2.6mm 0 2.2mm; }
  .latin .sub { font-size: 8.15pt; line-height: 1.43; max-width: 138mm; }
  .latin .stats { margin-top: 3.8mm; padding-top: 2.8mm; }
  .latin .editorial { padding: 6mm 14mm 5.8mm; gap: 3.6mm; }
  .latin .services { gap: 4.8mm; }
  .latin .deliverables-wrap { padding: 2.8mm 3.9mm 3mm; }
  .latin .works { gap: 2.2mm 5.8mm; }
  .latin .closing { padding: 4.6mm 14mm 5mm; }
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
      ${data.positioning ? `<p class="positioning">${esc(data.positioning)}</p>` : ""}
      <p class="sub">${esc(data.subtitle || "")}</p>
      <div class="stats">${stats}</div>
    </div>
  </header>

  <main class="editorial">
    ${featured}

    <section>
      <div class="sec-head"><h2>${esc(data.servicesTitle || "")}</h2></div>
      <ul class="services">${servicesList}</ul>
    </section>

    ${deliverables ? `<section class="deliverables-wrap"><div class="sec-head"><h2>${esc(data.deliverablesTitle || "")}</h2></div><div class="deliverables">${deliverables}</div></section>` : ""}

    ${garage ? `<div class="duo">${leverage}${garage}</div>` : leverage}

    <section class="works-section">
      <div class="works-header">
        <div class="sec-head"><h2>${worksHeading}</h2></div>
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
