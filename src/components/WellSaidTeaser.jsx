import { ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";

// Taipei life-conversation illustration reused from Well Said's own published artwork
// (apchen1978/well-said, codex/images/life-taipei.webp).
const copy = {
  zh: {
    eyebrow: "英文學習 · 給老朋友",
    subtitle: "好久沒說英文，就從早餐店開始。",
    intro: "從點咖啡、問路開始，練一句今天就用得上的英文。走到 TradeRadar 第三站，看交易摘要，跟八位模擬買家練談判。按 Time Out 請英文與商務教練幫忙。五回合後，算算匯率下跌時還能讓多少，跟 Eleanor 談誰付空運差額，再從私人教練查看主管簡報。",
    learn: "開始英文學習",
    negotiate: "商務談判實戰室",
    imageAlt: "台北街邊早餐店，兩位女士在櫃檯交談，遠方是台北 101。",
  },
  en: {
    eyebrow: "EVERYDAY ENGLISH · FOR OLD FRIENDS",
    subtitle: "A little rusty? Start over breakfast.",
    intro: "Order a coffee or ask for directions. At stage three of TradeRadar, review your deal brief and negotiate with eight buyers. Take a Time Out with your English and business coaches. After five rounds, see how a weaker dollar affects your discount. Ask Eleanor who covers the extra air freight, then open the brief with your private coach.",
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
          <h2 id="home-well-said-heading">Well <em>Said</em></h2>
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
