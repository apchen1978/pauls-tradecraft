import { ArrowRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import ResultStrip from "./ResultStrip.jsx";

export default function TradeRadarFeature() {
  const { lang } = useLang();
  const en = lang === "en";
  return (
    <section id="trade-radar" aria-labelledby="trade-radar-title" className="scroll-mt-24 px-4 py-3 md:px-6 md:py-5">
      <a
        href={`/prototype/trade-radar/?lang=${lang}`}
        className="group mx-auto grid max-w-[1232px] overflow-hidden rounded-2xl border border-sky-300/25 bg-[var(--folio-panel)] text-bone transition-colors hover:border-sky-300/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber md:grid-cols-[46%_1fr]"
      >
        <div className="relative h-[clamp(120px,calc(25svh-60px),160px)] overflow-hidden md:h-full">
          <img
            src="/images/cover-trade-radar-800.webp"
            srcSet="/images/cover-trade-radar-800.webp 800w, /images/cover-trade-radar.webp 1200w"
            sizes="(min-width: 1200px) 530px, (min-width: 768px) 46vw, 100vw"
            width="1200"
            height="600"
            alt={en ? "An unmarked cargo aircraft banking toward a golden dawn bay above misty ocean trade routes" : "晨曦微光下飛向遠方海灣的無塗裝貨機，下方海面映著細緻的跨國航線光軌"}
            loading="eager"
            decoding="async"
            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#102e42]/60 via-[#102e42]/5 to-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-[#102e42]/75"
          />
        </div>
        <div className="flex flex-col items-start justify-center gap-2 px-5 py-4 md:gap-3 md:py-5 lg:px-10">
          <p className="text-xs font-semibold tracking-widest text-sky-200">
            {en ? "INTERNATIONAL MARKET DEVELOPMENT" : "國際市場開拓"}
          </p>
          <div className="space-y-1">
            <h2 id="trade-radar-title" className="text-2xl font-semibold leading-tight lg:text-3xl">
              {en ? "TradeRadar" : "TradeRadar 海外商機雷達"}
            </h2>
            <p className="text-sm text-sky-100/85">{en ? "Eight products · Sample data · No live search" : "八款產品規格實戰 · 示範資料 · 非即時企業搜尋"}</p>
          </div>
          <div className="space-y-1 md:space-y-1.5">
            <p className="text-balance text-lg font-semibold leading-snug lg:text-xl">
              {en ? "Who buys your product, and can you meet their terms?" : "先找哪位買家？對方開的條件，你接得下來嗎？"}
            </p>
            <p className="text-pretty text-sm leading-relaxed text-ondark lg:text-base">
              {en ? "The buyer wants 300 rolls. The cheaper mill makes you buy 350. Which offer would you take?" : "客戶要 300 卷壁紙，報價更低的工廠卻要你買 350 卷。你會選哪一家？"}
            </p>
            <p className="text-sm leading-relaxed text-sky-100/85">
              {en ? "The Art of the Deal · Choose “Your call” for a three-minute challenge or “See example” to follow the numbers. See what an experienced trader checks and save a rule in My Trade Playbook." : "The Art of the Deal · 選「我來決定」，用三分鐘做一次業務總監。或點「先看示範」，跟著算一遍，看看老手會追問什麼。把準則收進 My Trade Playbook。"}
            </p>
          </div>
          <ResultStrip
            items={
              en
                ? [["Offer 106 cm rolls only", "4 → 3 buyers fit"], ["First buyer to contact", "Dealer → hotel supplier"]]
                : [["壁紙只供 106 公分卷寬", "符合 4 → 3 家"], ["第一家要找誰", "經銷網 → 飯店專案"]]
            }
          />
          <span className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--home-action)] px-4 text-sm font-semibold text-[#0B101B] group-hover:bg-[#ffe0ac]">
            {en ? "Find buyers" : "我要找買家"} <ArrowRight aria-hidden="true" />
          </span>
        </div>
      </a>
      <details className="mx-auto max-w-[1232px] text-sky-100">
        <summary className="cursor-pointer py-3 text-sm font-semibold">{en ? "Explore all six stages, from buyer search to the executive brief" : "展開完整六站，從找買家到主管簡報"}</summary>
        <div className="space-y-3 pb-4">
            <p className="text-pretty text-sm leading-relaxed text-ondark lg:text-base">
              {en ? "Both offers miss the deadline. What would you change? Open “Full deal, review & brief” and choose “Deal review” to try Beyond the Obvious. Defend an alternative to procurement, finance and quality. Trying your own product? Compare two quotes against one order in Industry Intelligence, check for hidden costs and explore My Product Decision Room." : "兩個方案都趕不上交期，你會改談什麼？展開「完整實戰、決策會議與簡報」，點「本案決策會議」體驗 Beyond the Obvious，另找出路，回應採購、財務與品管三位主管的質疑。也能換成自己的產品，用 Industry Intelligence 拿同一筆訂單比兩份報價，請 AI 找出隱藏成本，再進「我的產品決策室」推演。"}
            </p>
            <p className="text-balance text-sm leading-relaxed text-sky-100/85">
              {en ? "Try The Guided Deal or find buyers and factories with Product DNA. Change one condition in any of eight deals at The Turning Point. Trace it in The Deal Story. Take an offer from Challenge the Deal to The Counteroffer Lab. Save it in My Deal Room. Try One More Move before The Final Decision." : "跟著 The Guided Deal 試一遍，或用 Product DNA 找買家與工廠。八場交易都有 The Turning Point，改一個條件，在 The Deal Story 看結果。從 Challenge the Deal 選備案，到 The Counteroffer Lab 回談，用 My Deal Room 保留各版條件。進入 The Final Decision 前，用 One More Move 再談一次。"}
            </p>
            <p className="text-pretty text-sm leading-relaxed text-sky-100/85">
              {en ? "Preview a one-page executive brief in English or Chinese for all eight deals. Follow six stages from spec checks to a decision with insulated bottles for Australia or Taiwan-made (MIT) hardware tools. Pin plan A, compare B and negotiate plan C in Well Said. See when cash runs short in Before Sailing. Test FX in After the Rate Decision, then renegotiate the advance or supplier credit. Ask “What evidence would change my mind?” Save a rule from The Counteroffer in My Trade Playbook." : "先看一頁主管簡報範例，中文、英文任選。從澳洲白馬保溫瓶到台灣製造（Made in Taiwan，MIT）五金工具，任選一場走完六站。保留方案 A、比較 B，在 Well Said 談出方案 C，用《離港之前》算資金缺口，到《一碼之後》試匯率，再回談預付比例或工廠帳期。問自己「什麼證據會讓我改判？」把《談判的第二步》的準則存進 My Trade Playbook。"}
            </p>
        </div>
      </details>
    </section>
  );
}
