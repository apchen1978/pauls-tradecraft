import WorkAction from "./WorkAction.jsx";
import { ArrowDown, ArrowRight, ArrowUpRight, FilePdf } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { featuredWorks } from "../data/works.js";
import { withDemoLang } from "../demoLinks.js";
import { onePagerUrl } from "../data/onePager.js";
import { openGarageThenScroll } from "../sectionLinks.js";
import TradeCompass from "./TradeCompass.jsx";
import TradeRadarFeature from "./TradeRadarFeature.jsx";
import "./Hero.css";

const ENGLISH_URL = "https://apchen1978.github.io/well-said/codex/";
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
          <p className="hero-native" lang="en">AI-native</p>
          <h1 className="headline-metallic">
            {h.headline.slice(0, split)}
            <span>{h.headline.slice(split)}</span>
          </h1>
          <p className="portfolio-intro">{h.sub}</p>
          <p className="portfolio-byline">
            <span aria-hidden className="hero-gem" />
            {h.byline}
          </p>
          <p className="portfolio-bio md:hidden">{h.credentialsLine}</p>
          <ul className="portfolio-credentials hidden md:grid">
            {h.credentials.map((c) => (
              <li key={c.value}>
                <strong>{c.value}</strong>
                {c.label}
              </li>
            ))}
          </ul>
          <div className="hero-brief">
            <a className="hero-start" href={`/prototype/trade-radar/?lang=${lang}&case=day`}>
              {lang === "en" ? "Brief an AI rep" : "帶 AI 處理一封索樣信"} <ArrowRight size={17} aria-hidden />
            </a>
            <a className="hero-proof" href={`/ai-lab/orchestration/?lang=${lang}#orch-qa-title`}>
              {lang === "en" ? "See a rejected claim" : "看一次真實退件"} <ArrowUpRight size={15} aria-hidden />
            </a>
          </div>
          <p className="hero-disclosure">
            {lang === "en" ? "TradeRadar · Scripted demo with synthetic data. Outcomes unverified." : "TradeRadar · 合成資料與預寫對話 · 示範／成效未驗證"}
          </p>
          <div className="portfolio-actions">
            <div className="portfolio-zones grid grid-cols-3">
              <a href="#selected-works" className="hero-zone-action hero-zone-action--business">
                {h.ctaWorks}
                <ArrowDown size={16} aria-hidden />
              </a>
              <a href="#showcase" className="hero-zone-action hero-zone-action--immersive">
                {h.ctaPrimary}
                <ArrowDown size={16} aria-hidden />
              </a>
              <a href={withDemoLang("/gallery/#shanghai-slowly", lang)} className="hero-zone-action hero-zone-action--arts">
                {h.ctaGallery}
                <ArrowUpRight size={16} aria-hidden />
              </a>
            </div>
            <a href={onePagerUrl(lang)} target="_blank" rel="noopener noreferrer" className="hero-onepager-action hidden md:inline-flex">
              <FilePdf size={18} aria-hidden />
              {h.ctaOnePager}
            </a>
          </div>
        </div>
      </div>

      <div className="relative mx-auto max-w-7xl px-4 md:px-6">
        <div>
          <div className="portfolio-shelf-heading">
            <a id="hero-works-label" href="#works">{lang === "en" ? "Featured work" : "精選作品"}<ArrowDown size={14} aria-hidden /></a>
            <p className="hero-shelf-tags hidden min-[360px]:flex">
              <a className="inline-flex" href="#ai-lab"><span>{h.moreAiLab}</span></a>
              <a className="inline-flex" href={ENGLISH_URL} target="_blank" rel="noopener noreferrer">
                <span>
                  {lang === "en" && <i className="not-italic min-[390px]:hidden">English</i>}
                  <i className={lang === "en" ? "not-italic hidden min-[390px]:inline min-[600px]:hidden" : "not-italic min-[600px]:hidden"}>{h.moreEnglishShort}</i>
                  <i className="not-italic hidden min-[600px]:inline">{h.moreEnglish}</i>
                </span>
                <ArrowUpRight size={13} aria-hidden />
              </a>
              <a href="#garage" onClick={() => openGarageThenScroll()} className={lang === "en" ? "hidden min-[720px]:inline-flex" : "hidden min-[640px]:inline-flex"}><span>{h.moreGarage}</span></a>
              <a href={lang === "en" ? "/mg-mini-demo/?lang=en" : "/mg-mini-demo/"} className={lang === "en" ? "hidden min-[900px]:inline-flex" : "hidden min-[760px]:inline-flex"}><span>{h.moreMgPet}</span></a>
              <a href="#everyday-workshop" className={lang === "en" ? "hidden min-[480px]:inline-flex" : "hidden min-[520px]:inline-flex"}><span>{h.moreWorkshop}</span></a>
            </p>
          </div>
        </div>
      </div>
      <div id="selected-works" className="relative scroll-mt-24">
        <TradeRadarFeature />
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
    </section>
  );
}
