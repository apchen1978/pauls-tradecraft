// Deterministic closing gate for public positioning documents.
// It deliberately checks pinned canonical facts, not semantic quality or editorial judgment.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (name) => JSON.parse(fs.readFileSync(path.join(ROOT, "content", name), "utf8"));
const zh = readJson("onepager-zh.json");
const en = readJson("onepager-en.json");
const worksSource = fs.readFileSync(path.join(ROOT, "src", "data", "works.js"), "utf8");
const i18nSource = fs.readFileSync(path.join(ROOT, "src", "i18n.jsx"), "utf8");
const briefSource = fs.readFileSync(path.join(ROOT, "scripts", "build_capability_brief.py"), "utf8");
const brief = process.argv[2] || path.join(ROOT, "public", "files", "PaulTradecraft-Capability-Brief.pdf");

const localeStarts = [...i18nSource.matchAll(/^  (zh|en): \{/gm)];
if (localeStarts.length !== 2 || localeStarts[0][1] !== "zh" || localeStarts[1][1] !== "en") {
  throw new Error("Cannot locate both zh and en site translation blocks");
}
const siteKickers = {};
for (const [index, locale] of [[0, "ZH"], [1, "EN"]]) {
  const section = i18nSource.slice(localeStarts[index].index, localeStarts[index + 1]?.index);
  const heroStart = section.search(/^    hero: \{\s*$/m);
  if (heroStart < 0) throw new Error(`Cannot locate ${locale} site Hero block`);
  const hero = section.slice(heroStart).split(/^    \},\s*$/m, 1)[0];
  const kickers = [...hero.matchAll(/^      kicker: "([^"\r\n]+)",?\s*$/gm)];
  if (kickers.length !== 1) throw new Error(`Cannot locate exactly one ${locale} site Hero kicker`);
  siteKickers[locale] = kickers[0][1];
}

// One-pager facts approved 2026-10-08; refreshed 2026-10-19 at Paul's direction (AI-first positioning, five main works).
// 2026-12-01: Paul asked to keep the plain approved lines and add only some new elements, so the kicker may carry a short descriptor
// after the approved prefix, and the works intro is no longer pinned word for word. The 23/23 pilot figure stays out:
// it was removed from the site on 2026-10-05 because it had no run record.
const expected = {
  positioningEn: "Buyer verification · Market development · Payment risk",
  positioningZh: "查核買家 · 開拓市場 · 評估收款風險",
  kicker: {
    ZH: `${siteKickers.ZH} · 曾任國際業務暨行銷總監`,
    EN: `${siteKickers.EN} · Former International Sales & Marketing Director`,
  },
  disclaimer: {
    ZH: "示範案例使用範例資料，成效未驗證。",
    EN: "Demos use sample data. Commercial outcomes are unverified.",
  },
  capabilities: {
    ZH: ["國際業務判斷", "把經驗做成工具", "AI 查證與人工覆核"],
    EN: ["International sales judgment", "Tools for the sales team", "Human review of AI research"],
  },
  // Match the three homepage flagships in their published order.
  proofWorks: {
    ZH: ["三大旗艦作品", "TradeRadar｜海外商機雷達", "多 Agent 協作實錄", "離港之前"],
    EN: ["Three flagship projects", "TradeRadar", "Multi-agent buyer research", "Before Sailing"],
  },
};

const failures = [];
const check = (condition, message) => { if (!condition) failures.push(message); };
const orderedContains = (items, phrases) => {
  let cursor = -1;
  for (const phrase of phrases) {
    const next = items.findIndex((item, index) => index > cursor && item.includes(phrase));
    if (next === -1) return false;
    cursor = next;
  }
  return true;
};
const orderedInText = (text, phrases) => {
  let cursor = 0;
  for (const phrase of phrases) {
    const next = text.indexOf(phrase, cursor);
    if (next === -1) return false;
    cursor = next + phrase.length;
  }
  return true;
};

// Canonical website priority: Commercial Decision Desk is the first commercial work.
check(/id:\s*"commercial-decision-desk"[\s\S]{0,250}?featuredRank:\s*1/.test(worksSource),
  "canonical Commercial Decision Desk is not the first featured commercial work");

for (const [locale, data] of [["ZH", zh], ["EN", en]]) {
  const proofSurface = [data.worksTitle, data.worksLead, ...(data.works || [])].filter(Boolean);
  const narrative = [
    data.title, data.positioning, data.leadDemo, data.reviewLabel, data.subtitle, data.worksLead, data.leverage, data.process, data.disclaimer,
    ...(data.services || []), ...(data.works || []),
    ...(data.deliverables || []).flatMap((item) => [item.title, item.body]),
  ].join("\n");
  check(data.stats?.length === 3, `${locale} should show three stat cells`);
  check(!JSON.stringify(data.stats || []).includes("23/23"), `${locale} still includes the removed 23/23 figure`);
  check(data.stats?.[0]?.value === (locale === "ZH" ? "15年" : "15 yrs"), `${locale} must put sales experience first`);
  const toeic = locale === "ZH" ? "TOEIC（2019）" : "TOEIC (2019)";
  check(data.stats?.[1]?.value === "955" && data.stats[1].label.startsWith(toeic), `${locale} second stat must show TOEIC 955 with the 2019 test year`);
  check(data.stats?.[2]?.value === "NCCU", `${locale} missing NCCU in third position`);
  check(!/前職|Former role/i.test(JSON.stringify(data)), `${locale} still says former role`);
  check(data.kicker?.startsWith(siteKickers[locale]) && data.kicker.startsWith(expected.kicker[locale]),
    `${locale} kicker drifted from the site Hero line: site="${siteKickers[locale]}", One-pager="${data.kicker}" (must start with "${expected.kicker[locale]}")`);
  check(data.disclaimer === expected.disclaimer[locale], `${locale} disclaimer is not the single approved line`);
  const links = ["prototype/trade-radar", "ai-lab/orchestration", "prototype/before-sailing"]
    .map(path => `https://paulstradecraft.com/${path}/?lang=${locale.toLowerCase()}`);
  links[0] += "&product=sg";
  links[1] += "#orch-summary-title";
  check(data.leadDemo === (locale === "ZH" ? "試用 TradeRadar" : "Try TradeRadar") &&
    data.leadHref === links[0], `${locale} must lead with the backpack demo`);
  check(data.reviewLabel === (locale === "ZH" ? "為何 8 家留 6 家？" : "Why keep 6 of 8?"), `${locale} missing review shortcut`);
  check(links.every((url, i) => data.workLinks?.[i] === url &&
    data.works?.[i]?.startsWith(expected.proofWorks[locale][i + 1] + " — ")),
    `${locale} project titles and language-specific links must match the homepage`);
  check(Boolean(data.worksLead), `${locale} missing works intro`);
  check(!/各自獨立|stay separate/i.test(data.worksLead || ""), `${locale} works intro still says the works stay separate`);
  check(!data.email && !/@gmail|@/.test(JSON.stringify(data)), `${locale} still prints an email address`);
  check(!data.lineLabel && !data.lineUrl && !/line\.me|\bLINE\b/.test(JSON.stringify(data)), `${locale} still carries the removed LINE contact`);
  check(orderedContains(data.services || [], expected.capabilities[locale]), `${locale} human capability hierarchy is stale`);
  check(orderedInText(proofSurface.join("\n"), expected.proofWorks[locale]), `${locale} selected proof ordering is stale`);
  check(data.works?.length === 3 && data.workLinks?.length === 3, `${locale} needs exactly three linked flagships`);
  check(Boolean(data.leverage), `${locale} missing how-I-work explanation`);
  check(!data.worksSecondary?.length, `${locale} one-pager should not regress into a secondary work inventory`);
  check(!/中間層|A2A|\bCDD\b|ROI|轉換率|成交率|老闆|老板|\bboss\b|\bowner\b/i.test(narrative), `${locale} public copy breaks a standing rule`);
  check(!/虛構|fictional|fictitious/i.test(narrative), `${locale} public copy uses the word for "fictional"; say example, demo or synthetic data`);
  check(!/做成人/.test(narrative), `${locale} contains a phrase that reads as "adult" (做成人); reword it`);
}

// The AI Lab (public/ai-lab/ and the homepage aiLab block) keeps its own block, separate from the Showcase header.
// AI wording itself is no longer restricted (Paul 2026-10-17).
const showcaseHeaders = [...i18nSource.matchAll(/showcase:\s*\{([\s\S]*?)\n\s*items:\s*\[/g)].map((match) => match[1]);
check(showcaseHeaders.length === 2, "expected exactly two Showcase header blocks in i18n");
check((i18nSource.match(/\n\s*aiLab:\s*\{/g) || []).length === 2, "expected exactly two aiLab blocks in i18n (zh and en)");
for (const header of showcaseHeaders) check(!header.includes("AI 人工智慧實驗室") && !header.includes("AI LAB"), "AI Lab wording leaked into the Showcase header");

check(en.positioning === expected.positioningEn, "EN missing current capability positioning");
check(zh.positioning === expected.positioningZh, "ZH missing current capability positioning");
check(en.works?.length === zh.works?.length, "ZH/EN selected proof hierarchy diverged");

check(fs.existsSync(brief), "Capability Brief PDF is missing");
if (fs.existsSync(brief)) {
  const pdf = fs.readFileSync(brief).toString("latin1");
  const pages = (pdf.match(/\/Type\s*\/Page[^s]/g) || []).length;
  check(pages === 7, `Capability Brief page count changed (expected 7, got ${pages})`);
}
for (const phrase of ["International sales judgment", "Commercial Decision Desk", "ROOMVERSE 3D", "AI Lab"]) {
  check(briefSource.includes(phrase), `Capability Brief source missing '${phrase}'`);
}
const judgmentPageStart = briefSource.indexOf("# ================= Page 2 — International Sales Judgment");
const evidencePageStart = briefSource.indexOf("# ================= Page 5 — Selected Proof");
check(judgmentPageStart >= 0 && evidencePageStart > judgmentPageStart &&
  briefSource.slice(judgmentPageStart, evidencePageStart).includes("國際業務判斷"),
  "Capability Brief must place International Sales Judgment before the Selected Proof page");

if (failures.length) {
  console.error("DOCUMENT CLOSING GATE: FAIL");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
console.log("DOCUMENT CLOSING GATE: PASS");
