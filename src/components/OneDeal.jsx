import { useState } from "react";
import { ArrowDown, ArrowUpRight, CaretDown, Play } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { withDemoLang } from "../demoLinks.js";
import { FoldToggle, foldClass, useFold } from "./FoldedIntro.jsx";
import { scrollToElement } from "../calmScroll.js";

// One deal, walked through the questions in order. The figures are the ones the live
// demos produce for baseline 2026-10-05.1; steps 2
// and 3 share the same case, step 1 uses separate representative examples.
const LINKS = {
  lead: "https://apchen1978.github.io/overseas-lead-discovery-demo/",
  decision: "https://apchen1978.github.io/commercial-decision-desk/#mode-sample",
  margin: "https://apchen1978.github.io/trade-profit-navigator-demo/?case=gulf-001",
};

const copy = {
  zh: {
    eyebrow: "一筆生意走一遍",
    title: "同一筆生意：開發 → 承諾 → 利潤",
    intro: "第二、三步用的是同一筆示範案例：一筆 14.4 萬美元的訂單。",
    note: "示範中的「米」指一米成品寬度，為成品供貨，不含現場安裝；商品成本為示意假設，不代表任何供應商報價。",
    open: "開啟示範",
    more: "看細節",
    steps: [
      {
        key: "lead",
        when: "還沒有訂單",
        result: "12 個示例裡，現在值得先開發的只有 4 家。",
        detail: "其中 3 家是高進入門檻的大型買方；門檻最低的 2 家反而還沒資格：一家證據只有第三方來源，一家的品類只部分契合。",
      },
      {
        key: "decision",
        when: "有一筆訂單了",
        result: "現在還不能接。",
        detail: "付款條件互相矛盾、訂單量未確認、付款保障未定。要補 5 項確認，判斷才會前進，其中只有解決付款矛盾能單獨讓判斷往前。",
      },
      {
        key: "margin",
        when: "接下來",
        result: "扣掉成本後，還剩 33,144 美元。",
        detail: "帳面預期淨貢獻是 3.6 萬美元；計入付款時程的資金成本後，只比你的最低要求 28,800 美元高 4,344。最弱的一環是售價：讓價約 3% 即到最低要求（在預設假設下）。",
      },
    ],
    closing: "每一步各自獨立，也可以只用其中一步。換成你自己的生意，這條路會怎麼走？",
    quick: "想先動手？",
    storyCta: "看一筆生意怎麼判斷",
    quickTools: [
      { key: "profit", cta: "30 秒試算毛利", trigger: "open-profit-calculator", panel: "profit-calculator" },
      { key: "gates", cta: "2 分鐘走六道關卡", trigger: "open-trade-decision-workflow", panel: "trade-decision-workflow" },
    ],
  },
  en: {
    eyebrow: "One deal, walked through",
    title: "One deal: prospecting → commitment → profit",
    intro: "Steps two and three use the same demo case: a USD 144,000 order.",
    note: "In the demos, 'metre' means one metre of finished width, supplied as finished goods and excluding on-site installation; the goods cost is an illustrative assumption, not a supplier quote.",
    open: "Open the demo",
    more: "Details",
    steps: [
      {
        key: "lead",
        when: "No order yet",
        result: "Of 12 examples, only 4 deserve sales time now.",
        detail: "Three of those four are large, high-barrier buyers. The two easiest doors are not yet qualified: one has only third-party evidence, the other only a partial category fit.",
      },
      {
        key: "decision",
        when: "An order arrives",
        result: "You cannot take it yet.",
        detail: "Payment terms contradict each other, the order volume is unconfirmed and payment security is undecided. Five confirmations are needed before the recommendation moves; only resolving the payment contradiction moves it on its own.",
      },
      {
        key: "margin",
        when: "Next",
        result: "After costs, USD 33,144 is left.",
        detail: "Paper net contribution is USD 36,000; after the funding cost of the payment timeline it clears your USD 28,800 minimum by only USD 4,344. The weakest link is price: a concession of about 3% reaches the minimum requirement (under the default assumptions).",
      },
    ],
    closing: "Each step works on its own, and you can use just one. In your own business, how would this path run?",
    quick: "Want to start hands on?",
    storyCta: "See how one deal is judged",
    quickTools: [
      { key: "profit", cta: "30-second margin check", trigger: "open-profit-calculator", panel: "profit-calculator" },
      { key: "gates", cta: "2-minute six-gate walk", trigger: "open-trade-decision-workflow", panel: "trade-decision-workflow" },
    ],
  },
};

