import { study, revealInputs } from "../../public/prototype/trade-radar/negotiation/table-model.js";

// Two worked examples. No live tariff or delivery claim.
export function Reveal({id,knobs,t,expanded}) {
  if (id !== "uk" && id !== "tools-us") return null;
  const rain=id==="uk";
  const question=rain?t("那七天，藏在哪裡？","Where do the seven days go?"):t("關稅各付一半，要付多少？","What does half the duty cost?");
  function showBody(event){
    const panel=event.currentTarget;
    if(!panel.open)return;
    const bounds=panel.getBoundingClientRect();
    if(bounds.bottom>window.innerHeight-16||bounds.top<85){
      panel.scrollIntoView({block:"center",behavior:"instant"});
    }
  }
  return <details className="reveal-study" open={expanded} onToggle={showBody} key={id}>
    <summary><small lang="en">THE REVEAL</small><span>{question}</span></summary>
    <div className="reveal-body">
      {rain?<Timeline knobs={knobs} t={t}/>:<Duty knobs={knobs} t={t}/>}
    </div>
  </details>;
}

function Timeline({knobs:[first,recheck],t}){
  const days=[0,1].map(i=>study("uk",[i,recheck],(_,en)=>en).ready);
  const {recheck:checks,production,lateBag}=revealInputs.uk;
  const extra=checks[recheck];
  const delta=days[0]-days[1];
  const unit=t("天","days");
  const packing=days[1]-production;
  return <>
    <p>{t("兩廠相隔七天拿到簽樣。圖中只追蹤決定出貨日的雨傘。","Approvals are seven days apart. Follow the umbrella, the item that sets the dispatch date.")}</p>
    <div className="reveal-bars">
      {days.map((n,i)=><div key={i} data-current={first===i}>
        <div><span>{t(i?"先簽雨傘":"先簽背包",i?"Umbrella first":"Bag first")}{first===i?t(" · 目前"," · selected"):""}</span><strong>{n} {unit}</strong></div>
        <svg aria-hidden="true" viewBox={"0 0 "+(days[0]+checks[1]-extra)+" 2"} preserveAspectRatio="none">
          {!i&&<rect width={delta} height="2" fill="#c99364"/>}
          <rect x={i?0:delta} width={production} height="2" fill="#83c5ba"/>
          <rect x={n-packing} width={packing} height="2" fill="#ffe2a9"/>
        </svg>
      </div>)}
    </div>
    <div className="reveal-key"><span>{t("等簽樣 7","Wait 7")}</span><span>{t("製傘 45","Production 45")}</span><span>{t("合包 2","Pack 2")}{extra?t(" ＋ 複驗 4"," + check 4"):""}</span></div>
    <p className="reveal-answer">{t("背包晚七天開工，第 "+lateBag+" 天仍能做好。先開長工序就省 "+delta+" 天。","The bag can start a week later and still finish on day "+lateBag+". Starting the longer job first saves "+delta+" days.")}</p>
    <p>{recheck?t("加四天複驗，最快第 51 天備妥，仍晚一天。","With four days of reinspection, day 51 is still one day late."):t("第 47 天只是備妥。第 50 天要到場，運輸來得及嗎？","Day 47 means ready for collection. Is there time to reach the venue by day 50?")}</p>
    <em>{t("換你判斷 · 如果背包要做 55 天，你會先簽哪一件？","Your turn · If the bag took 55 days, which would you approve first?")}</em>
  </>;
}

function Duty({knobs:[,b],t}){
  const percent=[0,50,100][b];
  const {duty:unit,units,customs,rate}=revealInputs.tools;
  const total=Math.round(unit*percent*units)/100;
  const money=n=>"US$"+n.toLocaleString("en-US",{maximumFractionDigits:2});
  return <>
    <p>{t("示範假設 · 每組稅基 US$"+customs.toFixed(2)+"，稅率 "+rate+"%，共 "+units+" 組。","Illustration · US$"+customs.toFixed(2)+" customs value per set, "+rate+"% duty, "+units+" sets.")}</p>
    <dl>{[
      [t("一組的關稅","Duty per set"),customs.toFixed(2)+" × "+rate+"%",money(unit)],
      [t("雙方均分，我方每組","Our half per set"),unit.toFixed(2)+" × 50%",money(unit/2)],
      [t("我方整單負擔","Our half on the order"),(unit/2).toFixed(2)+" × "+units,money(unit/2*units)]
    ].map(([name,math,value])=><div key={name}><dt>{name}<span>{math}</span></dt><dd>{value}</dd></div>)}</dl>
    {percent!==50&&<p className="reveal-answer">{t("目前選擇分攤 "+percent+"%，我方負擔 "+money(total)+"。","At your selected "+percent+"% share, we cover "+money(total)+".")}</p>}
    <p>{t("這筆關稅已計入上方貢獻率，不再扣一次。實際稅率仍待核實。","The margin above already includes this share. Verify the actual duty before quoting.")}</p>
    <em>{t("換你判斷 · 訂量加倍，分攤比例不變，整單要多付多少？","Your turn · If volume doubles at the same split, how much more would you pay?")}</em>
  </>;
}
