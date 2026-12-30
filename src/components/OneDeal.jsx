import { featuredWorks } from "../data/workGroups.js";
import { ArrowDown, ArrowRight, CaretDown } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { withDemoLang } from "../demoLinks.js";
import WorkAction from "./WorkAction.jsx";
import "./OneDeal.css";
import { scrollToElement } from "../calmScroll.js";

// Each business decision has one cover and one primary action at the top of the collection.
const COVERS = { "trade-radar": "/images/cover-trade-radar-800.webp", "commercial-decision-desk": "/images/cover-biz-decision-800.webp", "trade-profit-navigator": "/images/cover-biz-navigator-800.webp", "supplier-scorecard": "/images/cover-biz-supplier-800.webp" };

// Only the order and margin examples share the same case.
export const oneDealCopy = {
  zh: {
    eyebrow: "精選作品",
    title: "一個團隊，四個業務判斷",
    intro: "接單和利潤用同一筆示範訂單。買家與供應商另有案例。",
    note: "接單與利潤共用同一筆 14.4 萬美元示範訂單，買家與工廠各用獨立範例。示範中的「米」指一米成品寬度，為成品供貨，不含現場安裝；商品成本為示意假設，不代表任何供應商報價。",
    more: "看示範結果與試算條件",
    steps: {
      "trade-radar": {
        question: "這批買家，先聯絡誰？",
        see: "依供貨條件排名單，業務確認誰有採購權。",
        cta: "看先找哪一家",
        result: "德國窗簾的 9 家示範公司中，先研究 2 家。",
        detail: "改一項供貨條件，順序和第一句要問的話會跟著變。也能換成你自己的名單，最多 20 家。",
      },
      "commercial-decision-desk": {
        question: "客戶催我確認，現在能答應嗎？",
        see: "請 AI 標出矛盾，主管決定先補哪份文件。",
        cta: "看接單判斷",
        result: "付款條件互相矛盾，5 項待確認，先暫緩接單。",
        detail: "付款條件互相矛盾、訂單量未確認、付款保障未定。要補 5 項確認，判斷才會前進，其中只有解決付款矛盾能單獨讓判斷往前。",
      },
      "trade-profit-navigator": {
        question: "客戶要求降價，這筆還賺多少？",
        see: "用試算核對成本，讓主管決定讓價空間。",
        cta: "試算讓價後的邊際貢獻",
        result: "扣掉資金成本後，這筆示範單的調整後邊際貢獻是 33,144 美元。",
        detail: "示範單邊際貢獻 36,000 美元，扣掉資金成本後的調整後邊際貢獻是 33,144 美元，比示範的底線 28,800 美元多 4,344 美元。照預設條件，售價降約 3% 就會碰到底線。",
      },
      "supplier-scorecard": {
        question: "哪家能當主力？哪家還要補資料？",
        see: "請 AI 列出缺件，採購核對認證再定主廠。",
        cta: "比較供應商",
        result: "價格敏感型範例中，新廠在 3 家中得分最高，證據不足，暫不列為主廠。",
        detail: "在價格敏感型情境下，先看必過的條件，再檢查認證資料。試著補上證據，看看排名怎麼變。",
      },
      "commercial-pack": {
        question: "要交給買家哪些文件？",
        see: "一次備齊簡報、規格條件卡、首次接洽準備清單和試單把關表。",
        cta: "看整套交付文件",
      },
    },
    quick: "快速練習",
    storyCta: "看一筆生意怎麼判斷",
    quickTools: [
      { key: "profit", cta: "30 秒試算邊際貢獻", trigger: "open-profit-calculator", panel: "profit-calculator" },
      { key: "gates", cta: "2 分鐘走六道關卡", trigger: "open-trade-decision-workflow", panel: "trade-decision-workflow" },
    ],
  },
  en: {
    eyebrow: "Selected works",
    title: "Four sales decisions",
    intro: "The order decision and profit check use the same sample order. Buyers and suppliers have their own examples.",
    note: "Order and margin share one USD 144,000 example; buyers and factories use separate samples. In the demos, 'metre' means one metre of finished width, supplied as finished goods and excluding on-site installation; the goods cost is an illustrative assumption, not a supplier quote.",
    more: "Sample results and assumptions",
    steps: {
      "trade-radar": {
        question: "Which buyers do I contact first?",
        see: "Leads follow your supply terms. You verify who can buy.",
        cta: "See who comes first",
        result: "Of 9 sample companies for curtains in Germany, research 2 first.",
        detail: "Change one supply term and the order and the first question change with it. You can also use your own list of up to 20 companies.",
      },
      "commercial-decision-desk": {
        question: "Can I say yes to the buyer now?",
        see: "AI flags conflicting terms. You decide what to verify first.",
        cta: "See the order decision",
        result: "Hold the order. Payment terms conflict and five checks remain.",
        detail: "Payment terms contradict each other, the order volume is unconfirmed and payment security is undecided. Five confirmations are needed before the recommendation moves; only resolving the payment contradiction moves it on its own.",
      },
      "trade-profit-navigator": {
        question: "What’s my profit after a price cut?",
        see: "Check the costs before setting a discount limit.",
        cta: "Check the margin after a discount",
        result: "After funding cost, this example order has an adjusted contribution margin of USD 33,144.",
        detail: "The example order has a USD 36,000 contribution margin. After funding cost the adjusted contribution margin is USD 33,144, which is USD 4,344 above the example minimum of USD 28,800. Under the default assumptions, a price cut of about 3% brings it down to the minimum.",
      },
      "supplier-scorecard": {
        question: "Who can be our main supplier? Who needs more proof?",
        see: "AI lists missing records. Buyers verify certificates before choosing.",
        cta: "Compare suppliers",
        result: "Of 3 factories, the new one scores highest in the price-sensitive case. It still lacks evidence to qualify as the primary supplier.",
        detail: "In the price-sensitive scenario, check the must-pass conditions and certification first. Add evidence to see how the ranking changes.",
      },
      "commercial-pack": {
        question: "What do I hand the buyer?",
        see: "A deck, a one-page spec card, a first-contact checklist and a trial-order checklist, in one place.",
        cta: "See the full pack",
      },
    },
    quick: "Quick exercises",
    storyCta: "See how one deal is judged",
    quickTools: [
      { key: "profit", cta: "30-second margin check", trigger: "open-profit-calculator", panel: "profit-calculator" },
      { key: "gates", cta: "2-minute six-gate walk", trigger: "open-trade-decision-workflow", panel: "trade-decision-workflow" },
    ],
  },
};

