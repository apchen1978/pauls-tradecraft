import {reviewLot} from './draft.js?v=auto'
import {samples,routes,returnToStation} from '../trade-station/lot.js?v=auto'
let review, appliedLot
import {presets,base,calculate,invalidOrder,protectMargin} from "./model.js";
import {negotiationPrompt} from "./negotiation.js";
import {extra} from "./strings-v11.js";
const strings={
zh:{kicker:"宏觀經濟 · 互動決策",title:"一碼之後。",deck:"企業賺得更多，股價卻跌了？親手走一次利率決策，看懂背後的商業邏輯。",edition:"經濟實驗室 / 2026.12  ·  示範情境，非市場預測",scenarioTitle:"假設下一次 Fed 這樣決定",scenarioSub:"一碼等於 0.25 個百分點。每個選項載入一組可自行調整的示範假設，不代表實際市場反應。",hike:"升息一碼",hold:"維持利率",cut:"降息一碼",hikeDetail:"4.25–4.50%",holdDetail:"4.00–4.25%",cutDetail:"3.75–4.00%",resultLabel:"假設情境 · 科技股估值",stockLabel:"估值的兩個因子",stockTitle:"獲利 × 市場願付的倍數",hypothetical:"示範資料",before:"原先",after:"之後",eps:"每股盈餘",pe:"本益比",implied:"推算價格",growth:"企業每股盈餘變動",peAfter:"市場給的本益比",etf:"0050 等市值型 ETF 也受成分股估值影響，但不能把這家示範企業的漲跌當成 ETF 預測。",businessTitle:"哪個變數最傷這筆訂單？",tariffTitle:"關稅與讓價",tariffNote:"假設課稅價值 USD 100,000，關稅比率可改；實際稅則、課稅基礎、負擔與進口責任須另查。",tariffRate:"假設額外關稅",tariffShare:"經濟負擔怎麼分？",buyerPays:"買方全數負擔",split:"買賣雙方各半",sellerPays:"賣方全數吸收",discount:"額外向買方讓價",impactTitle:"四個變數對貢獻的影響",fxDriver:"匯率",interestDriver:"利息",tariffDriver:"賣方負擔關稅",discountDriver:"額外讓價",biggestLabel:"影響最大的變數：",businessSub:"假設一筆 USD 100,000 訂單、台幣成本 260 萬、90 天周轉貸款 200 萬。",fx:"假設匯率（USD/TWD）",loan:"假設年化貸款利率",revenue:"台幣營收",interest:"90 天利息",profit:"調整後貢獻",businessFormula:"營收＝美元訂單扣讓價 × 匯率；貢獻＝營收 − 台幣成本 − 利息 − 賣方關稅負擔。利息按 90/365 計。基準匯率 33、貸款利率 4%、無新增關稅及讓價。讓價僅計與關稅分攤不同的額外折讓，勿重複計算；課稅價值在本例固定。未計避險及其他費用。",evidenceTitle:"把事實和情境分開",evidenceSub:"以 2026/12/23 的資料快照為背景，試算仍是獨立的假設。",confirmed:"已公布 · 官方來源",fedFact:"Fed 12/9 決議升息一碼後的目標利率區間。",fedSource:"聯準會決策原文 ↗",pceFact:"美國 11 月整體／核心 PCE 物價指數年增率（12/23 公布）。",beaSource:"美國 BEA 原始報告 ↗",learn:"三分鐘了解 PCE、CPI 與利率",pceDef:"個人消費支出；PCE 物價指數衡量家庭消費商品與服務的價格變化，是 Fed 的重要通膨指標。",coreDef:"排除食品及能源，觀察較持續的物價壓力。",cpiDef:"消費者物價指數，衡量家庭購買一籃子商品及服務的價格變化；涵蓋範圍與 PCE 不完全相同。",rateDefTitle:"政策利率",rateDef:"Fed 的短期利率目標會經由金融市場影響融資與資產估值，但不直接決定美元匯率、台股或企業借款利率。",takeaway:"一個決策，兩種商業影響。",takeawayText:"利率變動可以壓低估值；匯率也可能改變出口商的台幣收入。先看假設，再看結果，不把方向當成保證。",reset:"重置示範",disclaimer:"示範／成效未驗證。所有企業數字、估值、匯率和借款條件均為合成假設，非行情、個別投資建議或實際預測。",back:"← 回商務工具"},
en:{kicker:"MACRO ECONOMICS · INTERACTIVE DECISIONS",title:"After the Rate Decision.",deck:"Earnings rise. The share price falls. Explore a rate decision and the business logic behind both outcomes.",edition:"ECONOMICS LAB / DEC 2026 · Illustrative, not a forecast",scenarioTitle:"Suppose the Fed makes this decision",scenarioSub:"One quarter-point is 0.25 percentage points. Each choice loads editable illustrative assumptions, not a predicted market response.",hike:"Raise 25 bp",hold:"Hold rates",cut:"Cut 25 bp",hikeDetail:"4.25–4.50%",holdDetail:"4.00–4.25%",cutDetail:"3.75–4.00%",resultLabel:"ILLUSTRATIVE SCENARIO · TECH VALUATION",stockLabel:"TWO DRIVERS OF VALUATION",stockTitle:"Earnings × what the market pays",hypothetical:"Demo data",before:"Before",after:"After",eps:"EPS",pe:"P/E ratio",implied:"Implied price",growth:"Change in earnings per share",peAfter:"Market P/E assumption",etf:"Market-cap ETFs such as 0050 are affected by constituent valuations, but this illustrative example is not an ETF price forecast.",businessTitle:"Which change hurts this order most?",tariffTitle:"Tariffs and price concessions",tariffNote:"Assumed customs value: USD 100,000. Actual tariff, customs basis, cost sharing and importer obligations must be verified separately.",tariffRate:"Assumed additional tariff",tariffShare:"Who bears the economic cost?",buyerPays:"Buyer bears all",split:"Split 50/50",sellerPays:"Seller absorbs all",discount:"Additional price concession",impactTitle:"Four drivers of contribution",fxDriver:"FX change",interestDriver:"Interest change",tariffDriver:"Seller tariff burden",discountDriver:"Additional concession",biggestLabel:"Largest absolute impact: ",businessSub:"Suppose a USD 100,000 order, NT$2.6m in local costs, and a NT$2m working-capital loan for 90 days.",fx:"Assumed exchange rate (USD/TWD)",loan:"Assumed annual loan rate",revenue:"Revenue (NT$)",interest:"90-day interest (NT$)",profit:"Adjusted contribution (NT$)",businessFormula:"Revenue = discounted USD order × FX. Contribution = revenue − local costs − interest − seller tariff burden. Interest uses 90/365. Baseline FX 33, loan rate 4%, no added tariff or concession. Count a concession only when it is additional to tariff sharing; customs value is held fixed in this example. Excludes hedging and other costs.",evidenceTitle:"Separate facts from assumptions",evidenceSub:"A dated snapshot from December 23, 2026; calculations use independent illustrative assumptions.",confirmed:"PUBLISHED · OFFICIAL SOURCE",fedFact:"Fed target range after the quarter-point hike on Dec 9.",fedSource:"Federal Reserve statement ↗",pceFact:"US November headline/core PCE price index, year over year (released Dec 23).",beaSource:"BEA original release ↗",learn:"PCE, CPI and interest rates in three minutes",pceDef:"Personal consumption expenditures; the PCE price index tracks prices of goods and services consumed by households and is an important Fed inflation gauge.",coreDef:"Excludes food and energy to help reveal more persistent inflation pressures.",cpiDef:"Consumer Price Index; tracks prices for a basket of goods and services bought by households. Coverage and weighting differ from PCE.",rateDefTitle:"Policy rate",rateDef:"The Fed's short-term rate target influences financing and valuations through financial markets, but does not directly set FX, Taiwan equities or business borrowing rates.",takeaway:"One decision. Two commercial effects.",takeawayText:"Interest rates may compress valuations, while exchange rates may change export revenue. Examine assumptions and outcomes; direction is not a guarantee.",reset:"Reset demo",disclaimer:"Demo · Outcomes unverified. All business figures, valuations, exchange rates and borrowing terms are illustrative assumptions, not market quotes, individual investment advice or actual forecasts.",back:"← Back to business tools"}
};
Object.assign(strings.zh,extra.zh);Object.assign(strings.en,extra.en);
const $=id=>document.getElementById(id);
let lang=new URLSearchParams(location.search).get("lang")==="en"?"en":"zh",chosen="hike",promptText="";
const num=(n,max=0)=>new Intl.NumberFormat(lang==="en"?"en-US":"zh-TW",{maximumFractionDigits:max}).format(n);
const signed=(n,suffix="")=>(n>0?"+":n<0?"−":"")+num(Math.abs(n),2)+suffix;
const currency=n=>"NT$ "+num(n);
const delta=n=>(n>0?"+":n<0?"−":"")+"NT$ "+num(Math.abs(n));
const readNum=el=>el.value.trim()!==""&&el.validity.valid?el.valueAsNumber:NaN;
function readOrder(){const order={};document.querySelectorAll("[data-order]").forEach(el=>order[el.dataset.order]=readNum(el));return order}
function readScenario(){
  return {growth:+$("growth").value,pe:+$("pe").value,fx:readNum($("fx-exact")),loan:readNum($("loan-exact")),tariff:+$("tariff").value,share:$("share").value==="custom"?readNum($("share-exact")):+$("share").value,discount:readNum($("discount-exact")),order:readOrder()};
}
function syncSlider(id,v,order=readOrder()){
  if(!Number.isFinite(v))return;
  const el=$(id),b=invalidOrder(order).length?base:order;
  let min,max;
  if(id==="fx"){min=Math.max(10,Math.min(b.fx-3,v));max=Math.min(100,Math.max(b.fx+3,v))}
  else if(id==="loan"){min=Math.max(0,Math.min(b.loan-2,v));max=Math.min(30,Math.max(b.loan+2,v))}
  else{min=0;max=Math.max(15,v);}
  el.min=min.toFixed(2);el.max=max.toFixed(2);el.value=String(v);
}
function setExact(id,v){const input=$(id+"-exact");input.value=String(Math.round(v*100)/100);syncSlider(id,+input.value)}
function invalidateCopy(){ $("copy-approved").checked=false;$("copy-status").textContent="";$("copy-prompt").disabled=true; }
function translate(){
  const t=strings[lang],en=lang==="en";document.documentElement.lang=en?"en":"zh-Hant";document.title=(en?"After the Rate Decision":"一碼之後")+" · Paul's Tradecraft";
  document.querySelectorAll("[data-t]").forEach(el=>el.textContent=t[el.dataset.t]);
  $("order-jump").textContent=en?"Go to order calculator ↓":"直接試算訂單 ↓";
  $("order-reset").textContent=en?"Reset order only":"只重設訂單";
  $("order-note").textContent="";
  $("language").textContent=en?"中文":"EN";for(const id of ["back","back-bottom"]){$(id).textContent=t.back;$(id).href="/?lang="+lang+"&view=business#after-rate-decision";}
  for(const id of ["fx","loan","discount"]){$(id+"-exact").setAttribute("aria-label",t[id]+(en?" (exact value)":"（精確值）"))}
  document.querySelectorAll("[data-next]").forEach(a=>{const u=new URL(a.getAttribute("href"),location.href);if(u.origin===location.origin||en)u.searchParams.set("lang",lang);else u.searchParams.delete("lang");a.href=u.href});
  const url=new URL(location.href);url.searchParams.set("lang",lang);history.replaceState(null,"",url);invalidateCopy();review?.draw();render();
}
function setPreset(c){
  $("order-note").textContent="";
  chosen=c;const p=presets[c],current=readOrder(),b=invalidOrder(current).length?base:current;
  $("growth").value=20;$("pe").value=p.pe;setExact("fx",Math.min(100,Math.max(10,b.fx+p.fx-base.fx)));setExact("loan",Math.min(30,Math.max(0,b.loan+p.loan-base.loan)));
  document.querySelectorAll("[data-choice]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.choice===c)));invalidateCopy();render();
}
function renderStock(s){
  const x=calculate({...s,order:base,fx:base.fx,loan:base.loan,tariff:0,share:0,discount:0}),en=lang==="en";
  $("growth-out").textContent=signed(s.growth,"%");$("pe-out").textContent=s.pe+"×";
  $("earnings").textContent=num(x.eps,2);$("multiple").textContent=s.pe+"×";$("implied").textContent=num(x.price,1);$("price").textContent=num(x.price,1);$("change").textContent=signed(x.change,"%");
  const opposite=s.growth>0&&x.change<0;
  $("result-title").textContent=opposite?(en?"Earnings grow. The price falls.":"獲利成長，股價卻下跌。"):(en?"Watch the valuation move.":"看看估值如何改變。");
  $("result-sub").textContent=en?"A baseline of 10 EPS × 30 P/E = 300 becomes "+num(x.price,1)+" under your earnings and P/E assumptions.":"原先每股盈餘 10 元 × 本益比 30 倍＝300 元；依新假設推算為 "+num(x.price,1)+" 元。";
  const scale=Math.max(300,x.price);$("before-bar").style.width=(300/scale*100)+"%";$("after-bar").style.width=(x.price/scale*100)+"%";
  $("stock-insight").textContent=opposite?(en?"Earnings growth is more than offset by a lower multiple. A good company is not always a good investment at every price.":"本益比下修的幅度蓋過盈餘成長；好公司，不代表每個價格都是好投資。"):(en?"Both earnings and the multiple matter. Adjust either slider to see the difference.":"盈餘與本益比缺一不可。拖動任一條件，看看差異。");
}
function showLimit(name,limit,unit,noteFn){
  const t=strings[lang],val=$(name+"-limit"),note=$(name+"-limit-note");
  if(limit.status==="ok"){val.textContent=limit.value.toFixed(2)+unit;note.textContent=noteFn(limit)+(lang==="en"?" Program check: ":"；代回貢獻：")+currency(limit.checkedProfit)}else{
    const map={"no-solution":[t.limitNo,t.limitNoNote],"not-applicable":[t.limitNA,t.limitNANote],"out-of-range":[t.limitOut,t.limitOutNote]};[val.textContent,note.textContent]=map[limit.status];
  }
}
function renderProtect(s,x,p){
  const t=strings[lang],en=lang==="en",short=p.headroom<0;
  $("base-contribution").textContent=currency(p.baseProfit);$("current-contribution").textContent=currency(p.profit);$("target-contribution").textContent=currency(p.target);$("gap-label").textContent=short?t.gapShort:t.gapGood;$("target-gap").textContent=currency(Math.abs(p.headroom));$("margin-status").textContent=short?t.marginFail:t.marginPass;$("protect-margin").classList.toggle("margin-fail",short);
  showLimit("discount",p.discount,"%",l=>{const diff=Math.round((l.value-s.discount)*100)/100;return en?(diff<0?"Reduce current concession by "+Math.abs(diff).toFixed(2)+" pp.":"Remaining room "+diff.toFixed(2)+" pp."):(diff<0?"需收回目前讓價 "+Math.abs(diff).toFixed(2)+" 個百分點":"距目前尚有 "+diff.toFixed(2)+" 個百分點")});
  showLimit("share",p.share,"%",()=>t.shareLimitNote);showLimit("fx",p.minFx,"",()=>en?"Holding concession and tariff share unchanged":"讓價與關稅分攤不變");
}
// A horizontal waterfall: every leg starts at the last balance, on one scale that
// includes zero, the target and every cumulative balance (including losses).
// Geometry uses SVG attributes so the site's restrictive CSP remains intact.
function renderBridge(drivers,x,p){
  const t=strings[lang],en=lang==="en",rows=[{key:"base",label:t.baseContribution,from:0,to:x.baseProfit,amount:x.baseProfit,total:true}];
  let balance=x.baseProfit;
  for(const [key,value] of drivers){
    const prior=balance;balance+=value;
    rows.push({key,label:t[key+"Driver"],from:prior,to:balance,amount:value,total:false});
  }
  rows.push({key:"scenario",label:t.currentContribution,from:0,to:x.profit,amount:x.profit,total:true});
  const values=[0,p.target,...rows.flatMap(r=>[r.from,r.to])],low=Math.min(...values),high=Math.max(...values),span=high-low||1;
  const pos=n=>6+988*(n-low)/span;
  const svgEl=(tag,attrs)=>{const node=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [key,val] of Object.entries(attrs))node.setAttribute(key,String(val));return node};
  $("bridge-legend").textContent=(en?"Dashed: target ":"虛線：目標 ")+currency(p.target)+(en?" · Thin: zero · Each change starts at the preceding balance.":" · 細線：零 · 每項變動承接上一段餘額。");
  const list=rows.map(r=>{
    const li=document.createElement("li"),caption=document.createElement("div"),label=document.createElement("span"),val=document.createElement("b");
    li.dataset.bridgeKey=r.key;li.dataset.from=String(r.from);li.dataset.to=String(r.to);
    if(r.total)li.classList.add("bridge-total");
    label.textContent=r.label;val.textContent=r.total?currency(r.amount):delta(r.amount);caption.className="bridge-caption";caption.append(label,val);
    const track=svgEl("svg",{viewBox:"0 0 1000 16",preserveAspectRatio:"none",class:"bridge-track","aria-hidden":"true"});
    const a=pos(r.from),b=pos(r.to),tone=r.key==="base"?"base":r.amount<0?"loss":r.amount>0?"gain":"unchanged";
    track.append(svgEl("rect",{class:"bridge-rail",x:6,y:3,width:988,height:10,rx:3}),svgEl("line",{class:"bridge-zero",x1:pos(0),x2:pos(0),y1:0,y2:16,"vector-effect":"non-scaling-stroke"}));
    track.append(svgEl("rect",{class:"bridge-bar "+tone,x:Math.min(a,b),y:3,width:Math.abs(b-a),height:10,rx:2}));
    // Endpoints remain identifiable even for a tiny or zero amount; never exaggerate bar width.
    track.append(svgEl("line",{class:"bridge-end "+tone,x1:b,x2:b,y1:3,y2:13,"vector-effect":"non-scaling-stroke"}));
    track.append(svgEl("line",{class:"bridge-target",x1:pos(p.target),x2:pos(p.target),y1:0,y2:16,"vector-effect":"non-scaling-stroke"}));
    li.append(caption,track);return li;
  });
  $("drivers").replaceChildren(...list);
  $("bridge-gap").textContent=p.headroom<0?t.gapShort+" "+currency(-p.headroom):p.headroom===0?(en?"Exactly at target.":"剛好達到目標。"):t.gapGood+" "+currency(p.headroom);
  $("bridge-gap").classList.toggle("bridge-deficit",p.headroom<0);
}
function clearOrder(){
  $("input-error").hidden=false;$("input-error").textContent=strings[lang].invalid;document.querySelector("[data-t=businessSub]").textContent=strings[lang].invalid;document.querySelector("[data-t=tariffNote]").textContent=strings[lang].invalid;$("protect-margin").classList.remove("margin-fail");
  for(const id of ["revenue","interest","profit","revenue-delta","interest-delta","profit-delta","biggest","base-contribution","current-contribution","target-contribution","target-gap","discount-limit","share-limit","fx-limit","tariff-breakdown"])$(id).textContent="—";
  $("margin-status").textContent=strings[lang].invalid;$("gap-label").textContent=strings[lang].targetContribution;for(const id of ["discount-limit-note","share-limit-note","fx-limit-note","business-insight"])$(id).textContent="";$("drivers").replaceChildren();$("bridge-legend").textContent="";$("bridge-gap").textContent="";$("bridge-gap").classList.remove("bridge-deficit");promptText="";$("ai-prompt").value="";invalidateCopy();
}
function render(){
  if(document.body.classList.contains('reviewing')) return
  if(appliedLot){
    const en=lang==='en'
    const source=samples.find(([id])=>id===appliedLot.id)[en?2:1]
    const route=routes.get(appliedLot.route)[+en]
    $("lot-source").textContent=(en?'Adapted from Station · ':'雷達站試算起點 · ')+source+' · '+route+' · '+num(appliedLot.qty)+' × USD '+num(appliedLot.price,2)
    $("lot-back").href='../trade-station/?lang='+lang+'&case='+appliedLot.id+'&stop=make'
    $("lot-back").textContent=en?'Return to my order →':'帶回原訂單 →'
  }
  const s=readScenario(),o=s.order,t=strings[lang],en=lang==="en";renderStock(s);
  const bad=invalidOrder(o),els=document.querySelectorAll("[data-order]");els.forEach(el=>el.setAttribute("aria-invalid",String(bad.includes(el.dataset.order))));
  $("custom-share-row").hidden=$("share").value!=="custom";
  const invalidPrecise=["fx","loan","discount",...( $("share").value==="custom"?["share"]:[])].filter(k=>!Number.isFinite(s[k]));for(const k of ["fx","loan","discount","share"])$(k+"-exact").setAttribute("aria-invalid",String(invalidPrecise.includes(k)));
  if(bad.length||invalidPrecise.length){clearOrder();return}
  $("input-error").hidden=true;
  const x=calculate(s),p=protectMargin(s);

  document.querySelector("[data-t=businessSub]").textContent=en?"Order USD "+num(o.usdSales,2)+" · Local cost "+currency(o.localCosts)+" · Loan "+currency(o.debt)+" / "+num(o.days)+" days":"訂單 USD "+num(o.usdSales,2)+" · 台幣成本 "+currency(o.localCosts)+" · 融資 "+currency(o.debt)+"／"+num(o.days)+" 天";
  document.querySelector("[data-t=tariffNote]").textContent=en?"Assumed customs value = original order USD "+num(o.usdSales,2)+". Actual tariff, customs valuation, economic burden and importer obligations need verification.":"假設課稅價值為原訂單 USD "+num(o.usdSales,2)+"。實際稅則、課稅基礎、負擔及進口責任須另查。";
  $("tariff-out").textContent=s.tariff+"%";document.querySelector("[data-t=interest]").textContent=en?num(o.days)+"-day interest (NT$)":num(o.days)+" 天利息";
  $("revenue").textContent=currency(x.revenue);$("interest").textContent=currency(x.interest);$("profit").textContent=currency(x.profit);
  for(const [id,val] of [["revenue-delta",x.revenueDelta],["interest-delta",x.interestDelta],["profit-delta",x.profitDelta]])$(id).textContent=(en?"vs baseline: ":"較基準：")+delta(val);
  $("tariff-breakdown").textContent=(en?"Buyer burden: USD ":"買方負擔：USD ")+num(x.buyerTariffUSD,2)+(en?" · Seller burden: ":"；賣方負擔：")+currency(x.sellerTariff);
  const drivers=Object.entries(x.drivers),max=Math.max(...drivers.map(([,v])=>Math.abs(v)));
  $("biggest").textContent=max===0?(en?"No change from baseline.":"與基準無差異。"):t.biggestLabel+drivers.filter(([,v])=>Math.abs(v)===max).map(([key,v])=>t[key+"Driver"]+" "+delta(v)).join(en?" / ":"、");
  renderBridge(drivers,x,p);
  $("business-insight").textContent=s.share===0&&s.tariff>0?(en?"The buyer pays the assumed tariff, but may still request a concession. Confirm terms before promising a price.":"即使由買方負擔關稅，也可能要求讓價。先確認成本分攤及報價條件，再作承諾。"):(en?"Tariff allocation or concessions may outweigh a rate move. Each assumption is independent.":"關稅分攤或讓價可能遠超一碼升息的影響；每項假設獨立。");
  renderProtect(s,x,p);promptText=negotiationPrompt({scenario:s,result:x,limits:p,lang});$("ai-prompt").value=promptText;$("copy-prompt").disabled=!$("copy-approved").checked;
}
function changed(){$("order-note").textContent="";invalidateCopy();render()}
function resetOrder(){
  $("order-note").textContent="";
  appliedLot=null
  $("lot-origin").hidden=true
  document.querySelectorAll("[data-order]").forEach(el=>el.value=String(base[el.dataset.order]));$("tariff").value=10;$("share").value=0;$("share-exact").value=50;setExact("discount",0);
  setExact("fx",presets[chosen].fx);
  setExact("loan",presets[chosen].loan);
  changed();
}
function resetAll(){
  resetOrder();
  setPreset("hike");
  $("choices").querySelector("[data-choice=hike]").focus({preventScroll:true});
  window.scrollTo({top:0,behavior:"instant"});
}
document.querySelectorAll("[data-choice]").forEach(b=>b.addEventListener("click",()=>setPreset(b.dataset.choice)));
["growth","pe","tariff"].forEach(id=>$(id).addEventListener("input",changed));
for(const id of ["fx","loan","discount"]){
  $(id).addEventListener("input",()=>{$(id+"-exact").value=$(id).value;changed()});
  $(id+"-exact").addEventListener("input",()=>{syncSlider(id,readNum($(id+"-exact")));changed()});
}
document.querySelectorAll("[data-order]").forEach(el=>el.addEventListener("input",()=>{for(const id of ["fx","loan","discount"])syncSlider(id,readNum($(id+"-exact")));changed()}));
$("share").addEventListener("change",changed);$("share-exact").addEventListener("input",changed);
$("language").addEventListener("click",()=>{lang=lang==="zh"?"en":"zh";translate()});
$("reset").addEventListener("click",resetAll);
$("order-jump").addEventListener("click",()=>{
  $("my-order").open=true;
  $("order-usdSales").focus({preventScroll:true});
  $("my-order").scrollIntoView({block:"start",behavior:"instant"});
});
$("order-reset").addEventListener("click",()=>{
  resetOrder();
  $("order-note").textContent=lang==="en"?"Demo order restored. Scenario unchanged.":"已恢復示範訂單，利率情境不變。";
  $("order-reset").focus({preventScroll:true});
  $("order-reset").scrollIntoView({block:"nearest",behavior:"instant"});
});
$("copy-approved").addEventListener("change",()=>{$("copy-prompt").disabled=!promptText||!$("copy-approved").checked;$("copy-status").textContent=""});
$("copy-prompt").addEventListener("click",async()=>{if(!promptText||!$("copy-approved").checked)return;try{await navigator.clipboard.writeText(promptText);$("copy-status").textContent=strings[lang].copied}catch{$("ai-prompt").focus();$("ai-prompt").select();$("copy-status").textContent=strings[lang].copyFallback}});
$("lot-back").addEventListener("click", event => {
  if (!appliedLot || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  const scenario = readScenario()
  const sameOrder = scenario.order.usdSales === appliedLot.sales
  const valid = !invalidOrder(scenario.order).length &&
    [scenario.fx, scenario.loan, scenario.discount, scenario.share].every(Number.isFinite)
  const result = valid && sameOrder ? { fx: scenario.fx, profit: calculate(scenario).profit } : null
  try {
    if (returnToStation(appliedLot, lang, result)) return
  } catch {
    // The browser may have disabled tab storage after the transfer.
  }
  $("lot-source").textContent = lang === "zh"
    ? "暫存已失效。請用瀏覽器返回，或在雷達站打開已存的案件檔。"
    : "The draft is unavailable. Go back in your browser or open your saved Station file."
})
function startDemo(){setPreset(chosen);translate()}
function applyLot(order,lot){
  appliedLot=lot
  $("lot-origin").hidden=false
  for(const el of document.querySelectorAll("[data-order]")) el.value=order[el.dataset.order]
  $("tariff").value=0
  $("share").value=0
  setExact('discount',0)
  setPreset('hold')
  translate()
  $("my-order").open=true
  $("order-fx").focus({preventScroll:true})
  $("lot-origin").scrollIntoView({block:'start'})
}
if(location.hash.startsWith('#lot-')){
  review=await reviewLot(()=>lang,applyLot,startDemo)
  translate()
}else startDemo()
