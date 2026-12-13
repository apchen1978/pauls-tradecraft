import { useState } from "react";
import { ArrowUpRight, CaretDown } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { withDemoLang } from "../demoLinks.js";
import { FoldToggle, firstSentence, foldClass, useFold } from "./FoldedIntro.jsx";

// The flagship works, framed as the questions an exporter asks
// before committing. Each card: the question in the client's words, what they
// take away, and a two-minute try. Each card also names the business value (find buyers / reduce risk /
// protect margin), its evidence level in plain words, and a link to the fuller evidence on this site.
const LINKS = {
  lead: "https://apchen1978.github.io/overseas-lead-discovery-demo/",
  decision: "https://apchen1978.github.io/commercial-decision-desk/#mode-sample",
  margin: "https://apchen1978.github.io/trade-profit-navigator-demo/?case=gulf-001",
};
// Each question also leads to the fuller evidence on this site (case page or the work card).
const DEEP = {
  lead: "/cases/overseas-lead-discovery/",
  decision: "/cases/commercial-decision-desk/",
  margin: "#trade-profit-navigator",
};

const copy = {
  zh: {
    eyebrow: "能做什麼",
    title: "貿易經驗，做成可試的判斷工具。",
    intro: "承諾之前，先把海外生意的判斷走一遍。每一項能力都有一個可以馬上試的示範，用的是示意資料，兩分鐘就能看懂它怎麼幫上忙。",
    chain: "從產品到第一單，是同一條線：先讓產品拿得出手，找到對的人，看清這筆單能不能接，算清楚賺不賺，讓第一單談得成。",
    prep: "先讓產品拿得出手：出海前的數位形象快診",
    takeaway: "你會帶走",
    note: "示範用的都是示意資料，不含任何真實客戶；示範僅供試算與整理，要不要做、能不能答應，由你決定。",
    learnLead: "想先自己學一遍？",
    learnRoadmap: "海外客戶開發路線圖",
    learnGuide: "學習指南 PDF（16 頁繁中）",
    next: "接著往下：同一筆生意，從開發走到承諾",
    cards: [
      {
        key: "lead",
        stage: "開發前",
        question: "還沒談條件之前，該先接觸誰？",
        pain: "名單很長，每一家都要花時間查，最後不知道先追誰。",
        takeaway: "先開發、先查證、暫緩、排除四層名單，並寫明每一家的理由，還有報價前要先確認的市場項目。也可以帶入你自己的名單，帶走一份名單簡報。",
        cta: "試兩分鐘：看 12 個示例怎麼分層",
        cta2: "再看：一家公司怎麼從名字走到開口的理由",
        value: "找客戶",
        evidence: "證據：示範。方法用 12 家示例公司完整跑過；尚未有真實成交紀錄。",
        deep: "看完整案例：海外客戶開發",
      },
      {
        key: "decision",
        stage: "報價後",
        question: "這筆訂單，現在能不能接？",
        pain: "訂單看起來不錯，但付款、交付與責任條件還沒講定。",
        takeaway: "卡住承諾的條件、還要補的文件，以及付款保障（信用狀、信保）和匯率風險。",
        cta: "試兩分鐘：看這筆訂單卡在哪裡",
        value: "降風險",
        evidence: "證據：示範。判斷規則可以重跑檢查；資料是範例，商業成效尚未驗證。",
        deep: "看完整案例：商務決策工作台",
      },
      {
        key: "margin",
        stage: "承諾前",
        question: "毛利真的撐得住嗎？",
        pain: "帳面毛利不等於實賺：運費、關稅、收款時程都會吃掉它。",
        takeaway: "扣掉運費、資金成本與關稅後還剩多少，以及哪個假設最先把它打穿。",
        cta: "試兩分鐘：看同一筆訂單實際剩多少",
        value: "守利潤",
        evidence: "證據：示範。同一筆示範訂單的試算；尚未用真實訂單驗證。",
        deep: "看作品說明：貿易利潤導航",
      },
    ],
  },
  en: {
    eyebrow: "What I do",
    title: "Trade experience, turned into tools you can try.",
    intro: "Walk the judgment calls of an overseas deal before you commit. Each capability has a demo you can try right now, using illustrative data, and takes about two minutes to show how it helps.",
    chain: "From product to first order is one line: make the product presentable, find the right person, see whether the deal can be taken, work out whether it pays, and give the first order a chance to close.",
    prep: "Make the product presentable first: the pre-export presence check",
    takeaway: "What you take away",
    note: "Every demo uses illustrative data and no real client. The demos only organize and calculate; whether to pursue and what to commit to stays with you.",
    learnLead: "Want to learn the route first?",
    learnRoadmap: "Customer development roadmap",
    learnGuide: "Learning Guide PDF (16 pages, Traditional Chinese)",
    next: "Next: one deal, from first contact to commitment",
    cards: [
      {
        key: "lead",
        stage: "Before pursuing",
        question: "Before any terms are discussed, who should we reach first?",
        pain: "The list is long, every company takes time to research, and you still do not know who to chase first.",
        takeaway: "A four-tier list (engage first, verify first, hold, exclude) with the reason for each, plus the market checks to clear before quoting. You can also bring your own list and take away a brief.",
        cta: "Try two minutes: see how 12 examples are tiered",
        cta2: "Then see: how one company goes from a name to a reason to speak",
        value: "Find buyers",
        evidence: "Evidence: demo. The method was run end to end on 12 example companies; no real closed deal yet.",
        deep: "Read the full case: Overseas Lead Discovery",
      },
      {
        key: "decision",
        stage: "After the quote",
        question: "Can you take this order now?",
        pain: "The order looks good, but payment, delivery and liability terms are not settled.",
        takeaway: "The conditions holding back the commitment, the documents still needed, and the payment-security (L/C, credit insurance) and currency risk.",
        cta: "Try two minutes: see where an order is stuck",
        value: "Reduce risk",
        evidence: "Evidence: demo. The decision rules can be rerun and checked; the data is example and business results are not yet verified.",
        deep: "Read the full case: Commercial Decision Desk",
      },
      {
        key: "margin",
        stage: "Before committing",
        question: "Does the margin really hold?",
        pain: "Paper margin is not what you keep: freight, duty and payment timing all eat into it.",
        takeaway: "What is left after freight, funding cost and duty, and which assumption breaks it first.",
        cta: "Try two minutes: see what the same order really leaves",
        value: "Protect margin",
        evidence: "Evidence: demo. A worked example on one demo order; not yet checked against a real order.",
        deep: "See the work: Trade Profit Navigator",
      },
    ],
  },
};

