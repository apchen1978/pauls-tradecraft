import { ArrowRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";

export default function TradeRadarFeature() {
  const { lang } = useLang();
  const en = lang === "en";
  return (
    <section id="trade-radar" aria-labelledby="trade-radar-title" className="scroll-mt-24 border-b border-line bg-[#0B101B] px-4 pb-3 md:px-6 md:pb-6">
      <a
        href={`/prototype/trade-radar/?lang=${lang}`}
        className="group mx-auto grid max-w-7xl overflow-hidden rounded-2xl border border-sky-300/25 bg-gradient-to-r from-[#102e42] to-[#111f31] text-bone transition-colors hover:border-sky-300/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber md:grid-cols-[46%_1fr] lg:max-w-6xl"
      >
        <div className="relative h-40 overflow-hidden md:h-full">
          <img
            src="/images/cover-trade-radar-800.webp"
            srcSet="/images/cover-trade-radar-800.webp 800w, /images/cover-trade-radar.webp 1200w"
            sizes="(min-width: 1200px) 530px, (min-width: 768px) 46vw, 100vw"
            width="1200"
            height="600"
            alt={en ? "An unmarked cargo aircraft banking toward a golden dawn bay above misty ocean trade routes" : "晨曦微光下飛向遠方海灣的無塗裝貨機，下方海面映著細緻的跨國航線光軌"}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#102e42]/80 via-[#102e42]/10 to-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-[#102e42]/90"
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
            <p lang="en" className="text-sm tracking-wide text-sky-100/80">B2B Opportunity Intelligence</p>
          </div>
          <div className="space-y-1 md:space-y-1.5">
            <p className="text-base font-semibold leading-tight lg:text-lg">
              {en ? "Where could you sell your product next?" : "手上的產品，下一步可以賣到哪裡？"}
            </p>
            <p className="text-sm leading-5 text-ondark md:leading-relaxed lg:text-base">
              {en ? "Check who’s behind each source and decide which buyers to approach first. Export a one-page executive brief, then pick up your saved research on this device." : "查清每條線索來自誰，對照公司的供貨條件，決定先跟哪家買家談。匯出一頁主管簡報，保存名單後，下次就能在這台裝置接著查。"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-gold px-4 text-sm font-semibold text-[#0B101B] group-hover:bg-bone">
              {en ? "Explore Opportunities" : "探索海外商機"} <ArrowRight aria-hidden="true" />
            </span>
            <span className="text-xs text-sky-100/80">{en ? "Demo · No live search or verified results" : "示範／成效未驗證 · 非即時企業搜尋"}</span>
          </div>
        </div>
      </a>
    </section>
  );
}
