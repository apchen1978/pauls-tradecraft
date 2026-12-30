import { ArrowRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { pageUrl } from "../portfolioPages.js";

export default function HomePaths() {
  const { lang } = useLang();
  const en = lang === "en";
  return (
    <div className="paths-home">
      <div className="radar-routes">
        <a className="reverse-entry" href={`/prototype/trade-radar/?lang=${lang}&product=ae&sourcing=factory`}>
          <span>{en ? "The mill lists 53 and 106 cm. Can it make your 68.6 cm roll?" : "工廠型錄只有 53 和 106 公分，能替你做 68.6 公分嗎？"}</span>
          <strong>{en ? "Find factories" : "我要找工廠"} <ArrowRight aria-hidden="true" /></strong>
        </a>
        <a className="deal-entry" href={`/prototype/trade-radar/?lang=${lang}&product=uk&case=desk`}>
          <span>{en ? "50 days to ship a London gift set. Which sample comes first, the bag or the umbrella?" : "倫敦禮盒要在 50 天內出貨。背包和雨傘，先簽哪份樣？"}</span>
          <strong>{en ? "Compare A/B" : "試比方案 A／B"} <ArrowRight aria-hidden="true" /></strong>
        </a>
      </div>
      <div className="paths-collection">
        <a className="paths-life" href="#home-well-said">
          <img src="/images/home-well-said-taipei.webp" width="800" height="533" alt="" loading="lazy" />
          <div>
            <small>{en ? "ENGLISH WITH FRIENDS" : "給老朋友的生活英文"}</small>
            <h2>Well <em>Said</em></h2>
            <p>{en ? "“The usual?” What would you say at your favourite breakfast spot?" : "熟悉的早餐店，今天學會用英文說「跟平常一樣」。"}</p>
            <b>{en ? "Start with one line" : "從一句話開始"} <ArrowRight aria-hidden="true"/></b>
          </div>
        </a>
        <a className="paths-arts" href={pageUrl("arts",lang)}>
          <img src="/gallery/assets/sleeve-lights-at-the-landing-mobile.webp" width="800" height="800" alt="" loading="lazy" />
          <div>
            <small>{en ? "LIGHT, COLOUR & SOUND" : "光影・色彩・聲音"}</small>
            <h2>{en ? "AI Arts" : "AI 藝文特區"}</h2>
            <p>{en ? "A lamp on the river, a piano phrase. Discover our art, films and music." : "從渡口的一盞燈，到鋼琴的一段留白。看畫、聽音樂，走進我們的城市房間。"}</p>
            <b>{en ? "Explore the collection" : "走進藝文特區"} <ArrowRight aria-hidden="true"/></b>
          </div>
        </a>
      </div>
      <div className="paths-next">
        <div><small>TRADERADAR　/　{en?"NEXT STEPS":"商務延伸"}</small>
          <h2>{en ? "What comes after the shortlist?" : "雷達選出對象，接下來呢？"}</h2>
        </div>
        <nav aria-label={en?"Business decisions":"接續商務判斷"}>
          <a href="#multi-agent-run">{en?"Check evidence":"看查證過程"}</a>
          <a href="#four-decisions">{en?"Compare suppliers and quotes":"評工廠、算報價"}</a>
          <a href="#before-sailing">{en?"Check cash flow":"試算出貨資金"}</a>
        </nav>
      </div>
    </div>
  );
}
