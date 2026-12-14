import { ArrowRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import "./BeforeSailingFeature.css";

const base = "/prototype/before-sailing/";

export default function BeforeSailingFeature() {
  const { lang } = useLang();
  const en = lang === "en";
  return (
    <section id="before-sailing" aria-labelledby="sail-title" className="scroll-mt-24 bg-[#07090E] pb-4 md:pb-12">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="sail-poster">
          <picture aria-hidden="true">
            <source media="(max-width: 760px)" srcSet={base + "harbor-800.webp"} />
            <img src={base + "harbor-1600.webp"} loading="lazy" decoding="async" width="1600" height="350" alt="" />
          </picture>
          <div className="sail-story">
            <p>{en ? "Business pick" : "商務精選"} <span>KEELUNG　/　17:40</span></p>
            <h2 id="sail-title">{en ? "Before Sailing" : "離港之前"}{!en && <em lang="en">Before Sailing</em>}</h2>
            <p>{en ? "One change to the payment terms. How much less cash up front?" : "只改一行付款條款，這筆生意要少墊多少現金？"}<br />
              {en ? "Compare on time vs. 30 days late." : "先選第一通電話打給誰，再比較準時收款和晚收 30 天的差別。"}</p>
            <div>
              <a href={base + "?lang=" + lang}>{en ? "Make a call" : "換你談這一單"} <ArrowRight size={19} aria-hidden="true" /></a>
              <small>{en ? "Demo · Outcomes unverified" : "示範／成效未驗證"}</small>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
