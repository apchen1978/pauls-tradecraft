import { Fragment } from "react";
import { ArrowUpRight, MusicNotes, PaintBrush } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { works } from "../data/works.js";
import { withDemoLang } from "../demoLinks.js";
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
// keeps one claim and shows the three most important commercial works; the interactive
// works follow right below it (see BelowFold). Paul 2026-10-30: the two buttons duplicated the work cards and the
// nav's contact link on phones, so like the credentials line they show from md up only.
const HERO_WORKS = ["overseas-lead-discovery", "commercial-decision-desk", "trade-profit-navigator"];
// Small cover for each of the three works (hero-thumb-<key>-<lang>.webp, 640 px, and a 320 px copy for phones).
const HERO_THUMB = { "overseas-lead-discovery": "lead", "commercial-decision-desk": "cdd", "trade-profit-navigator": "tpn" };

export default function Hero() {
  const { lang, t } = useLang();
  const h = t.hero;
  const picks = HERO_WORKS.map((id) => works.find((work) => work.id === id)).filter(Boolean);
  const headlineClass = lang === "en"
    ? "text-[1.45rem] leading-[1.18] sm:text-[1.7rem] md:text-[2.1rem] md:leading-[1.12] xl:text-[2.6rem] xl:leading-[1.08]"
    : "text-[clamp(1.5rem,5.5vw,1.8rem)] leading-[1.24] md:text-[2.45rem] md:leading-[1.18] lg:text-[2.75rem] xl:text-[3.1rem]";

  // Phones omit the portrait so the interactive work begins sooner. Desktop keeps
  // the existing portrait; the 1×1 data fallback prevents a mobile image request.
  return (
    <section id="top" className="relative isolate overflow-hidden bg-bone text-ink border-b border-line">
      <div aria-hidden className="hero-aurora" />
      <div aria-hidden className="absolute inset-0">
        <picture className="hidden md:block">
          <source media="(min-width: 769px)" srcSet="/images/paul-art.webp" type="image/webp" />
          <img
            src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="
            alt=""
            width={1}
            height={1}
            className="absolute inset-x-0 top-0 h-[14rem] w-full object-cover object-[55%_18%] opacity-75 md:inset-y-0 md:left-auto md:right-0 md:h-full md:w-[50%] md:object-[62%_22%] md:opacity-85 md:[mask-image:linear-gradient(to_right,transparent_0%,black_38%,black_100%)] md:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_38%,black_100%)]"
            fetchPriority="high"
            decoding="sync"
          />
        </picture>
        {/* Bottom vignette blends portrait seamlessly into Obsidian Dark #07090E */}
        <div className="absolute inset-x-0 bottom-0 hidden h-[50%] bg-[linear-gradient(180deg,rgb(7_9_14/0)_0%,var(--color-obsidian)_75%)] md:block" />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-[25%] h-[22rem] w-[22rem] rounded-full bg-cyan/15 blur-3xl" />
        <div className="absolute right-[15%] top-[10%] h-[18rem] w-[18rem] rounded-full bg-amber/10 blur-3xl" />
      </div>

      <div className="relative mx-auto grid max-w-7xl gap-4 px-4 pb-3 pt-4 md:gap-8 md:px-6 md:pb-12 md:pt-12 lg:gap-9 lg:pb-14 lg:pt-14">
        <div className="relative z-10 min-w-0 max-w-2xl md:max-w-[54%]">
          <p className="inline-flex items-center gap-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-cyan md:text-sm">
            <span aria-hidden className="hero-gem size-2 rounded-full bg-cyan" />
            {h.kicker}
          </p>
          <h1 className={`headline-metallic mt-2.5 max-w-2xl font-semibold tracking-[-0.04em] md:mt-4 ${headlineClass}`}>
            <Clauses text={h.headline} always />
          </h1>
          <p className="mt-3 max-w-[58ch] text-base leading-[1.6] text-ondark md:mt-4 md:text-[1.0625rem]">
            <Clauses text={h.sub} />
          </p>
          <p className="mt-2 text-[0.8125rem] leading-snug text-moss md:hidden">{h.credentialsLine}</p>
          <div className="mt-4 grid grid-cols-2 gap-2 md:hidden">
            <a
              href="#works"
              className="btn-primary-tech flex min-h-[44px] items-center justify-center gap-1.5 rounded-field bg-cyan px-3 py-2.5 text-center text-sm font-semibold text-[#07090E] transition-[transform,filter] hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cyan active:scale-[0.98]"
            >
              <span>{h.ctaWorksMobile || h.ctaWorks}</span>
              <ArrowUpRight size={16} weight="bold" aria-hidden="true" className="shrink-0" />
            </a>
            <a
              href="#showcase"
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-field border border-gold/60 bg-amber/10 px-3 py-2.5 text-center text-sm font-semibold text-gold transition-[transform,filter] hover:bg-amber/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold active:scale-[0.98]"
            >
              <span>{lang === "en" ? "Immersive" : h.ctaPrimary}</span>
              <ArrowUpRight size={16} weight="bold" aria-hidden="true" className="shrink-0" />
            </a>
            <a
              href={withDemoLang("/gallery/", lang)}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-field border border-white/20 bg-white/[0.04] px-3 py-2.5 text-center text-sm font-semibold text-ink transition-[transform,filter] hover:border-cyan/50 hover:bg-white/[0.08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <PaintBrush size={16} weight="bold" aria-hidden="true" className="shrink-0" />
              <span>{h.ctaGallery}</span>
            </a>
            <a
              href={withDemoLang("/music-lounge/", lang)}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-field border border-white/20 bg-white/[0.04] px-3 py-2.5 text-center text-sm font-semibold text-ink transition-[transform,filter] hover:border-cyan/50 hover:bg-white/[0.08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <MusicNotes size={16} weight="bold" aria-hidden="true" className="shrink-0" />
              <span>{h.ctaMusic}</span>
            </a>
          </div>
          <ul className="mt-4 hidden flex-wrap gap-x-5 gap-y-1 text-sm leading-[1.5] text-ondark md:flex">
            {h.credentials.map((c) => (
              <li key={c.value} className="whitespace-nowrap">
                <span className="font-mono font-semibold text-cyan">{c.value}</span> {c.label}
              </li>
            ))}
          </ul>
          <div className="mt-6 hidden flex-wrap items-center gap-3 md:flex">
            <a
              href="#works"
              className="btn-primary-tech rounded-field bg-cyan px-6 py-3.5 text-center text-sm font-semibold text-[#07090E] transition-all hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cyan active:scale-[0.98]"
            >
              {h.ctaWorks}
            </a>
            <a
              href="#showcase"
              className="rounded-field border border-gold/55 bg-amber/10 px-5 py-3.5 text-center text-sm font-semibold text-gold backdrop-blur-md transition-all hover:border-gold hover:bg-amber/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold active:scale-[0.98]"
            >
              {h.ctaPrimary}
            </a>
            <a
              href={withDemoLang("/gallery/", lang)}
              className="rounded-field border border-white/20 bg-white/[0.04] px-5 py-3.5 text-center text-sm font-semibold text-ink backdrop-blur-md transition-all hover:border-cyan/50 hover:bg-white/[0.08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cyan active:scale-[0.98] inline-flex items-center gap-2"
            >
              <PaintBrush size={16} weight="bold" aria-hidden="true" className="shrink-0" />
              {h.ctaGallery}
            </a>
            <a
              href={withDemoLang("/music-lounge/", lang)}
              className="rounded-field border border-white/20 bg-white/[0.04] px-5 py-3.5 text-center text-sm font-semibold text-ink backdrop-blur-md transition-all hover:border-cyan/50 hover:bg-white/[0.08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cyan active:scale-[0.98] inline-flex items-center gap-2"
            >
              <MusicNotes size={16} weight="bold" aria-hidden="true" className="shrink-0" />
              {h.ctaMusic}
            </a>
          </div>
        </div>

        <div
          className="relative z-10 w-full"
          data-testid="hero-works"
        >
          <p id="hero-works-label" className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-moss">{h.worksLabel}</p>
          <ol aria-labelledby="hero-works-label" className="mt-2 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mt-3 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:pb-0">
            {picks.map((work) => {
              const copy = work[lang] || work.zh;
              const href = work.casePage?.href || withDemoLang(work.link, lang);
              const external = !work.casePage?.href;
              return (
                <li key={work.id} className="w-[74%] max-w-[22rem] shrink-0 snap-start md:w-auto md:max-w-none md:shrink">
                  <a
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="glass-card hairline-gradient group relative flex h-full flex-col items-stretch overflow-hidden rounded-card transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_44px_-18px_rgba(56,189,248,0.28)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cyan"
                  >
                    {HERO_THUMB[work.id] && (
                      <div className="relative p-2 pb-0">
                        <div className="relative overflow-hidden rounded-[8px] border border-white/10">
                          <img
                            src={`/images/hero-thumb-${HERO_THUMB[work.id]}-${lang}-320.webp`}
                            srcSet={`/images/hero-thumb-${HERO_THUMB[work.id]}-${lang}-320.webp 320w, /images/hero-thumb-${HERO_THUMB[work.id]}-${lang}.webp 640w`}
                            sizes="(min-width: 768px) 33vw, 74vw"
                            width="640"
                            height="400"
                            alt=""
                            decoding="async"
                            className="aspect-[9/4] w-full object-cover object-top brightness-[0.92] md:aspect-[2/1] transition-all duration-300 group-hover:scale-[1.02] group-hover:brightness-100"
                          />
                          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0E131F]/80 to-transparent" />
                        </div>
                      </div>
                    )}
                    <span className="min-w-0 flex-1 px-3 py-2.5 md:px-5 md:py-4">
                      <span className="block text-base font-semibold leading-snug text-gold md:text-lg">{copy.title}</span>
                      <span className="mt-0.5 block text-sm leading-snug text-moss md:mt-1 md:leading-relaxed"><Clauses text={work.decisionQuestion?.[lang]} /></span>
                    </span>
                    <ArrowUpRight size={20} weight="bold" aria-hidden="true" className="absolute right-2.5 top-2.5 rounded-full border border-white/20 bg-[#07090E]/85 p-1 text-cyan backdrop-blur-sm transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 md:right-3 md:top-3" />
                  </a>
                </li>
              );
            })}
          </ol>
          {/* Sits after the cards in the source (so the cards stay the first links of this block) and is placed
              on the label row, top right, so it costs no height. */}
          <p className="absolute -top-[3px] right-0 flex items-center gap-1.5 whitespace-nowrap max-[359px]:hidden">
            <a href="#ai-lab" className="-my-3 inline-block py-3 group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-cyan rounded-full"><span className="block rounded-full border border-cyan/40 bg-cyan/15 px-2.5 py-0.5 font-mono text-xs font-semibold leading-snug text-cyan transition-colors group-hover:bg-cyan/25">{h.moreAiLab}</span></a>
            <a href="#garage" onClick={() => openGarageThenScroll()} className="-my-3 inline-block py-3 group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-amber rounded-full"><span className="block rounded-full border border-amber/40 bg-amber/15 px-2.5 py-0.5 font-mono text-xs font-semibold leading-snug text-gold transition-colors group-hover:bg-amber/25">{h.moreGarage}</span></a>
          </p>
          {/* The swipe hint is a small pill on the first card's corner, so it costs no height (the first screen has a budget);
              the full sentence stays for screen readers. */}
          <p aria-hidden="true" className="pointer-events-none absolute right-1 top-[3.4rem] rounded-full border border-white/25 bg-[#07090E]/85 px-2.5 py-1 text-[11px] font-medium leading-none text-cyan backdrop-blur-sm md:hidden">{h.worksSwipeShort} ›</p>
          <p className="sr-only md:hidden">{h.worksSwipe}</p>
          <p className="mt-3 text-xs leading-relaxed text-moss">{h.worksNote}</p>
        </div>
      </div>
    </section>
  );
}
