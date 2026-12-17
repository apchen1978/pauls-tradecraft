import { ArrowRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";

export default function TradeRadarFeature() {
  const { lang } = useLang();
  const en = lang === "en";
  return (
    <section id="trade-radar" aria-labelledby="trade-radar-title" className="scroll-mt-24 border-b border-line bg-[#0B101B] px-4 pb-6 md:px-6">
      <a
        href={`/prototype/trade-radar/?lang=${lang}`}
        className="group mx-auto grid max-w-7xl overflow-hidden rounded-2xl border border-sky-300/25 bg-gradient-to-r from-[#102e42] to-[#111f31] text-bone transition-colors hover:border-sky-300/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber md:grid-cols-[46%_1fr] lg:max-w-6xl"
      >
        <img
          src="/images/cover-trade-radar-800.webp"
          srcSet="/images/cover-trade-radar-800.webp 800w, /images/cover-trade-radar.webp 1200w"
          sizes="(min-width: 1200px) 530px, (min-width: 768px) 46vw, 100vw"
          width="1200"
          height="600"
          alt={en ? "A radar sweep over a container ship approaching Dubai at sunrise" : "杜拜晨光下，雷達掃過駛向港口的貨櫃船"}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
        <div className="flex flex-col items-start justify-center gap-3 p-5 lg:px-10">
          <p className="text-xs font-semibold tracking-widest text-sky-200">
            {en ? "06  /  BUYER DISCOVERY" : "06  /  海外客戶開發"}
          </p>
          <h2 id="trade-radar-title" className="text-2xl font-semibold leading-tight lg:text-3xl">
            {en ? "TradeRadar" : "TradeRadar 海外商機雷達"}
          </h2>
          <p className="max-w-[46ch] text-sm leading-relaxed text-ondark lg:text-base">
            {en ? "Which buyers are worth a closer look? Compare sample companies by product, sales channel and evidence." : "同一款壁紙，該先找哪家買主？比較範例企業的產品線、通路與證據，選出值得深入研究的對象。"}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-gold px-4 text-sm font-semibold text-[#0B101B] group-hover:bg-bone">
              {en ? "Try TradeRadar" : "試用商機雷達"} <ArrowRight aria-hidden="true" />
            </span>
            <span className="text-xs text-moss">{en ? "Demo · Outcomes unverified" : "示範／成效未驗證"}</span>
          </div>
        </div>
      </a>
    </section>
  );
}
