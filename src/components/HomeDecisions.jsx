import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { deliveryWork, featuredWorks } from "../data/workGroups.js";
import { withDemoLang } from "../demoLinks.js";
import { pageUrl } from "../portfolioPages.js";
import { oneDealCopy } from "./OneDeal.jsx";

// TradeRadar leads the homepage and answers "who first", so this list starts after the buyer is found.
const nextWorks = [...featuredWorks.slice(1), deliveryWork];

// Paul 2026-12-22: the homepage was slimmed too far. Keep the clean first screen, but name the four
// business tools here so a visitor can find them without opening the collection.
// Paul 2026-12-25: a small cover beside each one (this replaces "text only, no covers").
const THUMBS = { "commercial-decision-desk": "decision", "trade-profit-navigator": "navigator", "supplier-scorecard": "supplier", "commercial-pack": "handover" };

// What each tool finds with its own sample order, so the answer is in view before anyone clicks. "|" marks where a line may break.
const RESULTS = {
  "commercial-decision-desk": ["US$144,000 詢價 →| 先別承諾", "US$144,000 enquiry →| don’t commit yet"],
  "trade-profit-navigator": ["降 5% →| 比底線少 US$2,856", "5% off →| US$2,856 below your floor"],
  "supplier-scorecard": ["報價最低 →| 還不能當主廠", "Lowest quote →| not the main factory yet"],
  "commercial-pack": ["8 頁簡報、規格卡、|試單把關表", "8-page deck, spec card,| trial-order checklist"],
};

export default function HomeDecisions() {
  const { lang } = useLang();
  const en = lang === "en";
  const steps = oneDealCopy[lang].steps;
  return (
    <section id="four-decisions" aria-labelledby="four-decisions-heading" className="scroll-mt-24 px-4 py-6 md:px-6 md:py-10">
      <div className="mx-auto max-w-[1232px]">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id="four-decisions-heading">
            {en ? "You found a buyer. What to check next" : "找到買家之後，接著要判斷的事"}
          </h2>
          <p className="text-sm text-ondark">{en ? "Sample data" : "示範資料"}</p>
        </div>
        <a
          href={`/prototype/trade-station/?lang=${lang}`}
          className="home-row group mt-5 flex min-h-11 items-center justify-between gap-4 rounded-xl border border-gold/45 bg-[var(--folio-panel)] px-4 py-3 hover:border-gold focus-visible:outline-2 focus-visible:outline-gold md:px-5 md:py-4"
        >
          <span>
            <strong className="home-row-title text-lg group-hover:underline">{en ? "TradeRadar Station" : "貿易雷達站"}</strong>
            <span className="mt-1 block text-sm leading-relaxed text-ondark">
              {en ? "Follow one order through six stops and see what people do and what AI does." : "一個案子走完六站，看人和 AI 各做什麼。"}
            </span>
            <span className="home-result mt-1 block text-[.9375rem] font-semibold leading-snug text-gold md:text-lg">
              {en ? "Costs up 10% → " : "成本多 10% → "}<span>{en ? "US$140 profit becomes a US$6 loss" : "賺 US$140 變成虧 US$6"}</span>
            </span>
          </span>
          <ArrowRight className="shrink-0 text-gold" size={20} aria-hidden />
        </a>
        <ol className="mt-4 grid gap-x-12 md:grid-cols-2">
          {nextWorks.map((work, index) => {
            const external = work.linkType !== "internal";
            return (
              <li key={work.id} className="border-t border-gold/25">
                <a
                  href={withDemoLang(work.link, lang)}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="home-row group flex min-h-11 items-center justify-between gap-4 py-5 focus-visible:outline-2 focus-visible:outline-gold"
                >
                  <img
                    src={`/images/home-thumb-${THUMBS[work.id]}.webp`}
                    width="384"
                    height="256"
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="aspect-[3/2] w-[104px] shrink-0 rounded-lg object-cover md:w-[168px]"
                  />
                  <span className="flex-1">
                    <strong className="home-row-title text-lg group-hover:underline">
                      <span aria-hidden="true" className="mr-2 font-mono text-sm text-gold">0{index + 1}</span>
                      {work[lang].title}
                    </strong>
                    <span className="mt-1 block text-sm leading-relaxed text-ondark">
                      {/* Each question wraps as a whole, so a phone never splits 哪家. */}
                      {steps[work.id].question.match(/[^？]+？?/g).map((q) => <span key={q} className="inline-block">{q}</span>)}
                    </span>
                    <span className="home-result mt-1 block text-[.9375rem] font-semibold leading-snug text-gold md:text-base">{RESULTS[work.id][en ? 1 : 0].split("|").map((part) => [part.startsWith(" ") ? " " : "", <span key={part} className="inline-block">{part.trim()}</span>])}</span>
                  </span>
                  <ArrowUpRight className="shrink-0 text-gold" size={20} aria-hidden />
                </a>
              </li>
            );
          })}
        </ol>
        <a
          href={pageUrl("business", lang)}
          className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-gold hover:underline focus-visible:outline-2 focus-visible:outline-gold"
        >
          {en ? "How each tool works" : "看每件作品怎麼運作"} <ArrowRight size={15} aria-hidden />
        </a>
      </div>
    </section>
  );
}