const STEP_ACCENTS = {
  lead: { badge: "border-cyan/35 bg-cyan/10 text-cyan", topLine: "via-cyan/50" },
  decision: { badge: "border-amber/40 bg-amber/12 text-gold", topLine: "via-amber/55" },
  margin: { badge: "border-teal-300/35 bg-teal-300/10 text-teal-200", topLine: "via-teal-300/50" },
};

// On phones each step shows its number, moment and result; the detail and demo link
// open on tap. From md up the step is always fully open.
function DealStep({ step, index, c, href }) {
  const [open, setOpen] = useState(false);
  const panelId = `one-deal-${step.key}-detail`;
  const accent = STEP_ACCENTS[step.key] || STEP_ACCENTS.lead;
  const numLabel = `STEP ${String(index + 1).padStart(2, "0")}`;
  return (
    <li className="flex">
      <div className="glass-card hairline-gradient relative flex w-full flex-col overflow-hidden rounded-card p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_44px_-20px_rgba(56,189,248,0.22)] md:p-7">
        <span aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent ${accent.topLine} to-transparent`} />
        <div className="flex items-center justify-between gap-3">
          <span className={`rounded-pill border px-2.5 py-0.5 font-mono text-xs font-semibold tracking-wider ${accent.badge}`}>{numLabel}</span>
          <span className="text-xs font-medium text-moss">{step.when}</span>
        </div>
        <h3 className="mt-5 text-[1.35rem] font-semibold leading-[1.28] tracking-[-0.02em] text-gold md:mt-6 md:text-[1.45rem]">{step.result}</h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className="tap-target mt-4 flex w-full items-center justify-between gap-3 border-t border-white/10 pt-4 text-left text-sm font-semibold text-cyan md:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber"
        >
          <span>{c.more}</span>
          <CaretDown size={16} weight="bold" aria-hidden="true" className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        <div id={panelId} className={`${open ? "flex" : "hidden"} flex-col md:mt-0 md:flex md:flex-1`}>
          <p className="mt-3 text-sm leading-relaxed text-ondark/90 md:mt-4 md:text-[0.9375rem]">{step.detail}</p>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-auto inline-flex w-fit items-center gap-2 rounded-field border border-cyan/35 bg-cyan/10 px-4 py-2.5 text-sm font-semibold text-cyan transition-colors hover:border-cyan/65 hover:bg-cyan/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan md:mt-6"
          >
            <span>{c.open}</span>
            <ArrowUpRight size={15} weight="bold" aria-hidden="true" className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>
      </div>
    </li>
  );
}

// The quick-start entry presses the work card's own button (which opens the case details and focuses the panel), then aligns
// the page to the panel. Nothing is duplicated (Paul 2026-12-07: keep the quick start, but light).
function openTool(item) {
  const trigger = document.getElementById(item.trigger);
  if (!trigger) return;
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
  const href = (key) => withDemoLang(LINKS[key], lang);
  const { open, toggle } = useFold();
  return (
    <section id="one-deal" aria-labelledby="one-deal-heading" className="relative scroll-mt-24 border-b border-line bg-gradient-to-b from-[#0B101B] to-[#07090E] text-ink">
      {/* The old "two-minute try" entry was folded into this storyline (task card P2-3); its anchor stays so old links land here. */}
      <span id="try-it" aria-hidden="true" className="absolute top-0 scroll-mt-24" />
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-6 md:py-20">
        <p className="eyebrow text-cyan">{c.eyebrow}</p>
        <h2 id="one-deal-heading" className="headline-metallic mt-3 max-w-3xl text-[1.85rem] font-semibold leading-[1.18] tracking-[-0.03em] md:text-[2.5rem]">{c.title}</h2>
        <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-ondark md:text-lg">{c.intro}</p>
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

        <ol className="mt-8 grid grid-cols-1 gap-5 md:mt-10 md:grid-cols-3 lg:gap-6">
          {c.steps.map((step, index) => (
            <DealStep key={step.key} step={step} index={index} c={c} href={href(step.key)} />
          ))}
        </ol>

        <div className="mt-8 border-l-2 border-cyan/50 pl-4 md:mt-10">
          <p className="max-w-[66ch] text-sm leading-relaxed text-ondark/90 md:text-base">{c.closing}</p>
        </div>
      </div>
    </section>
  );
}
