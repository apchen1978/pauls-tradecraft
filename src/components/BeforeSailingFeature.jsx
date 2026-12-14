import { ArrowRight } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import "./BeforeSailingFeature.css";

const base = "/prototype/before-sailing/";

export default function BeforeSailingFeature() {
  const { lang } = useLang();
  const en = lang === "en";
  return (
    <section id="before-sailing" aria-labelledby="sail-title" className="scroll-mt-24 bg-[#07090E] pb-8 md:pb-12">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="sail-poster">
          <picture aria-hidden="true">
            <source media="(max-width: 760px)" srcSet={base + "harbor-800.webp"} />
            <img src={base + "harbor-1600.webp"} loading="lazy" decoding="async" width="1600" height="350" alt="" />
          </picture>
          <div className="sail-story">
            <p>{en ? "Negotiation" : "商務談判劇場"} <span>KEELUNG　/　17:40</span></p>
            <h2 id="sail-title">{en ? "Before Sailing" : "離港之前"}{!en && <em lang="en">Before Sailing</em>}</h2>
            <p>{en ? "Singapore needs an answer by six." : "六點前，新加坡買家等你回覆。"}<br />
              {en ? "Buyer, site manager, mill. Two calls left. Who gets the first one?" : "採購、工地、布廠。只夠打兩通電話，你先找誰？"}</p>
            <div>
              <a href={base + "?lang=" + lang}>{en ? "Take the lead" : "換你談這一單"} <ArrowRight size={19} aria-hidden="true" /></a>
              <small>{en ? "Demo · Outcomes unverified" : "示範／成效未驗證"}</small>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
