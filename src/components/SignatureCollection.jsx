import { ArrowUpRight, ArrowRight } from "@phosphor-icons/react";
import { useState, useEffect, useRef } from "react";
import {artImage,storyLinks} from "../../public/prototype/trade-radar/object-stories.js";
import { Reveal } from "./Reveal.jsx";
import { pageUrl } from "../portfolioPages.js";

import { objects, initial, study, conversations, stories } from "../data/tradeObjects.js";

import {decision,samePick} from "../../public/prototype/trade-radar/negotiation/table-model.js";
import {buyerLink,openBuyer,readDeal,remember,message} from "../../public/prototype/trade-radar/negotiation/table-link.js";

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



const radar="/prototype/trade-radar/";
const productImage=o=>radar+o.photo+"-800.webp";
function Choices({label,values,selected,onPick}){
  return <div className="sig-choice" role="group" aria-label={label}>
    <b>{label}</b>
    {values.map((v,i)=><button key={v} type="button" aria-pressed={selected===i} onClick={()=>onPick(i)}>{v}</button>)}
  </div>;
}

export function Expressions({lang}) {
  const en=lang==="en";
  const t=(zh,english)=>en?english:zh;
  const [entry]=useState(()=>{
    if(location.hash!=="#signature-story")return {};
    const query=new URLSearchParams(location.search);
    const object=objects.find(o=>o.id===query.get("object"));
    const lens=query.get("lens");
    const fromBuyer=!!object&&query.get("via")==="buyer";
    const resume=fromBuyer||(query.has("object")&&!object)?null:readDeal(object?.id);
    const scene=object&&lens==="art"?2:object&&lens==="english"?1:0;
    const frame=scene===2?stories[object.id][1].findIndex(([key])=>key===query.get("piece")):0;
    const track=object&&scene===2&&frame>=0&&query.get("track")===stories[object.id][0]?stories[object.id][0]:null;
    return {id:object?.id||resume?.id,scene,frame:Math.max(0,frame),resume,fromBuyer,track,fromGallery:!track&&frame>=0&&scene===2};
  });
  const {resume}=entry;
  const [index,pick]=useState(()=>Math.max(0,objects.findIndex(o=>o.id===entry.id)));
  const stop=useRef(null);
  useEffect(()=>()=>stop.current?.(),[]);
  const [status,report]=useState("");
  function switchObject(i){
    if(i===index)return;
    stop.current?.();
    report("");
    setShowReveal(false);
    pick(i);
  }
  const [scene,select]=useState(entry.scene||0);
  const [book,save]=useState(()=>entry.id?{[entry.id]:{
    frame:entry.frame,knobs:resume?.now,before:resume?.before,chosen:!!resume||entry.fromBuyer
  }}:{});
  function navigate(event,index,count,choose){
    const next={ArrowRight:(index+1)%count,ArrowLeft:(index+count-1)%count,Home:0,End:count-1}[event.key];
    if(!Number.isInteger(next))return;
    event.preventDefault();
    choose(next);
    event.currentTarget.children[next].focus();
  }
  const obj=objects[index];
  const {id,face,buyer}=obj;
  const {knobs=initial[id],tone=0,frame=0}=book[id]||{};
  // The result waits until the visitor has picked something. A trial brought
  // back from the desk or a buyer is already a choice.
  const chosen=!!book[id]?.chosen;
  const set=change=>save(old=>({...old,[id]:{...old[id],...change}}));
  const trial=decision(id,knobs,t);
  const {before,proposal,first}=book[id]||{};
  const comparison=proposal||before||first||initial[id];
  const other=study(id,comparison,t);
  const busy=status==="connected"||status==="waiting";
  function updateTerms(next,adopt=false){
    stop.current?.();
    report(adopt?"applied":"");
    set({knobs:next,proposal:null,before:adopt?knobs:null});
    if(adopt||readDeal(id))remember(id,initial[id],next,adopt?knobs:null);
  }
  function choose(field,n){
    const next=knobs.map((k,j)=>j===field?n:k);
    if(!samePick(next,knobs))updateTerms(next);
    if(!chosen)set({chosen:true,first:next});
  }
  function rehearse(e){
    e.preventDefault();
    stop.current?.();
    set({proposal:null});
    stop.current=openBuyer(id,knobs,lang,(s,k)=>{
      report(s);
      if(k){set({proposal:k,chosen:true});select(0)}
    });
  }
  function visitRadar(e){
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    if(!remember(id,initial[id],knobs,before))return report("storage");
    stop.current?.();
    location.assign(href+"&table=1");
  }
  const talk=conversations[id];
  const [track,frames]=stories[id];
  const links=storyLinks(obj,!en);
  const [key,zh,eng,caption,english]=frames[frame];
  const image=[productImage(obj),radar+face+"-neutral-800.webp",artImage(key)][scene];
  const artLink="/gallery/?lang="+lang+"#"+key;
  function visitPainting(e){
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||busy||proposal)return;
    if(!samePick(knobs,initial[id])&&!remember(id,initial[id],knobs,before)){
      e.preventDefault();
      window.open(artLink,"_blank","noopener,noreferrer");
    }
  }
  const href=[
    radar+"?lang="+lang+"&product="+id+"&case="+(id==="ae"?"corridor":"desk"),
    buyerLink(id,lang),
    artLink
  ][scene];
  const name=t(obj.zh,obj.en);
  const fromBuyer=entry.fromBuyer&&id===entry.id;
  const fromGallery=entry.fromGallery&&id===entry.id&&entry.frame===frame;
  const circle=scene!==0||fromBuyer;
  const pilot=id==="uk"||id==="tools-us";
  const [showReveal,setShowReveal]=useState(false);
  function nextScene(){
    const reveal=scene===2&&pilot;
    setShowReveal(reveal);
    if(reveal&&!chosen)set({chosen:true,first:knobs});
    select((scene+1)%3);
    if(reveal)requestAnimationFrame(()=>document.querySelector(".reveal-study summary")?.focus());
  }
  const labels=t(["商務判斷","英文對話","美學故事"],["Trade","English","Art"]);
  const action=[t("帶入 TradeRadar","Take to TradeRadar"),t("和 "+buyer.split(" ")[0]+" 練習","Practise with "+buyer.split(" ")[0]),
    fromGallery?t("回到這幅畫","Back to the painting"):t("欣賞完整畫作","View artwork")][scene];
  return <section id="signature-story" aria-labelledby="signature-title">
    <div className="sig-inner">
      <div className="sig-intro">
        <small lang="en">THE OBJECTS OF MY TRADE{!en&&<span lang="zh-Hant">　／　我的貿易物件誌</span>}</small>
        <h2 id="signature-title" lang="en">One Mind. <span>Three Expressions.</span> <em>Amplified by AI.</em></h2>
      </div>
      <div className="sig-shelf" role="toolbar" onKeyDown={e=>navigate(e,index,objects.length,switchObject)} aria-label={t("選一件物品","Choose an object")}>
        {objects.map((o,i)=><button type="button" key={o.id} tabIndex={index===i?0:-1} aria-pressed={index===i} onClick={()=>switchObject(i)}>
          <img src={productImage(o)} alt="" loading="lazy"/>{t(o.zh,o.en)}
        </button>)}
      </div>
      <div className="sig-tabs" role="toolbar" onKeyDown={e=>navigate(e,scene,labels.length,select)} aria-label={t("從三個角度看"+name,"Three perspectives on "+name)}>
        {labels.map((v,i)=><button key={i} type="button" tabIndex={scene===i?0:-1} aria-pressed={scene===i} onClick={()=>select(i)}><span>0{i+1}</span>{v}</button>)}
      </div>
      <div className="sig-study" data-scene={scene}>
        <div className="sig-picture">
          <img src={image} alt={[name,buyer,t(zh,eng)][scene]} key={image} loading="lazy"/>
          <span lang="en"><i>0{index+1} / 08</i>{scene===1?buyer:obj.title}</span>
        </div>
        <div className="sig-panel">
          <small>{fromBuyer&&scene!==1&&<>{buyer} → </>}{["TradeRadar","Well Said","AI Arts"][scene]}　/　{(scene===2?name:t(obj.region+" · "+name,obj.market+" · "+name))}{scene!==2&&(fromBuyer?t(" · 標準示範"," · standard example"):t(" 示範"," demo"))}</small>
          <h3 lang={scene===1?"en":undefined}>{[trial.title,"“"+trial.ask.en+"”",t(zh,eng)][scene]}</h3>
          {scene===0&&<>
            <p>{trial.intro}</p>
            {trial.fields.map(([label,values],i)=><Choices key={i} label={label} values={values} selected={chosen?knobs[i]:-1}
              onPick={n=>choose(i,n)}/>)}
          </>}
          {scene===1&&<>
            {!en&&<p>{trial.ask.zh}</p>}
            <Choices label={t("你的回應","Your reply")} values={t(["先開口","談條件"],["Open","Negotiate"])} selected={tone} onPick={n=>set({tone:n})}/>
          </>}
          {scene===2&&<Choices label={t("換景","Scene")} values={frames.map(f=>t(f[1],f[2]))} selected={frame} onPick={n=>set({frame:n})}/>}
          <div className="sig-outcome" data-waiting={scene===0&&!chosen||undefined} aria-live="polite" aria-atomic="true">
            {scene===0&&!chosen?<><strong>{t("你會怎麼選？","What would you choose?")}</strong><p>{t("點一個選項，再看結果。另一項先照示範預設。","Pick an option to see the result. The other setting starts at its example value.")}</p></>:scene===0?<><strong>{trial.metric}</strong><p>{trial.note}</p></>:scene===1?
              <><q lang="en">{id==="de"||!tone?talk[2+tone*2]:trial.reply}</q>{!en&&<p>{id==="de"||!tone?talk[3+tone*2]:trial.tip}</p>}</>:<p>{t(caption,english)}</p>}
          </div>
          {scene===0&&pilot&&chosen&&<Reveal id={id} knobs={knobs} t={t} expanded={showReveal}/>}
          {scene!==2&&(scene===1||status||proposal||(chosen&&!samePick(comparison,knobs)))&&<div className="sig-memory">
            <small>THE DEAL MEMORY</small>　{trial.line}
            {!samePick(comparison,knobs)&&<p>{proposal?t("試談提案","Proposal"):t("前案","Before")} · {other.metric}
              {proposal?" ← ":" → "}{trial.metric}</p>}
            {proposal&&<><p>{decision(id,proposal,t).line} · {other.note}</p>
              <button onClick={()=>updateTerms(proposal,true)}>{t("採用並重算","Apply and recalculate")}</button>
              <button onClick={()=>{set({proposal:null});report("cancel")}}>{t("保留原案","Keep original")}</button></>}
            <div role="status">{message(status,t)}</div>
            {busy&&<button onClick={()=>stop.current?.()}>{t("結束交接","Disconnect")}</button>}
          </div>}
          <div className="sig-go">
            <a href={href} onClick={scene===0?visitRadar:scene===1?rehearse:visitPainting} {...(scene===1||(scene===2&&(busy||proposal))?outside:{})}>{action}{scene===1?<ArrowUpRight/>:<ArrowRight/>}</a>
            <button type="button" onClick={nextScene}>{scene===2&&pilot?(id==="uk"?t("看七天怎麼省","Find the week"):t("算算一半是多少","Price the split")):t(["接著說英文","接著看故事","回到試算"][scene],["Try English","See the story","Back to trade"][scene])} →</button>
          </div>
          {scene===2&&<div className="sig-pairing">
            {id==="de"&&<a className="sig-walks" href={"/prototype/roomverse-3d/?from=home&lang="+lang}>{t("走進台北客廳","Enter Taipei Living Room")} →</a>}
            {entry.track===track?<span className="sig-origin-track">♫　{t("從《"+links.song+"》延伸 · 切回原分頁聽","From "+links.song+" · Listen in the original tab")}</span>:
              <a className="sig-walks" href={links.music}>♫　{links.song}</a>}
            {entry.scene===2&&<a className="sig-walks" href={radar+"?lang="+lang+"&product="+id}>{t("回雷達看"+name,"Explore "+name+" in Radar")} →</a>}
          </div>}
        </div>
          {scene===0&&chosen&&<div className="sig-next">
            <img src={radar+face+"-neutral-800.webp"} alt="" loading="lazy"/>
            <div><small>THE BUYER’S NEXT QUESTION　/　{buyer.split(" ")[0]}</small>
              <p lang="en">“{trial.ask.en}”</p>{!en&&<span>{trial.ask.zh}</span>}
              <a className="sig-direct" href={buyerLink(id,lang)} {...outside} onClick={rehearse}>{t("與 ","Meet ")+buyer.split(" ")[0]+t(" 試談","")} ↗</a>
            </div>
          </div>}
      </div>
      {!pilot||scene!==0?<p className="sig-epilogue"><small>{circle?"THE CIRCLE OF DISCOVERY":"TAKE IT TO THE TABLE"}</small> {!circle?t("想得透，談得清，也看得見另一種可能。","Think it through. Talk it through. See it differently."):t("從任何一處開始，都能發現同一個人的另一面。","Start anywhere. Discover another side of the same mind.")}</p>:
      <p className="sig-epilogue"><small>THE REVEAL</small> {t("每一次好奇，都值得得到一個有價值的發現。","Every connection should reward curiosity.")}</p>}
      <p className="sig-credit">{scene===2?t("每一件物品背後，都有一筆生意、一場對話，以及一個故事。","Every object has a business, a conversation, and a story."):t("只帶入示範選項，試談不構成報價或核准。","Demo choices only. No quote or approval.")}</p>
    </div>
  </section>;
}