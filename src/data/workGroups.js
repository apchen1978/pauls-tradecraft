import { works } from "./works.js";

// One card per question (Paul 2026-12-23). TradeRadar answers "who first"; the older works on the same question
// keep their records and addresses, and are listed under the card they joined (mergedWorks).
const radarWork = {
  id: "trade-radar",
  link: "/prototype/trade-radar/",
  linkType: "internal",
  zh: { title: "TradeRadar" },
  en: { title: "TradeRadar" },
  casePage: works.find(work => work.id === "overseas-lead-discovery").casePage,
};
export const deliveryWork = {
  id: "commercial-pack",
  link: "/commercial-pack/",
  linkType: "internal",
  zh: { title: "Commercial Pack 商務交付包" },
  en: { title: "Commercial Pack" },
};
export const featuredWorks = [radarWork, ...["commercial-decision-desk", "trade-profit-navigator", "supplier-scorecard"]
  .map(id => works.find(work => work.id === id))];
export const mergedWorks = [
  { into: { zh: "TradeRadar：先找誰", en: "TradeRadar: who first" }, href: "/prototype/trade-radar/", ids: ["overseas-lead-discovery", "global-business-development", "ai-native-market-entry"], links: [] },
  { into: { zh: "商務決策工作台：能不能答應", en: "Commercial Decision Desk: can you say yes" }, href: "#commercial-decision-desk", ids: [], links: ["trade-deal-desk"] },
  { into: { zh: "貿易利潤導航：賺不賺，現金夠不夠", en: "Trade Profit Navigator: profit and cash" }, href: "#trade-profit-navigator", ids: ["quote-lens"], links: ["payment-concentration"] },
  { into: { zh: "窗簾 Pilot：從追蹤到一頁簡報", en: "Curtain Pilot: from tracker to one-page brief" }, href: "#simulations", ids: ["tracker", "casebrief"], links: [] },
  { into: { zh: "一筆支出，兩個時鐘", en: "One spend, two clocks" }, href: "#expense", ids: [], links: ["business-spending-insight"] },
];