function DealStep({ step, work, index, lang }) {
  const external = work.linkType !== "internal";
  return (
    <li>
      <a
        className="decision-card work-link"
        href={withDemoLang(work.link, lang)}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {COVERS[work.id] ? (
          <img className="decision-cover" src={COVERS[work.id]} alt="" width="800" height="356" loading="lazy" decoding="async" />
        ) : null}
        <h3><span aria-hidden="true">0{index + 1}</span>{work[lang].title}</h3>
        <p className="decision-question">{step.question}</p>
        <p className="decision-result">{step.see}</p>
        <WorkAction external={external}>{step.cta}</WorkAction>
      </a>
    </li>
  );
}

// The quick-start entry presses the work card's own button (which opens the case details and focuses the panel), then aligns
// the page to the panel. Nothing is duplicated (Paul 2026-12-07: keep the quick start, but light).
function openTool(item) {
  const trigger = document.getElementById(item.trigger);
  if (!trigger) return;
  // The six-gate walk sits on a card inside the merged works; open every fold around it.
  for (let el = trigger.parentElement; el; el = el.parentElement) if (el.tagName === "DETAILS") el.open = true;
  trigger.click();
  requestAnimationFrame(() => {
    const panel = document.getElementById(item.panel);
    if (!panel) return;
    scrollToElement(panel);
    panel.focus({ preventScroll: true });
  });
}

export default function OneDeal() {
  const { lang } = useLang();
  const c = oneDealCopy[lang];
  return (
    <section id="one-deal" aria-labelledby="one-deal-heading" className="relative scroll-mt-24 border-b border-line">
      <span id="try-it" aria-hidden="true" className="absolute top-0 scroll-mt-24" />
      <div className="mx-auto max-w-7xl px-4 py-5 md:px-6 md:py-12">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="eyebrow text-cyan">{c.eyebrow}</p>
          <p className="text-[0.8125rem] text-moss">{lang === "en" ? "Demo · Outcomes unverified" : "示範／成效未驗證"}</p>
        </div>
        <h2 id="one-deal-heading" className="mt-2 text-[1.625rem] font-semibold leading-tight tracking-tight text-bone md:text-[2.5rem]">{c.title}</h2>
        <p className="mt-2 hidden text-base leading-relaxed text-ondark md:block">{c.intro}</p>
        <a href={`/prototype/trade-station/?lang=${lang}`} className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-gold hover:underline focus-visible:outline-2 focus-visible:outline-gold">
          {lang === "en" ? "Follow one order through all six stops: TradeRadar Station" : "一個案子走完六站：貿易雷達站"}<ArrowRight size={16} weight="bold" aria-hidden="true" />
        </a>
        <ol className="decision-grid" data-testid="business-decisions">
          {featuredWorks.map((work, index) => (
            <DealStep key={work.id} work={work} step={c.steps[work.id]} index={index} lang={lang} />
          ))}
        </ol>
        <details className="group/disc mt-2 text-sm leading-relaxed text-ondark">
          <summary className="inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 py-3 font-medium list-none [&::-webkit-details-marker]:hidden">{c.more}<CaretDown size={16} weight="bold" aria-hidden="true" className="shrink-0 transition-transform group-open/disc:rotate-180" /></summary>
          <p id="one-deal-note" className="max-w-[72ch]">{c.note}</p>
          <dl className="mt-4 grid gap-4 md:grid-cols-2">
            {featuredWorks.map((work) => {
              const step = c.steps[work.id];
              return (
                <div key={work.id}>
                  <dt className="font-semibold text-bone">{work[lang].title}</dt>
                  <dd className="mt-1">
                    {step.result} {step.detail}
                    {work.casePage?.href && (
                      <span className="block">
                        <a href={`${work.casePage.href}?lang=${lang}`} className="mt-2 inline-flex min-h-11 items-center gap-2 font-medium text-gold hover:underline">
                          {work.casePage.label[lang]}<ArrowRight size={14} aria-hidden />
                        </a>
                      </span>
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </details>
        <div id="one-deal-quick" className="mt-1 grid grid-cols-2 gap-2 border-t border-white/15 pt-3 md:mt-3 md:flex md:flex-wrap md:items-center md:pt-5">
          <span className="mr-3 hidden text-sm font-medium text-ondark md:block">{c.quick}</span>
          {c.quickTools.map((tool) => (
            <button key={tool.key} type="button" onClick={() => openTool(tool)}>
              {tool.cta}<ArrowDown size={16} weight="bold" aria-hidden="true" />
            </button>
          ))}
          <a className="col-span-2" href={`/prototype/one-deal-story/?from=home&lang=${lang}`}>
            {c.storyCta}<ArrowRight size={16} weight="bold" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
