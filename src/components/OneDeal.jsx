import { featuredWorks } from "../data/works.js";
import { ArrowDown, ArrowUpRight, Play } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { withDemoLang } from "../demoLinks.js";
import { FoldToggle, foldClass, useFold } from "./FoldedIntro.jsx";
import { scrollToElement } from "../calmScroll.js";

// Only the order and margin examples share the same case.
const copy = {
  zh: {
    eyebrow: "精選作品",
    title: "一筆訂單，四個決定",
    intro: "能不能承諾，看工作台；讓價後還賺多少，看利潤導航；收款前要墊多少，看《離港之前》。",
    note: "接單與利潤共用同一筆 14.4 萬美元示範訂單，買家與工廠各用獨立範例。示範中的「米」指一米成品寬度，為成品供貨，不含現場安裝；商品成本為示意假設，不代表任何供應商報價。",
    open: "開啟示範",
    more: "看細節",
    steps: {
      "overseas-lead-discovery": {
        question: "這些海外買家，我該先聯絡誰？",
        see: "看範例短名單：哪些值得跟進、哪些證據還要查。",
        result: "12 家候選買家中，先聯絡 4 家。",
        detail: "其中 3 家是要求很高的大型買家；最容易進門的 2 家反而還沒資格：一家的證據只有第三方來源，一家的產品類別只有部分吻合。",
      },
      "commercial-decision-desk": {
        question: "客戶催你確認，這筆單現在能答應嗎？",
        see: "看一筆暫緩案例：哪個條件有矛盾、先找誰確認。",
        result: "付款條件互相矛盾，5 項待確認，先暫緩接單。",
        detail: "付款條件互相矛盾、訂單量未確認、付款保障未定。要補 5 項確認，判斷才會前進，其中只有解決付款矛盾能單獨讓判斷往前。",
      },
      "trade-profit-navigator": {
        question: "客戶要你再讓一點，這筆單還賺多少？",
        see: "改一個條件，看利潤還剩多少、哪個假設最容易讓它跌破要求。",
        result: "把錢被壓住的成本算進去後，這筆示範單實賺 33,144 美元。",
        detail: "沒算資金成本時，示範單賺 36,000 美元；算進去後實賺 33,144 美元，比示範的最低要求 28,800 美元多 4,344 美元。照預設條件，售價降約 3% 就會碰到這條線。",
      },
      "supplier-scorecard": {
        question: "最低價的工廠，能接這筆單嗎？",
        see: "看為什麼分數再高，關鍵證據沒齊也不能當主廠。",
        result: "價格敏感型範例中，新廠在 3 家中得分最高，證據不足，暫不列為主廠。",
        detail: "在價格敏感型情境下，先看必過的條件，再檢查認證資料。試著補上證據，看看排名怎麼變。",
      },
    },
    quick: "想先動手？",
    storyCta: "看一筆生意怎麼判斷",
    quickTools: [
      { key: "profit", cta: "30 秒試算毛利", trigger: "open-profit-calculator", panel: "profit-calculator" },
      { key: "gates", cta: "2 分鐘走六道關卡", trigger: "open-trade-decision-workflow", panel: "trade-decision-workflow" },
    ],
  },
  en: {
    eyebrow: "Selected works",
    title: "Four decisions behind an order",
    intro: "Yes or no: decision desk. Discount: profit navigator. Cash before payment arrives: Before Sailing.",
    note: "Order and margin share one USD 144,000 example; buyers and factories use separate samples. In the demos, 'metre' means one metre of finished width, supplied as finished goods and excluding on-site installation; the goods cost is an illustrative assumption, not a supplier quote.",
    open: "Open the demo",
    more: "Details",
    steps: {
      "overseas-lead-discovery": {
        question: "Which overseas buyers should I contact first?",
        see: "Sample shortlist: who to follow, what to verify.",
        result: "Contact 4 of the 12 potential buyers first.",
        detail: "Three of those four are large buyers with demanding requirements. The two easiest doors are not yet qualified: one has only third-party evidence, the other matches only part of the product category.",
      },
      "commercial-decision-desk": {
        question: "The customer wants a yes. Can I accept this order now?",
        see: "A held case: which term conflicts, who to ask.",
        result: "Hold the order. Payment terms conflict and five checks remain.",
        detail: "Payment terms contradict each other, the order volume is unconfirmed and payment security is undecided. Five confirmations are needed before the recommendation moves; only resolving the payment contradiction moves it on its own.",
      },
      "trade-profit-navigator": {
        question: "The customer wants a bit more off. How much do I still make?",
        see: "Change one term: see profit left, what breaks first.",
        result: "After counting the cost of tied-up cash, this example order earns USD 33,144.",
        detail: "Before the cost of tied-up cash, the example order earns USD 36,000. After it, USD 33,144, which is USD 4,344 above the example minimum of USD 28,800. Under the default assumptions, a price cut of about 3% brings it down to that line.",
      },
      "supplier-scorecard": {
        question: "Can the cheapest factory take this order?",
        see: "Why a top score is not enough without evidence.",
        result: "Of 3 factories, the new one scores highest in the price-sensitive case. It still lacks evidence to qualify as the primary supplier.",
        detail: "In the price-sensitive scenario, check the must-pass conditions and certification first. Add evidence to see how the ranking changes.",
      },
    },
    quick: "Want to start hands on?",
    storyCta: "See how one deal is judged",
    quickTools: [
      { key: "profit", cta: "30-second margin check", trigger: "open-profit-calculator", panel: "profit-calculator" },
      { key: "gates", cta: "2-minute six-gate walk", trigger: "open-trade-decision-workflow", panel: "trade-decision-workflow" },
    ],
  },
};

