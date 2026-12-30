// What each buyer leaves you with. After the talk, one small sum answers the question the buyer raised, and one
// link leads to the work that goes deeper. Pure arithmetic on example numbers the visitor can change: no market
// data, no forecast, and nothing here feeds scores, ranking or handoffs.
import {bottleTrial} from './trial-model.js?v=auto'
import {relayUrl,scenarioFor} from './relay.js?v=auto'
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const n=(v,d=0)=>v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
const usd=(v,d=0)=>(v<0?'−':'')+'US$'+n(Math.abs(v),d)
const day=(t,v)=>t(`${n(v)} days`,`${n(v)} 天`)

// Each door: ask (heading), fields [key, English, 中文, example, step, minimum], solve(values, re, t) -> {answer, why, rows},
// next: where the same question continues. re is what the buyer reacted to, so the sum uses the visitor's own terms.
export const doors={
  'tools-us':{
    ask:()=>['At 500 sets, how much does a TWD move or duty split leave?','500 組試單，關稅分攤和台幣升值後還留多少？'],
    fields:[['price','DDP price, US$','DDP 單價 US$',28,.5,1],['share','Seller duty share, %','賣方關稅分攤 %',50,10,0],['fx','FX rate, TWD/USD','模擬匯率 台幣／美元',32,.5,20]],
    solve({price,share,fx},re,t){
      const mfg=(13.5+1.2)*32/fx, duty=Math.max(0,price-1.5)*0.24*(share/100)
      const perUnit=price-(mfg+1.5+3.8+duty), rate=(perUnit/price)*100, lot=perUnit*500
      return {
        bad:rate<15,
        answer:t(`Contribution ${rate.toFixed(2)}% (${usd(lot,0)} on 500 sets)`,`調整後邊際貢獻率 ${rate.toFixed(2)}%（500 組約 ${usd(lot,0)}）`),
        why:rate<15
          ?t('Below the 15% floor (example). Lower seller duty share or reprice before quoting DDP; verify actual HTS 8204.12.00 rate for Taiwan origin.','已低於 15% 紅線（示範）。報 DDP 前先調降賣方關稅分攤或改報 FOB，並核實台灣產地 HTS 8204.12.00 稅率。')
          :t('Above the 15% floor at this setting (example). Confirm Importer of Record and TWD/USD validity before locking a DDP quote.','目前設定守住 15% 紅線（示範）。鎖定 DDP 前仍須核對進口商身分與匯率效期。'),
        rows:[
          [t('Effective TWD costs (at FX '+n(fx,1)+')','台幣鎖定成本折美金（匯率 '+n(fx,1)+'）'),usd(mfg,2)],
          [t('Seller duty share (24% demo rate)','賣方分攤關稅（24% 示範稅率）'),usd(duty,2)],
          [t('Est. order contribution (500 sets)','預估邊際貢獻（500 組示範）'),usd(lot,2),rate<15]
        ]
      }
    },
    next:{en:'Test US warehouse split, screws, faucets and CSV import in the full engine.',zh:'到實戰診斷引擎連同螺絲、水龍頭與 CSV 匯入完整試算。',name:['Diagnostic Engine','實戰診斷引擎'],href:l=>`/prototype/trade-radar/?lang=${l}&mode=engine`}
  },
  au:{
    ask:()=>['What does a colour change put at risk?','換品牌色時，有多少成本沒有承購保障？'],
    fields:[['unit','Finished bottle USD','整瓶美元',6,.01,.01],['lid','Extra lid USD','單蓋美元',.8,.01,.01]],
    solve({unit,lid},re,t){
      const lot=bottleTrial(re.route,re.firm)
      const total=lot.openUnits*unit+lot.openParts*lid
      return {bad:total>0,answer:t('Uncovered cost ','未承購成本 ')+usd(total,2),
        why:t('Count the lid in each finished bottle once. Do not count a forecast as a purchase.','整瓶成本已含蓋，只有額外的蓋子另計。預估不算承購。'),
        rows:[[t('Uncovered bottles','未承購整瓶'),n(lot.openUnits)],[t('Uncovered loose lids','未承購單蓋'),n(lot.openParts)]]}
    },
    next:{en:'Check the facility handling the balance.',zh:'查證誰處理未提庫存。',name:['Buyer research','買家研究室'],href:l=>`/prototype/trade-radar/?lang=${l}&research=au&route=lids`}
  },
  jp:{
    ask:re=>re.moq>re.limitQty?[`Split into ${n(re.limitQty)}: does it still pay?`,`拆成 ${n(re.limitQty)} 件，還有得賺嗎？`]:[`A first order of ${n(re.moq)}: does it pay?`,`首批 ${n(re.moq)} 件，有得賺嗎？`],
    fields:[['price','Price per bowl, US$','每件售價 US$',4.2,.1,0],['cost','Goods and packing per bowl, US$','每件貨款＋包裝 US$',2.8,.1,0],['fixed','Fixed cost per shipment, US$','每批固定費用 US$',180,10,0]],
    solve({price,cost,fixed},{moq,limitQty},t){
      const lot=Math.min(moq,limitQty), left=q=>(price-cost)*q-fixed, even=price>cost?Math.ceil(fixed/(price-cost)-1e-9):null
      const here=left(lot)
      const rows=[...new Set([lot,moq])].map(q=>[t(`${n(q)} units`,`${n(q)} 件`),usd(left(q)),left(q)<0])
      if(even) rows.push([t('Break-even lot','打平要幾件'),t(`${n(even)} units`,`${n(even)} 件`)])
      if(here<0) rows.push([t(`Price to break even at ${n(lot)}`,`${n(lot)} 件要賣多少才打平`),usd(Math.ceil((cost+fixed/lot)*100-1e-9)/100,2)])
      return {bad:here<0,answer:here<0?t(`${n(lot)} units lose ${usd(-here)}`,`${n(lot)} 件，倒賠 ${usd(-here)}`):t(`${n(lot)} units leave ${usd(here)}`,`${n(lot)} 件，還剩 ${usd(here)}`),
        why:t(`Papers and handling cost ${usd(fixed)} for every shipment, however small. Every extra shipment adds it again.`,`文件和處理費每批都要 ${usd(fixed)}，不管出幾件。多拆一批，就多付一次。`),rows}
    },
    next:{en:'Two shipments also mean waiting twice for the money. How much do you put up first?',zh:'分兩批出，錢也要等兩次。你得先墊多少？',name:['Before Sailing','離港之前'],href:l=>`/prototype/before-sailing/?lang=${l}&from=radar-jp`}
  },
  sg:{
    ask:re=>['Which day does it reach his warehouse?','到底哪天到他倉庫？'],
    fields:[['sample','Sampling, days','打樣天數',10,1,0],['ship','Shipping, days','運送天數',8,1,0],['clear','Customs and delivery, days','清關＋送貨天數',4,1,0]],
    solve({sample,ship,clear},{days},t){
      const all=sample+days+ship+clear
      return {answer:t(`${day(t,all)}, not ${n(days)}`,`${day(t,all)}，不是 ${n(days)} 天`),
        why:t(`Your ${n(days)} days start when the sample is approved and stop at the factory gate. He counts from today to his own door.`,`你說的 ${n(days)} 天，從樣品確認算起，到出廠為止。他算的是從今天到他家門口。`),
        rows:[[t('Sampling','打樣'),day(t,sample)],[t('Factory','工廠'),day(t,days)],[t('Shipping','運送'),day(t,ship)],[t('Customs and delivery','清關＋送貨'),day(t,clear)]]}
    },
    next:{en:'He is about to tell his client. Can you promise it yet?',zh:'他馬上要回客戶了。這件事現在能答應嗎？',name:['Commercial Decision Desk','商務決策工作台'],href:l=>`https://apchen1978.github.io/commercial-decision-desk/?lang=${l}&guide=0#mode-sample`,out:true}
  },
  ae:{
    ask:()=>['How many rolls does her corridor take?','她那條走廊，要用掉幾卷？'],
    fields:[['wall','Wall length, metres','牆面長度 公尺',40,1,1],['height','Wall height, metres','牆面高度 公尺',2.7,.1,.1],['roll','Roll length, metres','每卷長度 公尺',50,1,1]],
    solve({wall,height,roll},{width},t){
      const w=width==='53'?.53:1.06, strips=Math.ceil(wall/w-1e-9), per=Math.floor(roll/height+1e-9), rolls=per?Math.ceil(strips/per):null
      return {bad:!rolls,answer:rolls?t(`${n(rolls)} rolls, ${n(strips-1)} seams`,`${n(rolls)} 卷，${n(strips-1)} 道接縫`):t('One roll is shorter than the wall is high','一卷還不夠一面牆高'),
        why:t('Every seam puts two strips side by side, so a shade difference shows there first. All these rolls should come from one batch.','每道接縫都是兩幅紙並排，顏色有差，最先在這裡露餡。這幾卷都要同一批。'),
        rows:[[t('Roll width','卷寬'),w===.53?'53 cm':'106 cm'],[t('Strips to hang','要貼幾幅'),n(strips)],[t('Strips from one roll','一卷裁幾幅'),n(per)]]}
    },
    next:{en:'Can this factory keep one batch steady? Check before you name a main supplier.',zh:'這家廠守得住同一批的品質嗎？定主力之前先查。',name:['Supplier Scorecard','供應商評級台'],href:l=>`/prototype/supplier-scorecard/?lang=${l}&from=radar-ae`}
  },
  de:{
    ask:()=>['How long should it be cut, so it still fits after washing?','要裁多長，洗過才不會變短？'],
    fields:[['length','Finished length, cm','完成長度 公分',270,1,1],['shrink','Shrinkage in the wash test, %','洗滌測試縮率 %',3,.5,0]],
    solve({length,shrink},re,t){
      if(shrink>=100) return {bad:true,answer:t('Check the shrinkage figure','請檢查縮率'),why:'',rows:[]}
      const cut=length/(1-shrink/100), short=length*shrink/100
      return {answer:t(`Cut ${n(cut,1)} cm`,`裁 ${n(cut,1)} 公分`),
        why:t(`Cut at ${n(length)} and it comes back ${n(short,1)} cm short. On the wall, that is a gap above the floor.`,`只裁 ${n(length)}，洗完會短 ${n(short,1)} 公分。掛起來，離地就多出一截空隙。`),
        rows:[[t('Before washing','洗前'),n(cut,1)+' cm'],[t('After washing','洗後'),n(length)+' cm'],[t('Extra fabric per panel','每片多用布'),n(cut-length,1)+' cm']]}
    },
    next:{en:'He wants the papers before the price. Put them in one pack.',zh:'他要先看文件，再談價格。把資料收成一份。',name:['Commercial Pack','Commercial Pack 商務交付包'],href:l=>`/commercial-pack/?lang=${l}&product=curtain&from=radar-de`}
  },
  us:{
    ask:()=>['Who pays the postage, and how much is that per case?','郵資你付的話，每個箱子要先留多少？'],
    fields:[['cases','Cases in the order','這批幾個箱子',500,50,1],['broken','Cases that need a part','其中幾個要換零件',10,1,0],['part','Part, US$ each','零件每個 US$',2,.5,0],['post','Postage, US$ each','郵資每件 US$',12,1,0]],
    solve({cases,broken,part,post},re,t){
      const all=broken*(part+post), more=post>=part
      return {answer:t(`Set aside ${usd(all/cases,2)} a case`,`每個箱子先留 ${usd(all/cases,2)}`),
        why:more?t(`The part costs ${usd(part,2)}. Posting it costs ${usd(post,2)}. Ray was right to ask about the postage first.`,`零件 ${usd(part,2)}，寄出去要 ${usd(post,2)}。Ray 先問郵資，是有道理的。`):t('Here the part costs more than the postage, so agree on who supplies the parts.','這裡零件比郵資貴，要先談好零件由誰供應。'),
        rows:[[t('Whole order','整批合計'),usd(all)],[t('Parts','零件'),usd(broken*part)],[t('Postage','郵資'),usd(broken*post)]]}
    },
    next:{en:'Now put that amount into the price. Is the margin still there?',zh:'把這筆錢算進報價，利潤還守得住嗎？',name:['Trade Profit Navigator','貿易利潤導航'],href:l=>`https://apchen1978.github.io/trade-profit-navigator-demo/?case=food-001&lang=${l}&guide=0`,out:true}
  },
  uk:{
    ask:()=>['Two samples, one event: when must each be approved?','兩份樣品，一個活動日：最晚哪天要批？'],
    fields:[['event','Days until the event','離活動還有幾天',75,1,1],['umbrella','Umbrella: making and shipping, days','傘：生產＋運送天數',45,1,0],['bag','Backpack: making and shipping, days','背包：生產＋運送天數',30,1,0]],
    solve({event,umbrella,bag},re,t){
      const u=event-umbrella, b=event-bag, first=Math.min(u,b), late=u<=b?t('the umbrella','傘'):t('the backpack','背包')
      const when=v=>v<0?t(`${n(-v)} days too late`,`已經晚了 ${n(-v)} 天`):t(`within ${n(v)} days`,`${n(v)} 天內`)
      return {bad:first<0,answer:first<0?t(`Already ${n(-first)} days too late`,`已經晚了 ${n(-first)} 天`):t(`Approve ${late} within ${n(first)} days`,`${late}要在 ${n(first)} 天內批准`),
        why:t(`Work back from the event. The slower item, ${late}, has to be approved first. The other can wait a little.`,`從活動日往回推。比較慢的是${late}，要先批；另一份還有一點時間。`),
        rows:[[t('Umbrella sample','傘的樣品'),when(u),u<0],[t('Backpack sample','背包的樣品'),when(b),b<0]]}
    },
    next:{en:'Before you post two samples, decide who pays.',zh:'寄兩份樣品之前，先決定誰出錢。',name:['The sample decision','寄樣決策'],href:l=>`/prototype/trade-radar/?lang=${l}&case=sample`}
  }
}
// The same product in TradeRadar Station, where one case runs from the first question to the ship.
export const stationCase={jp:'jp-pet-bowl',de:'de-curtain',ae:'ae-wallpaper',us:'us-carryon',sg:'sg-backpack',uk:'uk-umbrella',au:'au-flask','tools-us':'us-tools'}
const ENGLISH='https://apchen1978.github.io/well-said/codex/negotiation.html'

