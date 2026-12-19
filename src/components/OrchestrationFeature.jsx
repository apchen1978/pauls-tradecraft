import { ArrowRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";

// Paul 2026-12-19: the fifth of the top five works (多 agent 實錄) joins the main line, right after TradeRadar.
// Every figure here is from the real run recorded on /ai-lab/orchestration/ (trace.jsonl and its step notes).
export default function OrchestrationFeature() {
  const { lang } = useLang();
  const en = lang === "en";
  return (
    <section id="multi-agent-run" aria-labelledby="multi-agent-run-title" className="scroll-mt-24 border-b border-line bg-[#0B101B] px-4 pb-3 md:px-6 md:pb-6">
      <a
        href={`/ai-lab/orchestration/?lang=${lang}`}
        className="group mx-auto grid max-w-7xl overflow-hidden rounded-2xl border border-gold/30 bg-gradient-to-r from-[#1d2a24] to-[#111f1c] text-bone transition-colors hover:border-gold/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber md:grid-cols-[46%_1fr] lg:max-w-6xl"
      >
        <div className="relative h-40 overflow-hidden md:h-full">
          <img
            src="/ai-lab/orchestration/hero-800.webp"
            srcSet="/ai-lab/orchestration/hero-800.webp 800w, /ai-lab/orchestration/hero.webp 1400w"
            sizes="(min-width: 1200px) 530px, (min-width: 768px) 46vw, 100vw"
            width="800"
            height="450"
            alt={en ? "A desk under lamps with a map, a compass, papers marked with red crosses, a magnifying glass and a stack of sealed letters" : "檯燈下的書桌：地圖、羅盤、畫了紅叉的文件、放大鏡和一疊封好的信"}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1d2a24]/80 via-[#1d2a24]/10 to-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-[#1d2a24]/90"
          />
        </div>
        <div className="flex flex-col items-start justify-center gap-2 px-5 py-4 md:gap-3 md:py-5 lg:px-10">
          <p className="text-xs font-semibold tracking-widest text-gold">
            {en ? "AI COLLABORATION · A REAL RUN" : "AI 協作 · 真實執行紀錄"}
          </p>
          <div className="space-y-1">
            <h2 id="multi-agent-run-title" className="text-2xl font-semibold leading-tight lg:text-3xl">
              {en ? "Multi-agent run" : "多 agent 實錄"}
            </h2>
            <p className="text-sm tracking-wide text-ondark/80">
              {en ? "Four AI agents split the search for overseas distributors" : "四個 AI 分工找海外經銷商"}
            </p>
          </div>
          <div className="space-y-1 md:space-y-1.5">
            <p className="text-base font-semibold leading-tight lg:text-lg">
              {en ? "If AI splits the search for buyers, how far can you trust the result?" : "讓 AI 分工找買家，結果能信到什麼程度？"}
            </p>
            <p className="text-sm leading-5 text-ondark md:leading-relaxed lg:text-base">
              {en
                ? "To win a first overseas order, you first need the right buyers. In this run, 12 claims failed the first check, and only 6 of the 8 target companies held up. A person confirmed the shortlist, and no letter was sent."
                : "想拿到第一張海外訂單，得先找對買家。這次實際跑下來，第一輪就有 12 條說法查核沒過，目標 8 家只有 6 家站得住；名單由人確認，信一封都沒寄。"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-gold px-4 text-sm font-semibold text-[#0B101B] group-hover:bg-bone">
              {en ? "See how the run went" : "看這次怎麼跑"} <ArrowRight aria-hidden="true" />
            </span>
            <span className="text-xs text-ondark/80">{en ? "Record of a real run · Company names removed · Not a claim about results" : "真實執行紀錄 · 公司名稱已匿名 · 不代表成效"}</span>
          </div>
        </div>
      </a>
    </section>
  );
}
