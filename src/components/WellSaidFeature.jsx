import { ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";

export default function WellSaidFeature() {
  const { lang } = useLang();
  const en = lang === "en";
  return (
    <section id="well-said" aria-labelledby="well-said-title" className="scroll-mt-24 border-b border-line bg-[#0B101B] text-bone">
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
        <a
          href="https://apchen1978.github.io/well-said/codex/"
          className="group grid min-w-0 overflow-hidden rounded-card border border-gold/40 bg-[#121C28] transition-colors hover:border-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan md:grid-cols-[1.6fr_1fr]"
        >
          <div className="min-w-0 p-6 sm:p-8 md:p-10">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-cyan">{en ? "Featured · English for life & work" : "主力作品 · 生活與職場英文"}</p>
            <h2 id="well-said-title" className="mt-2 text-3xl font-semibold tracking-tight text-gold md:text-4xl">Well Said</h2>
            <p className="mt-3 text-lg font-semibold text-ondark">{en ? "Start with one sentence you’d actually use." : "先練一句，今天就用得上。"}</p>
            <p className="mt-2 max-w-[55ch] text-sm leading-relaxed text-moss md:text-base">{en ? "Hear different accents and practise how to phrase an email or speak up in a meeting." : "聽不同口音、練回一封信，或試著在會議上開口。不是為了考試，也能每天練一點。"}</p>
            <span className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-4 text-sm font-semibold text-[#0B101B] group-hover:bg-bone">
              {en ? "Try an English practice" : "開始練一句"}
              <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
            </span>
            <p className="mt-3 text-xs leading-relaxed text-moss">{en ? "Chinese interface · Original practice material · Outcomes unverified" : "原創練習示範／成效未驗證"}</p>
          </div>
          <div aria-hidden="true" className="relative h-32 overflow-hidden bg-[#162534] sm:h-40 md:h-auto">
            <img src="/images/showcase-well-said-practice.webp" alt="" width="800" height="1000" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-center" />
          </div>
        </a>
      </div>
    </section>
  );
}