const CARD_ACCENTS = {
  lead: {
    pill: "border-cyan/35 bg-cyan/10 text-cyan",
    num: "text-cyan",
    topLine: "via-cyan/50",
  },
  decision: {
    pill: "border-amber/40 bg-amber/12 text-gold",
    num: "text-gold",
    topLine: "via-amber/55",
  },
  margin: {
    pill: "border-teal-300/35 bg-teal-300/10 text-teal-200",
    num: "text-teal-200",
    topLine: "via-teal-300/50",
  },
};

// On phones each card shows its number, stage, question and one line of context;
// the takeaway and demo links open on tap. From md up the card is always fully open.
function QuestionCard({ card, index, c, lang }) {
  const [open, setOpen] = useState(false);
  const panelId = `three-questions-${card.key}-detail`;
  const accent = CARD_ACCENTS[card.key] || CARD_ACCENTS.lead;
  const numLabel = String(index + 1).padStart(2, "0");
  return (
    <li className="flex">
      <article className="glass-card hairline-gradient relative flex w-full flex-col overflow-hidden rounded-card p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_44px_-20px_rgba(56,189,248,0.22)] md:p-7">
        <span aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent ${accent.topLine} to-transparent`} />
        <div className="flex items-center justify-between gap-3">
          <span className={`font-mono text-2xl font-semibold tracking-[-0.02em] md:text-3xl ${accent.num}`} aria-hidden="true">{numLabel}</span>
          <span className="flex items-center gap-2 text-xs font-medium text-moss">
            <span className={`rounded-pill border px-2.5 py-0.5 text-xs font-semibold ${accent.pill}`}>{card.value}</span>
            <span>{card.stage}</span>
          </span>
        </div>
        <h3 className="mt-5 text-[1.35rem] font-semibold leading-[1.28] tracking-[-0.02em] text-bone md:mt-6 md:text-[1.45rem]">{card.question}</h3>
        <p className="mt-2.5 text-sm leading-relaxed text-ondark/85 md:text-base">{card.pain}</p>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className="mt-4 flex w-full items-center justify-between gap-3 border-t border-white/10 pt-4 text-left text-sm font-semibold text-cyan md:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber"
        >
          <span>{c.takeaway}</span>
          <CaretDown size={16} weight="bold" aria-hidden="true" className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        <div id={panelId} className={`${open ? "flex" : "hidden"} flex-col md:flex md:flex-1`}>
          <div className="mt-4 rounded-field border border-white/[0.08] bg-[#07090E]/55 p-4 md:mt-5">
            <p className="hidden font-mono text-xs font-semibold uppercase tracking-[0.08em] text-moss md:block">{c.takeaway}</p>
            <p className="text-sm leading-relaxed text-ondark md:mt-1.5">{card.takeaway}</p>
          </div>
          <div className="mt-auto pt-5 md:pt-6">
            <a
              href={withDemoLang(LINKS[card.key], lang)}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex w-full items-center justify-between gap-3 rounded-field border border-cyan/35 bg-cyan/10 px-4 py-2.5 text-sm font-semibold text-cyan transition-colors hover:border-cyan/65 hover:bg-cyan/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
            >
              <span>{card.cta}</span>
              <ArrowUpRight size={16} weight="bold" aria-hidden="true" className="shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            <p className="mt-3 text-xs leading-relaxed text-moss">{card.evidence}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={DEEP[card.key].startsWith("#") ? DEEP[card.key] : `${DEEP[card.key]}${lang === "en" ? "#en" : ""}`}
                className="inline-flex min-h-10 items-center rounded-field border border-white/15 bg-white/[0.03] px-3.5 py-2 text-xs font-semibold text-ondark transition-colors hover:border-gold/55 hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
              >
                {card.deep} →
              </a>
              {card.cta2 && (
                <a
                  href={withDemoLang(`${LINKS[card.key]}#mode-gap`, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center rounded-field border border-white/15 bg-white/[0.03] px-3.5 py-2 text-xs font-semibold text-ondark transition-colors hover:border-cyan/50 hover:text-cyan focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
                >
                  {card.cta2} →
                </a>
              )}
            </div>
          </div>
        </div>
      </article>
    </li>
  );
}

