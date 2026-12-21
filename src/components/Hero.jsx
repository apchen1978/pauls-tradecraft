import WorkAction from "./WorkAction.jsx";
import { ArrowDown, ArrowRight, ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { featuredWorks } from "../data/works.js";
import { withDemoLang } from "../demoLinks.js";
import TradeCompass from "./TradeCompass.jsx";
import "./Hero.css";

const ENGLISH_URL = "https://apchen1978.github.io/well-said/codex/negotiation.html";
const HERO_ART = { "overseas-lead-discovery": "lead", "commercial-decision-desk": "decision", "trade-profit-navigator": "profit", "supplier-scorecard": "supplier" };

export default function Hero() {
  const { lang, t } = useLang();
  const h = t.hero;
  const split = h.headline.indexOf(lang === "en" ? "." : "，") + 1;

  return (
    <section id="top" lang={lang === "en" ? "en" : "zh-Hant"} className="portfolio-hero relative isolate overflow-hidden">
      <div aria-hidden className="hero-aurora" />
      <div className="portfolio-stage relative mx-auto max-w-7xl px-4 md:px-6">
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <picture>
            <source media="(min-width: 769px)" srcSet="/images/hero-starport.webp" type="image/webp" />
            <img
              src="/images/hero-starport-mobile.webp"
              alt=""
              width={1536}
              height={1024}
              className="hero-starport"
              fetchPriority="high"
              decoding="async"
            />
          </picture>
          <TradeCompass />
        </div>
        <div className="portfolio-story relative">
          <p className="hero-native" lang="en">AI-native <span aria-hidden>/</span> International Sales</p>
          <h1 className="headline-metallic">
            {h.headline.slice(0, split)}
            <span>{h.headline.slice(split)}</span>
          </h1>
          <div className="hero-experience">
            <strong>{h.byline}</strong>
            <span>{h.experience}</span>
            <span>{h.education}</span>
          </div>
          <p className="portfolio-intro">{h.sub}</p>
          <p className="mt-4 font-semibold text-gold md:text-lg">
            {lang === "en" ? "Eight companies passed the checks. Why keep just six?" : "八家通過查核，為什麼只留六家？"}
          </p>
          <div className="hero-brief">
            <a className="hero-start" href={`/ai-lab/orchestration/?lang=${lang}#orch-cards-title`}>
              {lang === "en" ? "See where AI got it wrong" : "看 AI 找客戶時錯在哪"} <ArrowUpRight size={17} aria-hidden />
            </a>
            <a className="hero-proof" href="#trade-radar">
              {lang === "en" ? "Try TradeRadar" : "體驗海外市場開拓"} <ArrowDown size={15} aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function BusinessShelf() {
  const { lang, t } = useLang();
  const h = t.hero;
  return (
    <div className="portfolio-hero relative isolate overflow-hidden" lang={lang === "en" ? "en" : "zh-Hant"}>
      <div className="relative mx-auto max-w-7xl px-4 md:px-6">
        <div>
          <div className="portfolio-shelf-heading">
            <a id="hero-works-label" href="#works">{lang === "en" ? "Featured work" : "精選作品"}<ArrowDown size={14} aria-hidden /></a>
            <p className="hero-shelf-tags hidden min-[360px]:flex">
              <a className="inline-flex" href={`/?lang=${lang}&view=lab`}><span>{h.moreAiLab}</span></a>
              <a className="inline-flex" href={ENGLISH_URL} target="_blank" rel="noopener noreferrer">
                <span>
                  {lang === "en" && <i className="not-italic min-[390px]:hidden">English</i>}
                  <i className={lang === "en" ? "not-italic hidden min-[390px]:inline min-[600px]:hidden" : "not-italic min-[600px]:hidden"}>{h.moreEnglishShort}</i>
                  <i className="not-italic hidden min-[600px]:inline">{h.moreEnglish}</i>
                </span>
                <ArrowUpRight size={13} aria-hidden />
              </a>
            </p>
          </div>
        </div>
      </div>
      <div className="portfolio-shelf relative mx-auto max-w-7xl px-4 md:px-6">
        <div data-testid="hero-works">
          <ol aria-label={h.worksLabel} className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-4 md:gap-4 md:overflow-visible md:pb-0">
            {featuredWorks.map((work, index) => {
              const copy = work[lang] || work.zh;
              const href = work.casePage?.href ? `${work.casePage.href}?lang=${lang}` : withDemoLang(work.link, lang);
              const external = !work.casePage?.href && work.linkType !== "internal";
              return (
                <li key={work.id} className="w-[74%] max-w-[22rem] shrink-0 snap-start md:w-auto md:max-w-none md:shrink">
                  <a
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="glass-card hero-work-card work-link flex h-full flex-col overflow-hidden rounded-card"
                  >
                    {HERO_ART[work.id] && (
                      <div className="hero-work-media relative overflow-hidden border-b border-white/[0.08] bg-[#0B101B]">
                        <img
                          src={`/images/cover-biz-${HERO_ART[work.id]}-800.webp`}
                          srcSet={`/images/cover-biz-${HERO_ART[work.id]}-800.webp 800w, /images/cover-biz-${HERO_ART[work.id]}.webp 1200w`}
                          sizes="(min-width: 768px) 25vw, 74vw"
                          width="800"
                          height="356"
                          alt=""
                          decoding="async"
                          className="hero-work-img aspect-[9/4] w-full object-cover object-center"
                        />
                        <span aria-hidden="true" className="hero-work-index">0{index + 1}</span>
                      </div>
                    )}
                    <WorkAction cover external={external}>
                      <span className="text-gold">{copy.title}</span>
                    </WorkAction>
                  </a>
                </li>
              );
            })}
          </ol>
          <div className="portfolio-note">
            <p>{h.worksNote}</p>
            <p aria-hidden="true" className="flex items-center gap-1 md:hidden">{h.worksSwipeShort}<ArrowRight size={14} /></p>
            <p className="sr-only md:hidden">{h.worksSwipe}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
