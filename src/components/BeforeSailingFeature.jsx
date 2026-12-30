import WorkAction from "./WorkAction.jsx";
import { useLang } from "../i18n.jsx";
import ResultStrip from "./ResultStrip.jsx";
import "./BeforeSailingFeature.css";

const base = "/prototype/before-sailing/";

export default function BeforeSailingFeature() {
  const { lang } = useLang();
  const en = lang === "en";
  return (
    <section id="before-sailing" aria-labelledby="sail-title" className="scroll-mt-24 pt-3 md:pt-10">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="sail-poster">
          <picture aria-hidden="true">
            <source media="(max-width: 760px)" srcSet={base + "harbor-800.webp"} />
            <img src={base + "harbor-1600.webp"} loading="lazy" decoding="async" width="1600" height="430" alt="" />
          </picture>
          <div className="sail-story">
            <p>{en ? "Interactive case" : "互動案例"} <span>{en ? "KEELUNG" : "基隆"}　/　17:40</span></p>
            <h2 id="sail-title">{en ? "Before Sailing" : "離港之前"}{!en && <em lang="en">Before Sailing</em>}</h2>
            <p className="decision-question">{en ? "The order is profitable. Can you fund it?" : "訂單有賺，出貨前的現金夠嗎？"}</p>
            <p className="decision-result">{en
              ? "Make two calls in Keelung. Compare peak cash needs if payment comes on time or late. Or bring plan C from Well Said. Check funding, test FX in After the Rate Decision and save a one-page PDF at stage six."
              : "基隆這一單，打兩通電話，比較準時和晚收時的最高墊款。也能從 Well Said 帶入方案 C，第四站算資金，第五站到《一碼之後》試匯率，第六站存成一頁 PDF。"}
            </p>
            <ResultStrip
              className="my-4"
              items={en ? [["The order earns", "US$5,400"], ["Yet cash falls short", "US$7,200"]] : [["這筆單的邊際貢獻", "US$5,400"], ["出貨時，現金卻還差", "US$7,200"]]}
            />
            <div>
              <a className="work-link" href={base + "?lang=" + lang}>
                <WorkAction>{en ? "Try negotiating payment terms" : "試談付款條款"}</WorkAction>
              </a>
              <small>{en ? "Sample data" : "示範資料"}</small>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
