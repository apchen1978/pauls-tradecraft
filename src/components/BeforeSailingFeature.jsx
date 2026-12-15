import WorkAction from "./WorkAction.jsx";
import { useLang } from "../i18n.jsx";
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
            <img src={base + "harbor-1600.webp"} loading="lazy" decoding="async" width="1600" height="350" alt="" />
          </picture>
          <div className="sail-story">
            <p>{en ? "Interactive case" : "互動案例"} <span>KEELUNG　/　17:40</span></p>
            <h2 id="sail-title">{en ? "Before Sailing" : "離港之前"}{!en && <em lang="en">Before Sailing</em>}</h2>
            <p className="decision-question">{en ? "How much cash do I need if the buyer pays 30 days late?" : "客戶晚付 30 天，我得先墊多少？"}</p>
            <p className="decision-result">{en
              ? "Make two calls and pick terms. Compare peak cash needs with your credit limit for on-time and late payment."
              : "打兩通電話，選付款條款。對照準時和晚收時的最高墊款，看會不會超過額度。"}
            </p>
            <div>
              <a className="work-link" href={base + "?lang=" + lang}>
                <WorkAction>{en ? "Try negotiating payment terms" : "試談付款條款"}</WorkAction>
              </a>
              <small>{en ? "Demo · Outcomes unverified" : "示範／成效未驗證"}</small>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