// Changed numbers last for this visit, per product, and never leave the page.
const edits={}
export const forgetDoors=()=>{for(const k of Object.keys(edits)) delete edits[k]}
export const valuesOf=(id)=>Object.fromEntries(doors[id].fields.map(([k,,,v])=>[k,edits[id]?.[k]??v]))
const usable=(id,v)=>doors[id].fields.every(([k,,,,,min])=>Number.isFinite(v[k])&&v[k]>=min)

export function renderDoor(host,id,re,zh){
  const d=doors[id], t=(en,cn)=>zh?cn:en, p=pair=>t(...pair), l=zh?'zh':'en'
  host.innerHTML=`<h4>${esc(p(d.ask(re)))}</h4><div class="door-out" aria-live="polite"></div>
    <details class="door-edit"><summary>${t('Use your own numbers','換成你的數字')}</summary><div class="door-fields">${d.fields.map(([k,en,cn,,step,min])=>`<label>${esc(t(en,cn))}<input type="number" data-door-field="${k}" min="${min}" step="${step}" inputmode="decimal"></label>`).join('')}</div></details>
    <a class="door-next" href="${esc(d.next.href(l))}"${d.next.out?' target="_blank" rel="noopener"':''}><span>${esc(t(d.next.en,d.next.zh))}</span><b>${esc(p(d.next.name))} ${d.next.out?'↗':'→'}</b></a>
    <a class="door-english door-station" href="${id==='au'?relayUrl(id,zh,'0',scenarioFor(re.terms)):'/prototype/trade-station/?lang='+l+'&case='+stationCase[id]}">${id==='au'?t('See the lid scenario at the production stop →','帶蓋色與承購情境去看首批損益 →'):t('See this product through all six stops →','看這款產品走完六站 →')}</a>
    <a class="door-english" href="negotiation/?lang=${l}${id==='au'?'':'&case='+id}" target="_blank" rel="noopener noreferrer">${id==='au'?t('The Counteroffer · Read Mia’s message and save a rule ↗','談判的第二步 · 讀 Mia 的來信，收藏談判準則 ↗'):t('The Counteroffer · Practise and save a rule ↗','談判的第二步 · 練習追問，收藏談判準則 ↗')}</a>
    <a class="door-english" href="${ENGLISH}" target="_blank" rel="noopener">${t('Say it in English: practise a negotiation in Well Said ↗','用英文談一次：Well Said 談判實戰室 ↗')}</a>
    <small class="door-note">${t('Each work uses its own sample order.','每件作品各用自己的示範訂單。')}</small>`
  const out=host.querySelector('.door-out')
  const draw=()=>{
    const v=valuesOf(id)
    if(!usable(id,v)){out.innerHTML=`<p class="door-answer is-bad">${t('Fill in every number','請把數字填完整')}</p>`;return}
    const r=d.solve(v,re,t)
    out.innerHTML=`<p class="door-answer ${r.bad?'is-bad':''}">${esc(r.answer)}</p>${r.why?`<p class="door-why">${esc(r.why)}</p>`:''}
      <dl>${r.rows.map(([k,x,bad])=>`<div${bad?' class="is-bad"':''}><dt>${esc(k)}</dt><dd>${esc(x)}</dd></div>`).join('')}</dl>
      <small>${t('Example numbers, not a quote or a forecast.','示範數字，不是報價，也不是預測。')}</small>`
  }
  for(const el of host.querySelectorAll('[data-door-field]')) el.value=valuesOf(id)[el.dataset.doorField]
  // The trial desk listens for input too; these numbers are not supply terms.
  host.oninput=e=>{
    e.stopPropagation()
    const k=e.target.dataset.doorField
    if(k){(edits[id]??={})[k]=e.target.value===''?NaN:Number(e.target.value);draw()}
  }
  draw()
}
