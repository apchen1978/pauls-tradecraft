import { ArrowUpRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";

// Taipei life-conversation illustration reused from Well Said's own published artwork
// (apchen1978/well-said, codex/images/life-taipei.webp).
const copy = {
  zh: {
    eyebrow: "城市英語　 /　 TAIPEI",
    subtitle: "早餐店裡，你會怎麼用英文介紹蛋餅？",
    start: "從點餐到回應買家殺價，先聽，再試著說。卡住時，用 Say It Better 比較三種說法，把最順口的一句收進 My English Voice，明天再練。",
    more: "展開 TradeRadar 談判實戰",
    trade: "從 TradeRadar 第三站帶入交易摘要，挑戰八位模擬買家之一，或帶自己的產品跟買家和工廠分頭回談。卡住就按 Time Out。五回合後，算算匯率下跌時還能讓多少，跟 Eleanor 談空運差額，再從私人教練查看主管簡報。",
    learn: "先練一句英文",
    negotiate: "挑戰海外買家",
    imageAlt: "台北街邊早餐店，兩位女士在櫃檯交談，遠方是台北 101。",
  },
  en: {
    eyebrow: "CITY ENGLISH　 /　 TAIPEI",
    subtitle: "How would you describe an egg pancake?",
    start: "From ordering breakfast to handling a discount request, listen and try a reply. Compare three ways to say it with Say It Better. Save your favourite in My English Voice for tomorrow. Guidance is in Chinese.",
    more: "Explore TradeRadar negotiations",
    trade: "Meet one of eight buyers at stage three of TradeRadar. Review your deal brief or bring your own product to separate buyer and factory talks. Take a Time Out for coaching. After five rounds, see how a weaker dollar affects your discount, negotiate extra air freight with Eleanor and open the brief with your private coach.",
    learn: "Try a sentence",
    negotiate: "Meet a buyer",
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
          <blockquote className="home-well-said-line" lang="en">“That looks good. What’s it called?”</blockquote>
          <p className="home-well-said-subtitle">{c.subtitle}</p>
          <p className="home-well-said-intro">{c.start}</p>
          <div className="home-well-said-actions">
            <a href="https://apchen1978.github.io/well-said/codex/" target="_blank" rel="noopener noreferrer" className="home-well-said-primary">{c.learn}<ArrowUpRight size={17} aria-hidden="true" /></a>
            <a href="https://apchen1978.github.io/well-said/codex/negotiation.html" target="_blank" rel="noopener noreferrer" className="home-well-said-secondary">{c.negotiate}<ArrowUpRight size={17} aria-hidden="true" /></a>
          </div>
          <details className="mt-2 w-full">
            <summary className="cursor-pointer py-3 text-sm font-semibold text-[#294b56]">{c.more}</summary>
            <p className="home-well-said-intro">{c.trade}</p>
          </details>
        </div>
        <img className="home-well-said-image" src="/images/home-well-said-taipei.webp" alt={c.imageAlt} width="800" height="533" loading="lazy" decoding="async" />
      </div>
    </section>
  );
}
