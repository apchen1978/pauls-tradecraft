import { ArrowUpRight, Play } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";

const CHAPTER_ANCHORS = ["c0", "c1", "c2", "c3", "c4"];

// AI Lab entry: 2030+ Obsidian glassmorphism with clickable chapter Bento tiles
// and monospace technical keyword chips.
export default function AiLabEntry() {
  const { lang, t } = useLang();
  const a = t.aiLab;
  const deeperParts = String(a.deeper || "")
    .replace(/^深入一層：|^One level deeper:\s*/i, "")
    .split(/[、,]/)
    .map((s) => s.trim())
    .filter(Boolean);
  const deeperLabel = lang === "zh" ? "深入一層" : "One level deeper";

  return (
    <section id="ai-lab" aria-labelledby="ai-lab-heading" className="ai-lab-highlight scroll-mt-24 border-b border-line text-bone">
      <div className="mx-auto max-w-7xl px-5 py-12 md:px-6 md:py-16">
        <div className="ai-lab-panel hairline-gradient grid items-center gap-6 rounded-card border p-5 md:gap-8 md:p-7 lg:grid-cols-[0.86fr_1.14fr] lg:gap-9 lg:p-9">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-cyan md:text-sm">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-cyan" />
              {a.kicker}
            </p>
            <h2 id="ai-lab-heading" className="headline-metallic mt-3.5 max-w-[14ch] text-[2rem] font-semibold leading-[1.14] tracking-[-0.03em] md:text-[2.75rem]">
              {a.title}
            </h2>
            <p className="mt-3.5 max-w-[52ch] text-base leading-relaxed text-ondark md:text-[1.0625rem]">{a.lead}</p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={`/ai-lab/?lang=${lang}`}
                className="btn-gold-tech group inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-pine transition-all hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold active:scale-[0.98]"
              >
                <span>{a.cta}</span>
                <ArrowUpRight size={16} weight="bold" aria-hidden="true" className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
              <a
                href={`/prototype/ai-learning-story/?from=home&lang=${lang}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/55 bg-gold/10 px-5 py-2.5 text-sm font-semibold text-bone transition-colors hover:bg-gold/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
              >
                <Play size={14} weight="fill" aria-hidden="true" className="text-gold" />
                <span>{a.ctaStory}</span>
              </a>
            </div>
            <a href={`/ai-lab/?lang=${lang}#c18`} className="link-pill mt-3 flex min-h-11 w-fit items-center gap-2 text-sm font-medium text-ondark hover:text-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan">
              {a.dataDeskLink}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <a href={`/ai-lab/ai-orchestrator/?lang=${lang}`} className="link-pill mt-1 flex min-h-11 w-fit items-center gap-2 text-sm font-medium text-ondark hover:text-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan">
              {a.orchestratorLink}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <nav aria-label={a.creativeWorkLabel} className="mt-4 flex flex-wrap gap-2">
              <a href={`/gallery/?lang=${lang}`} className="rounded-full border border-cyan/35 bg-cyan/10 px-3.5 py-1.5 font-mono text-xs font-medium text-cyan transition-colors hover:border-cyan/60 hover:bg-cyan/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan">
                {a.galleryLink}
              </a>
              <a href={`/music-lounge/?lang=${lang}`} className="rounded-full border border-amber/35 bg-amber/10 px-3.5 py-1.5 font-mono text-xs font-medium text-gold transition-colors hover:border-amber/60 hover:bg-amber/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber">
                {a.musicLink}
              </a>
            </nav>
          </div>

          <figure className="ai-lab-art relative min-w-0 overflow-hidden rounded-card border border-white/15 bg-[#07090E] shadow-[0_20px_50px_-24px_rgba(0,0,0,0.85)]">
            <picture>
              <source media="(max-width: 640px)" srcSet="/gallery/assets/ai-lab-open-horizon-mobile.webp?v=1" />
              <img src="/gallery/assets/ai-lab-open-horizon.webp?v=1" width="1024" height="576" alt={a.artAlt} loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover sm:aspect-[16/9]" />
            </picture>
            <div aria-hidden="true" className="ai-lab-art-wash absolute inset-0" />
            <figcaption className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-t from-[#07090E]/95 via-[#07090E]/75 to-transparent px-4 pb-4 pt-12 text-sm font-medium text-bone md:px-6 md:pb-5">
              <span>{a.artCaption}</span>
              <span className="rounded-full border border-white/20 bg-[#07090E]/80 px-3 py-1 font-mono text-xs text-ondark backdrop-blur-md">{a.artCredit}</span>
            </figcaption>
          </figure>
        </div>

        {/* Clickable 01-05 Chapter Bento Strip */}
        <ol className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5" aria-label={a.topicsLabel}>
          {a.chapters.map((title, i) => {
            const anchor = CHAPTER_ANCHORS[i] || "c0";
            return (
              <li key={title} className="flex">
                <a
                  href={`/ai-lab/?lang=${lang}#${anchor}`}
                  className="group flex w-full flex-col justify-between gap-2.5 rounded-field border border-white/12 bg-[#0E131F]/80 px-4 py-3.5 text-sm leading-snug text-ondark backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan/45 hover:bg-[#131B2E]/90 hover:text-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
                >
                  <span className="flex items-center justify-between font-mono text-[11px] font-semibold text-amber">
                    <span>//{String(i + 1).padStart(2, "0")}</span>
                    <ArrowUpRight size={13} weight="bold" aria-hidden="true" className="text-cyan opacity-60 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </span>
                  <span>{title}</span>
                </a>
              </li>
            );
          })}
        </ol>

        {/* Company-level adoption: one light grows into a company, leaving memory underneath */}
        <section aria-labelledby="ai-lab-adopt-heading" className="ai-lab-adopt hairline-gradient mt-5 grid items-center gap-5 overflow-hidden rounded-card border border-gold/40 bg-[#0E131F]/80 p-4 backdrop-blur-md md:grid-cols-[0.9fr_1.1fr] md:gap-8 md:p-6">
          <div className="min-w-0">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-gold">{a.adoptKicker}</p>
            <h3 id="ai-lab-adopt-heading" className="mt-2.5 max-w-[22ch] text-[1.45rem] font-semibold leading-[1.25] tracking-[-0.02em] text-bone md:text-[1.75rem]">
              {a.adoptTitle}
            </h3>
            <p className="mt-3 max-w-[46ch] text-[0.95rem] leading-relaxed text-ondark">{a.adoptLead}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              <a
                href={`/ai-lab/?lang=${lang}#part3`}
                className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/60 bg-gold/10 px-5 py-2 text-sm font-semibold text-bone transition-colors hover:bg-gold/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
              >
                <span>{a.adoptCta}</span>
                <ArrowUpRight size={15} weight="bold" aria-hidden="true" className="text-gold transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
              <a
                href={`/ai-lab/orchestration/?lang=${lang}`}
                className="link-pill flex w-fit min-h-11 items-center text-sm font-medium text-ondark hover:text-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
              >
                {a.adoptRun}
              </a>
            </div>
          </div>
          <div className="m-0 min-w-0 overflow-hidden rounded-field border border-gold/25 bg-[#07090E]">
            <img src="/ai-lab/adoption-art.svg" width="1200" height="675" alt={a.adoptAlt} loading="lazy" decoding="async" className="block aspect-[16/9] w-full object-cover" />
          </div>
        </section>

        {/* Monospace Technical Topics Bar */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-ondark-meta">
          <span className="font-mono font-semibold uppercase tracking-wider text-cyan/80">{deeperLabel}</span>
          {deeperParts.map((topic) => (
            <span
              key={topic}
              className="rounded-pill border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-xs text-ondark"
            >
              {topic}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
