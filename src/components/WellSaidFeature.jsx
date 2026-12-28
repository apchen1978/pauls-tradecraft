import { ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";

export default function WellSaidFeature() {
  const { lang } = useLang();
  const en = lang === "en";
  return (
    <section id="well-said" aria-labelledby="well-said-title" className="scroll-mt-24 border-b border-line bg-[#0B101B] text-bone">
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
        <a
          href="https://apchen1978.github.io/well-said/codex/negotiation.html"
          className="group grid min-w-0 overflow-hidden rounded-card border border-gold/40 bg-[#121C28] transition-colors hover:border-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan lg:grid-cols-[1fr_1fr]"
        >
          <div className="min-w-0 p-6 sm:p-8 md:p-10">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-cyan">{en ? "Featured · Negotiation Studio" : "商務英文 · Negotiation Studio"}</p>
            <h2 id="well-said-title" className="mt-2 text-3xl font-semibold tracking-tight text-gold md:text-4xl">Well Said</h2>
            <p className="mt-3 text-lg font-semibold text-ondark">{en ? "The buyer wants 10% off. What do you say next?" : "買家開口就要降價 10%，你會怎麼用英文接話？"}</p>
            <p className="mt-2 max-w-[55ch] text-sm leading-relaxed text-moss md:text-base">{en ? "Pick one of six buyers for five rounds of written negotiation. Call Time Out to try a different tone. Two coaches help you refine your English and spot promises you may not be authorized to make." : "從六位模擬買家中選一位，用英文談五回合。卡住就按 Time Out，試試更委婉或堅定的說法。英文教練幫你修措辭，商務教練提醒你，哪句話可能讓買家以為折扣已經核准。"}</p>
            <span className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-4 text-sm font-semibold text-[#0B101B] group-hover:bg-bone">
              {en ? "Start negotiating" : "進入談判實戰室"}
              <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
            </span>
            <p className="mt-3 text-xs leading-relaxed text-moss">{en ? "AI prototype · Chinese interface · Use your own AI to paste replies or connect Gemini · Outcomes unverified" : "AI 協作原型 · 文字練習 · 點「用自己的 AI」可改用貼回或連接 Gemini · 成效未驗證"}</p>
          </div>
          <div aria-hidden="true" className="relative order-first aspect-[800/533] overflow-hidden bg-[#162534] lg:order-last lg:aspect-auto">
            <img src="/images/home-well-said-taipei.webp" alt="" width="800" height="533" fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover object-center" />
          </div>
        </a>
        <a
          href="https://apchen1978.github.io/well-said/codex/"
          className="group mt-6 flex min-h-11 items-center justify-between gap-4 border-t border-gold/25 py-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <span className="min-w-0">
            <strong className="text-base text-gold group-hover:underline">{en ? "Full course site (Chinese interface)" : "完整英文學習站"}</strong>
            <span className="mt-1 block text-sm leading-relaxed text-ondark">{en ? "Everyday English, workplace practice, listening and vocabulary." : "生活英文、職場應用、聽力與字彙練習。"}</span>
          </span>
          <ArrowUpRight className="shrink-0 text-gold" size={20} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
