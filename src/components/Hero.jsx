import { Fragment } from "react";
import { ArrowUpRight, FilePdf } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { featuredWorks } from "../data/works.js";
import { withDemoLang } from "../demoLinks.js";

const ENGLISH_URL = "https://apchen1978.github.io/well-said/codex/";
import { onePagerUrl } from "../data/onePager.js";
import { openGarageThenScroll } from "../sectionLinks.js";

// Phones: keep each comma-separated clause on one line, so a line breaks after the comma instead of
// splitting a phrase ("值得／遇到對的買家") or stranding two words ("with you."). md and up are unchanged.
function Clauses({ text, always = false }) {
  const chunks = [...String(text ?? "").matchAll(/([^，,]+[，,]?)(\s*)/g)];
  if (chunks.length < 2) return text;
  return chunks.map(([, clause, gap], i) => (
    <Fragment key={i}>
      <span className={always ? "inline-block" : "max-md:inline-block"}>{clause}</span>
      {gap}
    </Fragment>
  ));
}

// Paul 2026-10-17: the dark hero with stats and long text felt heavy on phones. The hero is now light (bone),
// keeps one claim and shows the four commercial works; the interactive
// works follow right below it (see BelowFold). Paul 2026-10-30: the two buttons duplicated the work cards and the
// nav's contact link on phones, so like the credentials line they show from md up only.
// Word-free paintings share one responsive pair in both languages.
const HERO_ART = { "overseas-lead-discovery": "lead", "commercial-decision-desk": "decision", "trade-profit-navigator": "profit", "supplier-scorecard": "supplier" };

