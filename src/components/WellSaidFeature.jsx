import { ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";

const site = "https://apchen1978.github.io/well-said/codex/";
const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan";

export default function WellSaidFeature() {
  const { lang } = useLang();
  const en = lang === "en";
  const paths = [
    {
      href: site,
      title: en ? "Full learning site" : "完整英文學習站",
      detail: en ? "Listening and vocabulary for life and work." : "從生活到職場，練聽力、單字和會話。",
    },
    {
      href: site + "negotiation.html",
      title: en ? "Negotiation Studio" : "談判實戰室",
      detail: en ? "Try five rounds with a buyer asking for 10% off." : "買家要降價 10%，你怎麼回？試談五回合。",
    },
  ];
  return (
    <section id="well-said" aria-labelledby="well-said-title" className="scroll-mt-24 border-b border-line bg-[#0B101B] text-bone">
      <div className="mx-auto max-w-7xl px-4 py-4 max-[360px]:px-3 max-[360px]:py-3 md:px-6 md:py-9">
        <a href={site + "#explore"} className={`group grid overflow-hidden rounded-card border border-gold/35 bg-[#121f2e] transition-colors hover:border-gold lg:grid-cols-2 ${focus}`}>
          <div className="flex flex-col justify-center p-4 max-[360px]:p-3 sm:p-7 lg:p-10">
            <p className="hidden font-mono text-xs font-semibold uppercase tracking-[0.17em] text-[#89d8d5] sm:block">
              {en ? "Well Said · Everyday English" : "Well Said · 城市會話"}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 sm:mt-3">
              <h2 id="well-said-title" lang="en" className="text-[clamp(1.25rem,6.4vw,3.25rem)] leading-tight tracking-tight text-[#fff4dd] [font-family:Georgia,serif]">
                City <i>Journeys</i>
              </h2>
              <span className="inline-flex min-h-11 items-center gap-1 rounded-full bg-gold px-3 text-sm max-[360px]:px-2 font-semibold text-[#0B101B] group-hover:bg-bone sm:gap-2 sm:px-5 sm:text-base">
                {en ? "Pick a city" : "選城市"}
                <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-2 max-w-[48ch] text-pretty text-[0.95rem] leading-relaxed text-[#ccdae6] sm:mt-4 sm:text-lg">
              {en ? "Explore the world through real-life English. Listen, then record your reply." : "城市旅程｜從台北早餐店到里約球場，聽對話、練接話。"}
            </p>
          </div>
          <img src="/images/home-well-said-taipei.webp" alt="" width="800" height="533" fetchPriority="high" decoding="async"
            className="order-first aspect-[2.1] h-auto w-full object-cover object-center sm:aspect-[2.6] lg:order-last lg:aspect-[1.8] lg:h-full" />
        </a>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-5 sm:gap-5">
          {paths.map(({ href, title, detail }) => (
            <a key={href} href={href} className={`rounded-card border border-[#425468] bg-[#152333] px-3 py-4 max-[360px]:px-2 max-[360px]:py-3 transition-colors hover:border-gold active:bg-[#213549] sm:px-7 sm:py-6 ${focus}`}>
              <span className="flex items-center justify-between gap-1 text-base max-[360px]:text-[0.9375rem] font-semibold leading-snug text-[#ffe1a1] sm:text-xl">
                {title}
                <ArrowUpRight className="shrink-0 max-[360px]:size-3.5" weight="bold" size={16} aria-hidden="true" />
              </span>
              <span className="mt-2 block text-pretty text-sm leading-relaxed text-[#c1d0df] sm:text-base">{detail}</span>
            </a>
          ))}
        </div>
        <p className="mt-4 text-xs leading-relaxed text-moss sm:text-sm">
          {en ? "Chinese interface · Use Time Out with two coaches to check your tone and what you can promise. AI prototype with optional pasted replies or Gemini. Outcomes unverified." : "談判時按 Time Out，跟著雙教練調整語氣、確認哪些條件能答應。AI 協作原型 · 可貼回 AI 回覆或連接 Gemini · 成效未驗證。"}
        </p>
      </div>
    </section>
  );
}
