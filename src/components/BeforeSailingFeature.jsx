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
            <p>{en ? "Change one payment term. How much cash do you need up front?" : "付款條件改一行，你得先墊多少現金？"}<br />
              {en ? "Interactive: two calls, then change the payment start date. Compare 30 days late." : "互動故事：打兩通電話問清楚，親自改付款起算日，看收款前要墊多少、會不會超額；再比較準時收款和晚收 30 天。"}</p>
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
