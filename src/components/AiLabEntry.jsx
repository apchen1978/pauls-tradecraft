import { ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";

const COPY = {
  zh: {
    title: "這份資料，可以交給 AI 嗎？",
    lead: "先選一份資料，判斷能不能給 AI。再寫一頁公司規則，換位同事試做，看看哪裡還要問主管。",
    try: "試一下資料台", proof: "看一次真實退件", lab: "走進 AI Lab", method: "看人機編排",
    team: "看團隊導入", caption: "AI Lab · 人機協作畫作",
  },
  en: {
    title: "Can I share this with AI?",
    lead: "Decide what AI can read, write a one-page company brief and let another rep test the rules.",
    try: "Try the data desk", proof: "See a real rejection", lab: "Explore AI Lab", method: "See the working method",
    team: "See team adoption", caption: "AI Lab · Human–AI artwork",
  },
};

export default function AiLabEntry() {
  const { lang, t } = useLang();
  const c = COPY[lang];
  const lab = `/ai-lab/?lang=${lang}`;
  return (
    <section id="ai-lab" aria-labelledby="ai-lab-heading" className="ai-lab-highlight scroll-mt-24 border-b border-line text-bone">
      <div className="mx-auto max-w-7xl px-5 py-12 md:px-6 md:py-16">
        <div className="ai-lab-panel hairline-gradient grid items-center gap-6 rounded-card border p-5 md:gap-8 md:p-7 lg:grid-cols-[0.86fr_1.14fr] lg:gap-9 lg:p-9">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.14em] text-cyan md:text-sm">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-cyan" />
              {t.aiLab.kicker}
            </p>
            <h2 id="ai-lab-heading" className="headline-metallic mt-3.5 text-balance max-w-[17ch] text-[2rem] font-semibold leading-[1.14] tracking-[-0.03em] md:text-[2.75rem]">{c.title}</h2>
            <p className="mt-3.5 max-w-[42ch] text-base leading-relaxed text-ondark md:text-[1.0625rem]">{c.lead}</p>
            <div data-lab-actions className="mt-5 flex flex-wrap items-center gap-2.5">
              <a href={`${lab}#c18`} className="btn-gold-tech inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-pine hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold">
                {c.try}<ArrowUpRight size={15} weight="bold" aria-hidden="true" />
              </a>
              <a href={`/ai-lab/orchestration/?lang=${lang}#orch-qa-title`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/55 px-4 py-2.5 text-sm font-semibold text-bone hover:bg-gold/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold">
                {c.proof}<ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 text-sm text-ondark">
              <a className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-bone" href={lab}>{c.lab}</a>
              <a className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-bone" href={`${lab}#company-context-kit`}>{lang === "zh" ? "帶走公司範本" : "Get the team brief"}</a>
              <a className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-bone" href={`/ai-lab/ai-orchestrator/?lang=${lang}`}>{c.method}</a>
              <a className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-bone" href={`${lab}#part3`}>{c.team}</a>
            </div>
          </div>
          <figure className="ai-lab-art relative min-w-0 overflow-hidden rounded-card border border-white/15 bg-[#07090E]">
            <picture>
              <source media="(max-width: 640px)" srcSet="/gallery/assets/ai-lab-open-horizon-mobile.webp?v=1" />
              <img src="/gallery/assets/ai-lab-open-horizon.webp?v=1" width="1024" height="576" alt={t.aiLab.artAlt} loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover sm:aspect-[16/9]" />
            </picture>
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#07090E]/95 to-transparent px-4 pb-3 pt-8 text-xs font-medium text-bone">{c.caption}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
