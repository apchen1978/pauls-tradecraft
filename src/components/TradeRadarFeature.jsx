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
              {en ? "TradeRadar 6.0" : "TradeRadar 6.0 海外商機雷達"}
            </h2>
            <p className="text-sm text-sky-100/85">{en ? "Eight products · Sample data · No live search" : "八款產品規格實戰 · 示範資料 · 非即時企業搜尋"}</p>
          </div>
          <div className="space-y-1 md:space-y-1.5">
            <p className="text-balance text-lg font-semibold leading-snug lg:text-xl">
              {en ? "Who buys your product, and can you meet their terms?" : "先找哪位買家？對方開的條件，你接得下來嗎？"}
            </p>
            <p className="text-pretty text-sm leading-relaxed text-ondark lg:text-base">
              {en ? "Use Product DNA to find buyers and factories. Compare two quotes against one order. Which meets the spec and deadline? How much cash goes into excess stock? Try six stages of spec checks and negotiation, from insulated bottles for Australia to Taiwan-made (MIT) hardware tools." : "用 Product DNA 找海外買家、查工廠。拿同一筆訂單比兩份報價，哪家符合規格、趕得上交期？多做的庫存會占多少資金？從澳洲白馬保溫瓶到台灣製造（Made in Taiwan，MIT）五金工具，八場交易實戰任選一場走完六站。"}
            </p>
            <p className="text-balance text-sm leading-relaxed text-sky-100/85">
              {en ? "Preview a one-page executive brief in English or Chinese for all eight deals. Open the Guidebook, then ask at each stage, “What evidence would change my mind?” Pin plan A, compare B and negotiate plan C in Well Said. See if cash runs short in Before Sailing, test FX in After the Rate Decision and save a rule from The Counteroffer in My Trade Playbook." : "先看一頁主管簡報範例，中文、英文任選。從導覽開始，每站展開交易摘要，問自己「什麼證據會讓我改判？」保留方案 A，換工廠做 B，到 Well Said 談出方案 C，到《離港之前》算資金缺口，再到《一碼之後》試匯率。把《談判的第二步》學到的準則存進 My Trade Playbook。"}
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
    </section>
  );
}
