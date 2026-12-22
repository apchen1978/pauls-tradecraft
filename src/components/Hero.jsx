import { ArrowDown, ArrowRight, ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import TradeCompass from "./TradeCompass.jsx";
import "./Hero.css";

const ENGLISH_URL = "https://apchen1978.github.io/well-said/codex/negotiation.html";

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
              loading="eager"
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
            {lang === "en" ? "Your first export order: which buyer comes first?" : "第一張海外訂單，該先跟哪家買家談？"}
          </p>
          <div className="hero-brief">
            <a className="hero-start" href={`/prototype/trade-radar/?lang=${lang}`}>
              <span className="hidden md:inline">{lang === "en" ? "Find buyers with TradeRadar" : "用 TradeRadar 找海外買家"}</span>
              <span className="md:hidden">{lang === "en" ? "Try TradeRadar" : "試用 TradeRadar"}</span> <ArrowRight size={17} aria-hidden />
            </a>
            <a className="hero-proof" href={`/ai-lab/orchestration/?lang=${lang}#orch-cards-title`}>
              <span className="hidden md:inline">{lang === "en" ? "Real AI check: 6 of 8 kept" : "看 AI 查核實錄：8 家留 6 家"}</span>
              <span className="md:hidden">{lang === "en" ? "AI check: 6 of 8 kept" : "AI 查核實錄 8→6"}</span> <ArrowUpRight size={15} aria-hidden />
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
            <a id="hero-works-label" href="#works">{lang === "en" ? "Case details" : "作品詳解"}<ArrowDown size={14} aria-hidden /></a>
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
    </div>
  );
}
