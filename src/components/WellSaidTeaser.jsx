import { ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";

// Taipei life-conversation illustration reused from Well Said's own published artwork
// (apchen1978/well-said, codex/images/life-taipei.webp).
const copy = {
  zh: {
    eyebrow: "英文學習 · 生活與工作",
    title: "Well Said",
    subtitle: "把英文說得自然、清楚、得體。",
    intro: "從五座城市的 39 堂生活會話，到商務寫作與談判練習。把英文放回真實情境，按自己的程度練習。",
    learn: "開始英文學習",
    negotiate: "商務談判實戰室",
    imageAlt: "台北街邊早餐店，兩位女士在櫃檯交談，遠方是台北 101。",
  },
  en: {
    eyebrow: "ENGLISH FOR LIFE & WORK",
    title: "Well Said",
    subtitle: "Speak naturally, clearly and with the right tone.",
    intro: "Explore 39 everyday conversations across five cities, then practise business writing and negotiation in realistic situations at your own level.",
    learn: "Start learning English",
    negotiate: "Negotiation Studio",
    imageAlt: "Two women chat at a Taipei breakfast stall, with Taipei 101 in the distance.",
  },
};

export default function WellSaidTeaser() {
  const { lang } = useLang();
  const c = copy[lang];
  return (
    <section id="home-well-said" aria-labelledby="home-well-said-heading" data-no-reveal className="home-well-said scroll-mt-24 px-4 py-8 md:px-6 md:py-11">
      <div className="home-well-said-card mx-auto max-w-[1232px]">
        <div className="home-well-said-copy">
          <p className="home-well-said-kicker">{c.eyebrow}</p>
          <h2 id="home-well-said-heading">{c.title}</h2>
          <p className="home-well-said-subtitle">{c.subtitle}</p>
          <p className="home-well-said-intro">{c.intro}</p>
          <div className="home-well-said-actions">
            <a href="https://apchen1978.github.io/well-said/codex/" target="_blank" rel="noopener noreferrer" className="home-well-said-primary">{c.learn}<ArrowUpRight size={17} aria-hidden="true" /></a>
            <a href="https://apchen1978.github.io/well-said/codex/negotiation.html" target="_blank" rel="noopener noreferrer" className="home-well-said-secondary">{c.negotiate}<ArrowUpRight size={17} aria-hidden="true" /></a>
          </div>
        </div>
        <img className="home-well-said-image" src="/images/home-well-said-taipei.webp" alt={c.imageAlt} width="800" height="533" loading="lazy" decoding="async" />
      </div>
    </section>
  );
}
