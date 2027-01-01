import { ArrowRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";

export default function HomePaths() {
  const { lang } = useLang();
  const en = lang === "en";
  return (
    <div className="paths-home">
      <div className="radar-routes">
        <a className="own-entry" href={`/prototype/trade-radar/find/?lang=${lang}`}>
          <span>{en ? "Try your product in a new market. Who should you ask first?" : "換成你賣的產品，第一句該怎麼問？"}</span>
          <strong>{en ? "Try my product" : "換成我的產品"} <ArrowRight aria-hidden="true" /></strong>
        </a>
        <a className="reverse-entry" href={`/prototype/trade-radar/?lang=${lang}&product=ae&sourcing=factory`}>
          <span>{en ? "The buyer wants a size your catalogue does not list. Which factory can make it?" : "買家要的尺寸，型錄上沒有。哪家工廠做得出來？"}</span>
          <strong>{en ? "Find factories" : "我要找工廠"} <ArrowRight aria-hidden="true" /></strong>
        </a>
        <a className="deal-entry" href={`/prototype/trade-radar/?lang=${lang}&product=uk&case=desk`}>
          <span>{en ? "The buyer needs it in 50 days and the artwork is late. What can you offer?" : "買家要 50 天交貨，圖稿卻晚了，還能怎麼談？"}</span>
          <strong>{en ? "Practise the talk" : "練習跟買家談"} <ArrowRight aria-hidden="true" /></strong>
        </a>
      </div>
      <div className="paths-next">
        <div><small>{en?"TRADERADAR　/　NEXT STEPS":"TradeRadar 的下一步"}</small>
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
