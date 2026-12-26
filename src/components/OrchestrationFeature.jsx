import { ArrowRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";

// Every figure here is from the real run recorded on /ai-lab/orchestration/ (trace.jsonl and its step notes).
export default function OrchestrationFeature() {
  const { lang } = useLang();
  const en = lang === "en";
  return (
    <section id="multi-agent-run" aria-labelledby="multi-agent-run-title" className="scroll-mt-24 border-b border-line bg-[#0B101B] px-4 py-4 md:px-6 md:pb-6">
      <a
        href={`/ai-lab/orchestration/?lang=${lang}#orch-summary-title`}
        className="group mx-auto grid max-w-[1232px] overflow-hidden rounded-2xl border border-gold/30 bg-gradient-to-r from-[#1d2a24] to-[#111f1c] text-bone transition-colors hover:border-gold/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber md:grid-cols-[46%_1fr]"
      >
        <div className="relative h-40 overflow-hidden md:h-full">
          <img
            src="/ai-lab/orchestration/hero-800.webp"
            srcSet="/ai-lab/orchestration/hero-800.webp 800w, /ai-lab/orchestration/hero.webp 1400w"
            sizes="(min-width: 1200px) 530px, (min-width: 768px) 46vw, 100vw"
            width="800"
            height="450"
            alt={en ? "A desk under lamps with a map, a compass, papers marked with red crosses, a magnifying glass, and a stack of sealed letters" : "檯燈下的書桌：地圖、羅盤、畫了紅叉的文件、放大鏡和一疊封好的信"}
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
              {en ? "Finding industrial lighting buyers in the UAE" : "四個 AI 助手，尋找阿聯酋工業照明買家"}
            </h2>
          </div>
          <dl className="grid w-full grid-cols-2 gap-3 border-y border-gold/25 py-3">
            {[
              [en ? "Claims rejected per round" : "三輪各退回的說法數", "12 → 7 → 0"],
              [en ? "Checked → shortlisted" : "通過查核 → 人工保留", "8 → 6"],
            ].map(([label, value]) => (
              <div key={value}>
                <dt className="text-[.8125rem] text-ondark">{label}</dt>
                <dd className="mt-1 text-xl font-semibold text-gold md:text-2xl">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-sm leading-relaxed text-ondark lg:text-base">
            {en
              ? "Ten of the first 12 rejected claims called a company a distributor without supporting evidence. After two revisions, eight firms passed the data checks. A human reviewer found evidence of a buying role for six."
              : "第一輪退回的 12 條說法中，有 10 條把公司列為經銷商，來源卻沒這麼寫。重做兩次後，8 家通過資料查核。負責人再看買方身分的證據，只留下 6 家。"}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--folio-gold)] px-4 text-sm font-semibold text-[#0B101B] group-hover:bg-[#ffe0ac]">
              {en ? "Review the evidence" : "查看退件與覆核紀錄"} <ArrowRight aria-hidden="true" />
            </span>
            <span className="text-[.8125rem] text-ondark/90">{en ? "Names withheld · No emails sent" : "公司已匿名 · 未寄出信件"}</span>
          </div>
        </div>
      </a>
    </section>
  );
}