function DealStep({ step, work, index, c, lang }) {
  const title = work[lang].title;
  return (
    <li className="flex flex-col border-t border-white/20 py-2.5 md:py-5">
      <h3 className="flex items-baseline gap-3 text-base font-semibold text-gold">
        <span className="font-mono text-xs text-moss">0{index + 1}</span>{title}
      </h3>
      <p className="mt-1 text-base font-medium leading-snug text-bone md:mt-2">{step.question}</p>
      <p className="mt-1 text-[13px] leading-snug text-ondark md:text-sm md:leading-relaxed">{step.see}</p>
      <div className="relative mt-auto pt-2">
        <details className="w-full text-sm text-ondark">
          <summary className="min-h-11 w-fit cursor-pointer py-3">{c.more}</summary>
          <p className="leading-relaxed">{step.result} {step.detail}</p>
        </details>
        <a href={withDemoLang(work.link, lang)} {...(work.linkType === "internal" ? {} : { target: "_blank", rel: "noopener noreferrer" })}
          aria-label={title + " · " + c.open}
          className="absolute right-0 top-2 inline-flex min-h-11 items-center gap-2 rounded-full border border-cyan/35 px-4 text-sm font-semibold text-cyan hover:bg-cyan/10">
          {c.open}<ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </div>
    </li>
  );
}

// The quick-start entry presses the work card's own button (which opens the case details and focuses the panel), then aligns
// the page to the panel. Nothing is duplicated (Paul 2026-12-07: keep the quick start, but light).
function openTool(item) {
  const trigger = document.getElementById(item.trigger);
  if (!trigger) return;
  const catalog = trigger.closest("details[data-collection]");
  if (catalog) catalog.open = true;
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
  const c = copy[lang];
  const { open, toggle } = useFold();
  return (
    <section id="one-deal" aria-labelledby="one-deal-heading" className="relative scroll-mt-24 border-b border-line bg-gradient-to-b from-[#0B101B] to-[#07090E] text-ink">
      {/* The old "two-minute try" entry was folded into this storyline (task card P2-3); its anchor stays so old links land here. */}
      <span id="try-it" aria-hidden="true" className="absolute top-0 scroll-mt-24" />
      <div className="mx-auto max-w-7xl px-4 py-5 md:px-6 md:py-12">
        <p className="eyebrow text-cyan">{c.eyebrow}</p>
        <h2 id="one-deal-heading" className="headline-metallic mt-3 max-w-3xl text-[1.85rem] font-semibold leading-[1.18] tracking-[-0.03em] md:text-[2.5rem]">{c.title}</h2>
        <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-ondark md:text-lg">{c.intro}</p>
        <p className="mt-2 text-xs text-moss">{lang === "en" ? "Sample data · Outcomes unverified" : "示範資料 · 成效未驗證"}</p>
        <ol className="mt-4 grid gap-x-7 md:mt-6 md:grid-cols-2 xl:grid-cols-4">
          {featuredWorks.map((work, index) => (
            <DealStep key={work.id} work={work} step={c.steps[work.id]} index={index} c={c} lang={lang} />
          ))}
        </ol>
        <FoldToggle open={open} onToggle={toggle} controls="one-deal-note" />
        <p id="one-deal-note" className={`mt-2.5 max-w-[66ch] text-xs leading-relaxed text-moss md:text-sm ${foldClass(open)}`}>{c.note}</p>

        <div id="one-deal-quick" className="mt-6 flex flex-wrap items-center gap-2.5 rounded-card border border-white/10 bg-[#0E131F]/80 px-4 py-3.5 backdrop-blur-md md:mt-7 md:px-5">
          <span className="mr-1 text-sm font-medium text-ondark/85">{c.quick}</span>
          {c.quickTools.map((tool) => (
            <button key={tool.key} type="button" onClick={() => openTool(tool)} className="inline-flex items-center gap-1.5 rounded-field bg-forest px-4 py-2 text-sm font-semibold text-bone transition-colors hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber">
              {tool.cta}
              <ArrowDown size={14} weight="bold" aria-hidden="true" />
            </button>
          ))}
          <a
            href={`/prototype/one-deal-story/?from=home&lang=${lang}`}
            className="btn-gold-tech inline-flex items-center gap-1.5 rounded-field bg-gold px-4 py-2 text-sm font-semibold text-pine transition-all hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <Play size={13} weight="fill" aria-hidden="true" />
            {c.storyCta}
          </a>
        </div>
      </div>
    </section>
  );
}
