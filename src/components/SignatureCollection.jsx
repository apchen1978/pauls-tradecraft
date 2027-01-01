import { ArrowUpRight, ArrowRight } from "@phosphor-icons/react";
import { useState } from "react";
import { pageUrl } from "../portfolioPages.js";

const studio = "https://apchen1978.github.io/well-said/codex/negotiation.html";
const outside = { target: "_blank", rel: "noopener noreferrer" };

export function SignatureCollection({ lang }) {
  const en = lang === "en";
  const works = [
    ["TradeRadar", "How I think.", en ? "Buy 350 rolls to sell 300?" : "要賣 300 卷，得先買 350 卷？",
      "/images/cover-trade-radar-800.webp", "/prototype/trade-radar/?lang="+lang+"&product=ae&case=corridor"],
    ["Well Said", "How I communicate.", en ? "They want 10% off. Your reply?" : "買家要降一成，怎麼回？",
      "/images/home-well-said-taipei.webp", studio],
    ["AI Arts", "How I imagine.", en ? "Step inside a painting." : "走進一幅畫，聽一座城。",
      "/gallery/assets/sleeve-lights-at-the-landing-mobile.webp", pageUrl("arts",lang)],
  ];
  return <nav id="signature" aria-label={en ? "The Signature Collection" : "三件代表作"}>
    {works.map(([name,line,question,src,href],i)=>
      <a key={name} href={href} className={["sig-trade","sig-voice","paths-arts"][i]} {...(i===1?outside:{})}>
        <img src={src} alt="" decoding="async" fetchPriority={i===0?"auto":"low"} />
        <small lang="en"><span>0{i+1}</span>{name}{i===2&&<span className="sr-only"> · The Living Collection</span>}</small>
        <strong lang="en">{line}</strong>
        <span>{question}</span>
        <ArrowUpRight aria-hidden="true" weight="bold"/>
        {i===1&&<span className="sr-only">{en?"Opens in a new tab":"另開分頁"}</span>}
      </a>)}
  </nav>;
}