export default function ThreeQuestions() {
  const { lang } = useLang();
  const c = copy[lang];
  const { open, toggle } = useFold();
  const [introFirst, introRest] = firstSentence(c.intro);
  return (
    <section id="three-questions" aria-labelledby="three-questions-heading" className="scroll-mt-24 border-b border-line bg-bone text-ink">
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-6 md:py-20">
        <p className="eyebrow text-cyan">{c.eyebrow}</p>
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-12">
          <h2 id="three-questions-heading" className="headline-metallic max-w-[20ch] text-[1.85rem] font-semibold leading-[1.16] tracking-[-0.03em] md:text-[2.5rem]">{c.title}</h2>
          <p className="max-w-[46ch] self-end text-sm leading-relaxed text-ondark md:text-base">{introFirst}{introRest && <span className={foldClass(open, "inline")}> {introRest}</span>}</p>
        </div>
        <FoldToggle open={open} onToggle={toggle} controls="three-questions-intro-more" />

        <div id="three-questions-intro-more" className={foldClass(open)}>
          <div className="mt-6 rounded-card border border-white/10 border-l-2 border-l-amber bg-[#0E131F]/80 px-5 py-4 backdrop-blur-md">
            <p className="max-w-[70ch] text-sm font-medium leading-relaxed text-ondark md:text-base">{c.chain}</p>
            <p className="mt-2 text-sm">
              <a
                href={`/prototype/export-readiness-check/${lang === "en" ? "?lang=en" : ""}`}
                className="inline-flex items-center font-semibold text-gold transition-colors hover:text-cyan focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber"
              >
                {c.prep} →
              </a>
            </p>
          </div>
        </div>

        <ol className="mt-8 grid grid-cols-1 gap-5 md:mt-10 md:grid-cols-3 lg:gap-6">
          {c.cards.map((card, index) => (
            <QuestionCard key={card.key} card={card} index={index} c={c} lang={lang} />
          ))}
        </ol>

        <div className="mt-8 flex flex-col gap-4 rounded-card border border-white/10 bg-[#0E131F]/70 px-5 py-4 backdrop-blur-md lg:flex-row lg:items-center lg:justify-between">
          <a
            href="#one-deal"
            className="inline-flex w-fit items-center gap-2 rounded-field border border-gold/45 bg-gold/10 px-4 py-2 text-sm font-semibold text-gold transition-colors hover:border-gold hover:bg-gold/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            {c.next} ↓
          </a>
          <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-xs text-moss md:text-sm">
            <span>{c.learnLead}</span>
            <a className="font-semibold text-cyan underline decoration-cyan/30 underline-offset-4 hover:text-bone" href={withDemoLang("/prototype/ai-native-overseas-customer-roadmap/", lang)}>{c.learnRoadmap}</a>
            <a className="font-semibold text-cyan underline decoration-cyan/30 underline-offset-4 hover:text-bone" href="/files/Paul-Tradecraft-Learning-Guide-001-Overseas-Customer-Development-ZH.pdf" target="_blank" rel="noopener noreferrer">{c.learnGuide}</a>
          </p>
        </div>
        <p className="mt-4 max-w-[74ch] text-xs leading-relaxed text-moss">{c.note}</p>
      </div>
    </section>
  );
}