export default function Hero() {
  const { lang, t } = useLang();
  const h = t.hero;
  const headlineClass = lang === "en"
    ? "text-[1.45rem] leading-[1.18] sm:text-[1.7rem] md:text-[2.1rem] md:leading-[1.12] xl:text-[2.6rem] xl:leading-[1.08]"
    : "text-[clamp(1.5rem,5.5vw,1.8rem)] leading-[1.24] md:text-[2.45rem] md:leading-[1.18] lg:text-[2.75rem] xl:text-[3.1rem]";

  // Phones omit the portrait so the interactive work begins sooner. Desktop keeps
  // the existing portrait framed inside the upper editorial stage so it never collides
  // with the commercial work cards or tag row below.
  return (
    <section id="top" className="relative isolate overflow-hidden border-b border-line bg-bone text-ink">
      <div aria-hidden className="hero-aurora" />
      <div aria-hidden className="hero-grid-veil pointer-events-none absolute inset-0" />

      {/* Upper Editorial Stage: full-bleed portrait right + copy inside max-w-7xl left */}
      <div className="relative isolate overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <picture className="hidden md:block">
            <source media="(min-width: 769px)" srcSet="/images/paul-art.webp" type="image/webp" />
            <img
              src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="
              alt=""
              width={1}
              height={1}
              className="hero-portrait-mask absolute inset-y-0 left-auto right-0 h-full w-[54%] object-cover object-[58%_15%] opacity-90 lg:w-[50%]"
              fetchPriority="high"
              decoding="sync"
            />
          </picture>
          {/* Soft radial rim behind the upper right portrait */}
          <div className="absolute right-[6%] -top-10 hidden h-[22rem] w-[26rem] rounded-full bg-cyan/10 blur-3xl md:block" />
          <div className="absolute bottom-0 right-[20%] hidden h-[14rem] w-[20rem] rounded-full bg-amber/10 blur-3xl md:block" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-2 pt-4 md:px-6 md:pb-8 md:pt-8 lg:pb-10 lg:pt-10">
          <div className="min-w-0 max-w-2xl md:max-w-[58%] lg:max-w-[55%]">
            <p className="inline-flex items-center gap-2.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-cyan md:text-[0.8125rem]">
              <span aria-hidden className="hero-gem size-2 rounded-full bg-cyan" />
              {h.kicker}
            </p>
            <h1 className={`headline-metallic mt-2.5 max-w-2xl font-semibold tracking-[-0.04em] md:mt-4 ${headlineClass}`}>
              <Clauses text={h.headline} always />
            </h1>
            <p className="mt-2.5 max-w-[54ch] text-base leading-[1.6] text-ondark md:mt-4 md:text-[1.0625rem]">
              <span className="block text-[0.9375rem] font-semibold text-bone md:text-[1.0625rem]">{h.byline}</span>
              {h.sub}
            </p>
            <p className="mt-2 text-[0.8125rem] leading-snug text-moss md:hidden">{h.credentialsLine}</p>

            {/* Mobile 3-up zone pills (keeps 1-row, >=44px touch target invariant) */}
            <div className="mt-3.5 grid grid-cols-3 gap-2 md:hidden">
              <a
                href="#selected-works"
                className="hero-zone-action hero-zone-action--business"
              >
                <span>{h.ctaWorksMobile || h.ctaWorks}</span>
              </a>
              <a
                href="#showcase"
                className="link-pill hero-zone-action hero-zone-action--immersive"
              >
                <span>{lang === "en" ? "Immersive" : h.ctaPrimary}</span>
              </a>
              <a
                href={withDemoLang("/gallery/#shanghai-slowly", lang)}
                className="link-pill hero-zone-action hero-zone-action--arts"
              >
                <span>{h.ctaGallery}</span>
              </a>
            </div>

            {/* Desktop architectural 3-column credential strip (zero ragged line wraps) */}
            <ul className="mt-5 hidden max-w-[40rem] grid-cols-3 gap-5 border-t border-white/[0.1] pt-4 text-sm leading-snug text-ondark md:grid">
              {h.credentials.map((c) => (
                <li key={c.value} className="min-w-0">
                  <span className="block font-mono text-[0.8125rem] font-semibold tracking-wide text-cyan">{c.value}</span>
                  <span className="mt-0.5 block text-[0.8125rem] leading-snug text-ondark/90">{c.label}</span>
                </li>
              ))}
            </ul>

            {/* Desktop refined CTA cluster */}
            <div className="mt-5 hidden flex-wrap items-center gap-2.5 md:flex lg:mt-6">
              <a
                href="#selected-works"
                className="hero-zone-action hero-zone-action--business"
              >
                {h.ctaWorks}
              </a>
              <a
                href="#showcase"
                className="link-pill hero-zone-action hero-zone-action--immersive"
              >
                {h.ctaPrimary}
              </a>
              <a
                href={withDemoLang("/gallery/#shanghai-slowly", lang)}
                className="link-pill hero-zone-action hero-zone-action--arts"
              >
                {h.ctaGallery}
              </a>
              <a
                href={onePagerUrl(lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="link-pill hero-onepager-action gap-1.5 text-sm font-semibold text-ondark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
              >
                <FilePdf size={16} weight="bold" aria-hidden="true" className="shrink-0 text-cyan" />
                {h.ctaOnePager}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Lower Commercial Shelf: cleanly separated below the upper portrait stage */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-4 md:px-6 md:pb-10 lg:pb-12">
        <div
          className="relative mt-2 w-full border-t border-white/[0.08] pt-3.5 md:mt-0 md:pt-5"
          data-testid="hero-works"
        >
          <a id="hero-works-label" href="#works" className="-mt-3.5 flex min-h-11 w-fit items-center font-mono text-xs font-semibold uppercase tracking-[0.14em] text-ondark/85 underline underline-offset-4 hover:text-cyan">{h.worksLabel}</a>
          <ol aria-labelledby="hero-works-label" className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-4 md:gap-4 md:overflow-visible md:pb-0">
            {featuredWorks.map((work, idx) => {
              const copy = work[lang] || work.zh;
              const href = work.casePage?.href || withDemoLang(work.link, lang);
              const external = !work.casePage?.href && work.linkType !== "internal";
              const indexCode = String(idx + 1).padStart(2, "0");
              return (
                <li key={work.id} className="w-[74%] max-w-[22rem] shrink-0 snap-start md:w-auto md:max-w-none md:shrink">
                  <a
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="glass-card hero-work-card hairline-gradient group relative flex h-full flex-col items-stretch overflow-hidden rounded-card transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-20px_rgba(56,189,248,0.28)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cyan"
                  >
                    {HERO_ART[work.id] && (
                      <div className="relative overflow-hidden border-b border-white/[0.08] bg-[#0B101B]">
                        <img
                          src={`/images/cover-biz-${HERO_ART[work.id]}-800.webp`}
                          srcSet={`/images/cover-biz-${HERO_ART[work.id]}-800.webp 800w, /images/cover-biz-${HERO_ART[work.id]}.webp 1200w`}
                          sizes="(min-width: 768px) 25vw, 74vw"
                          width="800"
                          height="356"
                          alt=""
                          decoding="async"
                          className="aspect-[9/4] w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03] md:aspect-[16/9]"
                        />
                        {/* Soft vignette merges warm painted covers into obsidian glass */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B101B] via-[#0B101B]/15 to-[#07090E]/20"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute left-2.5 top-2.5 rounded-full border border-white/15 bg-[#07090E]/75 px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-ondark backdrop-blur-md"
                        >
                          {indexCode}
                        </div>
                      </div>
                    )}
                    <span className="flex min-w-0 flex-1 flex-col px-3.5 pb-3.5 pt-2.5 md:px-4.5 md:pb-4.5 md:pt-3">
                      <span className="block text-base font-semibold leading-snug text-gold md:text-[1.0625rem]">{copy.title}</span>
                      <span className="mt-1 block text-sm leading-snug text-ondark/90 md:mt-1.5 md:leading-relaxed"><Clauses text={work.decisionQuestion?.[lang]} /></span>
                    </span>
                    <ArrowUpRight size={22} weight="bold" aria-hidden="true" className="absolute right-2.5 top-2.5 rounded-full border border-white/20 bg-[#07090E]/80 p-1 text-cyan backdrop-blur-md transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:border-cyan/60 group-hover:bg-cyan group-hover:text-obsidian md:right-3 md:top-3" />
                  </a>
                </li>
              );
            })}
          </ol>
          {/* Sits after the cards in the source (so the cards stay the first links of this block) and is placed
              on the label row, top right, so it costs no height. */}
          <p className="hero-shelf-tags absolute right-0 top-[11px] flex items-center gap-1 whitespace-nowrap max-[359px]:hidden min-[480px]:gap-1.5 md:top-[17px]">
            <a href={ENGLISH_URL} target="_blank" rel="noopener noreferrer" className="-my-3 inline-block rounded-full py-3 group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-teal-300"><span className="block rounded-full border border-teal-300/30 bg-[#0B101B]/80 px-2 py-0.5 font-mono text-xs font-medium leading-snug text-teal-200 backdrop-blur-sm transition-colors group-hover:border-teal-300/60 group-hover:bg-teal-300/15 min-[480px]:px-2.5"><i className={`not-italic ${lang === "en" ? "min-[390px]:hidden" : "min-[600px]:hidden"}`}>{lang === "en" ? "English" : h.moreEnglishShort}</i>{lang === "en" ? <i className="not-italic hidden min-[390px]:inline min-[600px]:hidden">{h.moreEnglishShort}</i> : null}<i className="not-italic hidden min-[600px]:inline">{h.moreEnglish}</i></span></a>
            <a href="#ai-lab" className={`-my-3 rounded-full py-3 group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-cyan ${lang === "en" ? "hidden min-[560px]:inline-block" : "hidden min-[388px]:inline-block"}`}><span className="block rounded-full border border-cyan/30 bg-[#0B101B]/80 px-2 py-0.5 font-mono text-xs font-medium leading-snug text-cyan backdrop-blur-sm transition-colors group-hover:border-cyan/60 group-hover:bg-cyan/15 min-[480px]:px-2.5">{h.moreAiLab}</span></a>
            <a href="#garage" onClick={() => openGarageThenScroll()} className={`-my-3 rounded-full py-3 group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-amber ${lang === "en" ? "hidden min-[720px]:inline-block" : "hidden min-[640px]:inline-block"}`}><span className="block rounded-full border border-amber/35 bg-[#0B101B]/80 px-2 py-0.5 font-mono text-xs font-medium leading-snug text-gold/95 backdrop-blur-sm transition-colors group-hover:border-amber/65 group-hover:bg-amber/15 min-[480px]:px-2.5">{h.moreGarage}</span></a>
            <a href="#gaming-world" className="-my-3 inline-block rounded-full py-3 group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-violet-300"><span className="block rounded-full border border-violet-400/35 bg-[#0B101B]/80 px-2 py-0.5 font-mono text-xs font-medium leading-snug text-violet-200 backdrop-blur-sm transition-colors group-hover:border-violet-400/65 group-hover:bg-violet-400/15 min-[480px]:px-2.5">{h.moreGames}</span></a>
            <a href="#everyday-workshop" className={`-my-3 rounded-full py-3 group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#F5A38C] ${lang === "en" ? "hidden min-[480px]:inline-block" : "hidden min-[520px]:inline-block"}`}><span className="block rounded-full border border-[#F08A6E]/35 bg-[#0B101B]/80 px-2 py-0.5 font-mono text-xs font-medium leading-snug text-[#F5A38C] backdrop-blur-sm transition-colors group-hover:border-[#F08A6E]/65 group-hover:bg-[#F08A6E]/15 min-[480px]:px-2.5">{h.moreWorkshop}</span></a>
          </p>
          {/* The swipe hint is a small pill on the first card's corner, so it costs no height (the first screen has a budget);
              the full sentence stays for screen readers. */}
          <p aria-hidden="true" className="pointer-events-none absolute right-2 top-[7.5rem] rounded-full border border-cyan/35 bg-[#07090E]/90 px-2.5 py-1 text-[11px] font-medium leading-none text-cyan shadow-md backdrop-blur-md md:hidden">{h.worksSwipeShort} ›</p>
          <p className="sr-only md:hidden">{h.worksSwipe}</p>
          <p className="mt-3 text-xs leading-relaxed text-moss">{h.worksNote}</p>
        </div>
      </div>
    </section>
  );
}