const rates = [1,3,5];
export function Expressions({lang}) {
  const en=lang==="en";
  const t=(zh,english)=>en?english:zh;
  const [scene,select]=useState(0);
  const [cut,setCut]=useState(270);
  const [choice,choose]=useState([1,0,0]);
  const value=choice[scene];
  const data=[
    {
      name:"TradeRadar", line:"How I think.", image:"/prototype/trade-radar/curtain-800.webp",
      alt:t("晨光穿過窗簾的褶線","Morning light filtering through the folds of a curtain"),
      title:t("洗過一次，還夠長嗎？","Will it still fit after washing?"),
      instruction:t("買家要洗後 270 ± 2 公分。試換裁長。","Target after washing: 270 ± 2 cm."),
      options:rates.map(n=>n+"%"), label:t("試算縮率","Assumed shrinkage"),
      href:"/prototype/trade-radar/?lang="+lang+"&product=de&case=desk", cta:t("試談德國窗簾訂單","Try the German curtain case")
    },{
      name:"Well Said", line:"How I communicate.", image:"/images/showcase-well-said-practice.webp",
      alt:t("窗邊的耳機與英文練習畫面","Headphones and a phone by a window"),
      title:t("買家開口就要降一成。","The buyer asks for 10% off."),
      instruction:t("先問清楚兩份報價比的是什麼。","David wants a discount. Check what the two quotes include before answering."),
      options:[t("自然說","Natural"),t("商務說法","Business")],label:t("選一種語氣","Choose a tone"),
      href:studio,cta:t("和 David 練習","Practise with David")
    },{
      name:"AI Arts", line:"How I imagine.", image:"/gallery/assets/room01-taipei-"+(value?"blue-hour-20261229":"window-101")+"-mobile.webp",
      alt:t("台北客廳的窗光與沙發","Window light and sofa in the Taipei living room"),
      title:t("同一扇窗，換個時間。","One window, two hours of the day."),
      instruction:t("這次，從坐在沙發上的人看出去。你想把多少光留在房間裡？","Take a seat by the window. How much light would you keep in the room?"),
      options:[t("日落","Sunset"),t("入夜","Evening")],label:t("換一種光線","Change the light"),
      href:"/prototype/roomverse-3d/?from=home&lang="+lang,cta:t("走進台北客廳","Enter Taipei Living Room")
    }
  ];
  const item=data[scene];
  const length=Number((cut*(1-rates[choice[0]]/100)).toFixed(2));
  const within=length>=268&&length<=272;
  const delta=Number(Math.abs(length-270).toFixed(2));
  return <section id="signature-story" aria-labelledby="signature-title">
    <div className="sig-inner">
      <div className="sig-intro">
        <small>PAUL’S TRADECRAFT　 /　 THE SIGNATURE COLLECTION</small>
        <h2 id="signature-title" lang="en">One Mind. <span>Three Expressions.</span> <em>Amplified by AI.</em></h2>
        {!en&&<p>一份歷練，三種能力，與 AI 一起放大。</p>}
      </div>
      <div className="sig-tabs" role="group" aria-label={t("從三個角度看窗簾","Three views of a curtain")}>
        {data.map((d,i)=><button type="button" key={d.name} aria-pressed={scene===i} onClick={()=>select(i)}>
          <span>0{i+1}</span>{t(["算尺寸","談價格","看光影"][i],["Measure","Negotiate","Imagine"][i])}
        </button>)}
      </div>
      <div className="sig-study">
        <div className="sig-picture">
          <img src={item.image} alt={item.alt} key={item.image} loading="lazy"/>
          <span lang="en">{item.line}</span>
        </div>
        <div className="sig-panel">
          <small>{item.name}　/　{t("窗簾主題示範","Curtain study")}</small>
          <h3>{item.title}</h3><p>{item.instruction}</p>
          {scene===0&&<div className="sig-choice" role="group" aria-label={t("裁長","Cut length")}>
            <b>{t("裁長","Cut")}</b>
            {[270,279].map(n=><button key={n} type="button" aria-pressed={cut===n} onClick={()=>setCut(n)}>{n} cm</button>)}
          </div>}
          <div className="sig-choice" role="group" aria-label={item.label}>
            <b>{item.label}</b>
            {item.options.map((label,i)=><button type="button" key={label} aria-pressed={value===i} onClick={()=>choose(choice.map((v,n)=>n===scene?i:v))}>{label}</button>)}
          </div>
          <div className="sig-outcome" aria-live="polite" aria-atomic="true">
            {scene===0?<><strong>{length} cm</strong>
              <p>{within?t("估算在允收範圍內。先整片試洗，確認烘乾方式再裁大貨。","Within tolerance on paper. Wash a full panel and verify the drying cycle before cutting the rest."):t("比目標"+(length<270?"短":"長")+delta+" 公分，超出允收範圍。先調整裁長。",delta+" cm "+(length<270?"shorter":"longer")+" than the target. Outside tolerance. Adjust the cut.")}</p></>:
             scene===1?<><q lang="en">{value?"Before we discuss a discount, could we check whether both quotes include the same fabric and freight terms?":"Could we compare the two quotes first?"}</q>
              {!en&&<p>{value?"談折扣前，能先確認兩份報價的布料與運費條件相同嗎？":"我們可以先比較兩份報價嗎？"}</p>}</>:
              <p>{value?t("窗外的燈亮了，看看沙發旁的暖光如何留住視線。","As the skyline lights up, notice how the lamp draws your eye back to the sofa."):t("窗外的夕陽斜斜照進來，看看光影停在沙發的哪一側。","Follow the slant of the sunlight across the sofa.")}</p>}
          </div>
          <div className="sig-go">
            <a href={item.href} {...(scene===1?outside:{})}>{item.cta} {scene===1?<ArrowUpRight/>:<ArrowRight/>}</a>
            <button type="button" onClick={()=>select((scene+1)%3)}>{t(["接著談價格","接著看光影","回到尺寸"][scene],["Discuss price","Explore light","Back to size"][scene])} →</button>
          </div>
        </div>
      </div>
      <p className="sig-credit">{t("三個獨立示範，選項不會帶入作品。AI 協助試算、推敲英文與構圖，驗收、承諾與選景由人決定。","Try each study separately. Settings stay here. AI assists with calculations, phrasing and composition. People decide what passes, what to promise and which scene to keep.")}</p>
    </div>
  </section>;
}
