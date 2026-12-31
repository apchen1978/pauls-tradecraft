import {decisionNote} from '../trade-radar/find/decision-model.js?v=auto'
import {readFunding,ledger,minimum,number} from './order-funding.js?v=auto'
import {readFx,protection} from '../after-rate-decision/order-fx.js?v=auto'
import {usd,risks} from '../trade-radar/find/triangle-model.js?v=auto'
import {esc} from '../trade-radar/lesson/desk.js?v=1'
import {finalDecision} from './final-decision.js?v=auto'
import {matchesRoot,bookFor} from '../trade-radar/find/counter-model.js?v=auto'
import {counterLab} from '../trade-radar/find/counter-lab.js?v=auto'
import {openChallenge,compareNote} from '../trade-radar/find/challenge.js?v=auto'
import {reopen} from './reopen.js?v=auto'
import {brief} from './order-brief.js?v=auto'

const labels={
 quote:['試報單價 USD','Proposed price USD'],cash:['可動用資金 USD','Cash available USD'],deposit:['買家預付 %','Buyer advance %'],
 supplier:['工廠訂金 %','Supplier deposit %'],credit:['出貨後幾天付廠款','Pay factory after dispatch (days)'],
 collection:['到貨後幾天收尾款','Collect after arrival (days)'],apr:['借款年利率 %','Borrowing APR %'],
 base:['基準 USD/TWD','Base USD/TWD'],rate:['壓力 USD/TWD','Stress USD/TWD'],cut:['尾款再讓 %','Discount on balance %'],
 floating:['未鎖匯廠款 USD','Unhedged payable USD'],target:['最低目標貢獻 NT$','Target contribution NT$']
}
const flowNames={advance:['買方預付','Buyer advance'],upfront:['付工廠訂金','Factory deposit'],extra:['另付費用','Other costs'],payable:['付工廠尾款','Factory balance'],collect:['收買方尾款','Customer balance']}
const unit=n=>'US'+usd(n)
const nt=n=>(n<0?'−':'')+'NT$'+Math.abs(n).toLocaleString('en-US')
const pct=n=>n===null?'—':n+'%'
const btn=(id,label,css='')=>`<button type="button" id="fd-${id}" class="${css}">${label}</button>`
const stat=(label,value)=>`<div><small>${label}</small><b>${value}</b></div>`
const ages=()=>Date.now()+10*60*1000

export function workspace(packet,zh,origin,resume){
 const {ticket:x,terms:c}=packet
 const t=(a,b)=>zh?a:b
 const label=k=>t(...labels[k])
 const dialog=document.createElement('dialog')
 dialog.className='fund62';dialog.setAttribute('aria-labelledby','fd-title')
 document.body.append(dialog)
 const find=s=>dialog.querySelector(s)
 let lab={book:resume?.book||null}
 let challenge=null
 let v={},stage=4,demo=false,edited=false,approved=false,previous=null,proposal=null,action=null,stop,expires
 if(resume){
   challenge=resume.challenge||null
   v={...resume.v};demo=resume.demo;edited=resume.edited
   const f=readFunding(v,c.price)
   if(lab.book&&(!f||!matchesRoot(lab.book,packet,f)))lab.book=null
   const last=resume.last
   if(f&&last&&['deposit','credit','cut'].includes(last.key)){
     const raw={...v,[last.key]:last.from}
     const prior=readFunding(raw,c.price)
     if(prior){
       const l=ledger(packet,prior),fx=readFx(raw,l)
       if(!last.fx||fx)previous={bank:l.bank,value:last.fx?protection(packet,prior,fx).value:null,key:last.key,from:last.from,to:v[last.key]}
     }
   }
   if(f&&resume.stage>=5){
     approved=true
     stage=resume.stage===6&&readFx(v,ledger(packet,f))?6:5
   }
 }
 function resumeFinal(){
   if(lab.book?.review&&funding())finalDecision({packet,values:funding(),book:lab.book,limits:lab.limits||{},zh,resume:true,back:render})
 }
 function prepareLab(){
   lab.refresh=()=>{if(dialog.open)update()}
   lab.fx={base:v.base,rate:v.rate,cut:v.cut,target:v.target,sample:demo}
 }
 const closeTalk=()=>{stop?.();stop=null;proposal=null;action=null}
 const funding=()=>readFunding(v,c.price)
 const value=()=>{
   const f=funding()
   if(!f)return null
   const l=ledger(packet,f)
   const fx=readFx(v,l)
   return {f,l,fx,result:fx?protection(packet,f,fx):null}
 }

 const stageNames=()=>zh?['找買家','比工廠','談條件','算資金','守利潤','做決策']:['Buyer','Factory','Terms','Funding','FX','Brief']
 const inputs=keys=>keys.map(k=>`<label>${label(k)}<input autocomplete="off" inputmode="${['credit','collection','target'].includes(k)?'numeric':'decimal'}" data-k="${k}" maxlength="15" placeholder="${t('待填','Required')}" value="${esc(v[k]??'')}"></label>`).join('')
 const stageButton=(n,i)=>i<3?`<span><b>0${i+1}</b>${n}</span>`:`<button data-page="${i+1}" ${i+1===stage?'aria-current="step"':''} ${(i>=4&&(!approved||!funding()))||(i===5&&!value()?.result)?'disabled':''}><b>0${i+1}</b>${n}</button>`
 function render(){
   const title=stage===4?t('離港之前','Before Sailing'):stage===5?t('一碼之後','After the Rate Decision'):t('主管決策簡報','Executive Decision Brief')
   dialog.innerHTML=`<header><div class="fd-top"><small>TRADE RADAR</small><div><button data-room-save>${t('儲存','Save')}</button>${btn('lang',t('EN','中文'))}${btn('close',t('回比較 ×','Close ×'))}</div></div>
   <h2 id="fd-title">${title}</h2><p>${esc(x.label)}　/　${esc(packet.market)} · ${x.qty.toLocaleString('en-US')} ${t('件','units')}　/　${x.lane} → C　·　${t('模擬提案，尚未核准','Trial proposal · Pending review')}</p>
   <nav>${stageNames().map(stageButton).join('')}</nav></header>
   <div class="fd-main">${stage===6?'':`<div id="fd-glance"></div><div class="fd-grid">
    <section><div class="fd-top"><h3>${stage===4?t('先核對付款條件','Check payment terms'):t('壓力測試','Stress test')}</h3>${btn('sample',t('填入示範值','Use sample inputs'))}</div>
     <p>${stage===4?t('買方單價上限 '+unit(c.price)+'。請填試報價，兩者可能不同。','Buyer cap '+unit(c.price)+'. Enter a proposed price separately.'):t('工廠尾款中仍受匯率影響的金額。全數已固定才填 0。','Enter the unpaid factory balance exposed to FX. Use 0 only if fully fixed.')}</p>
     <div class="fd-fields">${inputs(stage===4?['quote','cash','deposit','supplier','credit','collection','apr']:['base','rate','floating','cut','target'])}</div>
     ${stage===5?`<div class="fd-actions fd-rate">${btn('locked',t('全額已固定','All fixed'))}${btn('open',t('廠款全未鎖匯','Entire balance open'))}</div>`:''}
     <p id="fd-status"></p>${packet.industry?.decision?`<p class="ii-trace">${esc(decisionNote(packet.industry.decision,c.make+c.transit,t))}</p>`:''}<div id="gd-choice"></div><div class="fd-actions">${btn('reset',t('清除本案試算','Clear calculations'))}${btn('next',stage===4?t('確認條件，試匯率 →','Confirm & test FX →'):t('先看 C 案簡報 →','Preview C brief →'),'fd-go')}</div>
     <details><summary>${t('試算口徑與限制','How this works')}</summary><p>${t('美元收支。第 0 天先收預付、再付訂金。出貨日付另費，其餘同日先付後收。超出可用資金才按日計單利，一年 365 天，算到末筆現金流。折讓只作用於尾款。匯率壓測用同一情境匯率換算未收與未鎖定應付，其餘按基準，非實際避險。未列稅費、逾期與期末欠款後續利息不計。','USD flows. Day zero advance precedes deposit. Extras due on dispatch. Otherwise pay before collecting. Simple interest on daily borrowing through the last event, 365-day year. Discount applies only to the buyer balance. Stress unpaid receipts and unhedged payables at the same rate, other flows at base. No hedge assumed. Excludes unlisted tax, delays and later interest on residual debt.')}</p></details>
    </section><section id="fd-data" aria-live="polite"></section></div>
    <div id="fd-options"></div><div id="fd-talk"></div>`}
    <div id="fd-paper"></div></div>`
   update()
   dialog.scrollTop=0
 }
 function timeline(l){
   return `<div class="fd-ledger">${l.flows.map(f=>`<div><b>D${f.day}</b><span>${t(...flowNames[f.id])}</span><strong class="${f.n<0?'out':''}">${f.n>0?'+':''}${usd(f.n)}</strong></div>`).join('')}</div>`
 }
 function chart(r){
   const data=[[t('基準差額','Base'),r.gross],[t('扣利息','Interest'),r.funded],[t('匯率變動','FX'),r.stressed],[t('尾款讓價','Discount'),r.value]]
   const min=Math.min(0,...data.map(row=>row[1])),max=Math.max(0,...data.map(row=>row[1]))
   const pos=v=>100*(v-min)/(max-min||1)
   return `<div class="fd-falls">${data.map(([k,n],i)=>{
     const last=i?data[i-1][1]:0,change=n-last
     return `<div><span>${k}</span><span class="fd-bar"><i style="left:${pos(Math.min(n,last))}%;width:${Math.abs(pos(n)-pos(last))}%" class="${change<0?'loss':''}"></i></span><b>${change>0&&i?'+':''}${nt(change)}</b></div>`
   }).join('')}</div>`
 }
 function summary(data){
   const {l,f,result:r}=data
   if(stage===4){
     const min=minimum(packet,f)
     const room=Math.round(f.cash*100)-l.peak
     return `<div class="fd-highlight"><small>${room<0?t('最高資金缺口','Peak funding gap'):t('最低資金餘裕','Minimum headroom')}</small><h3>${unit(Math.abs(room))}</h3><div class="fd-kpis">${stat(t('訂單金額','Sales'),usd(l.sales))}${stat(t('整批支出','Lot spend'),usd(l.spend))}${stat(t('預估利息','Interest'),usd(l.interest))}</div></div>
     <p>${t('借款 '+l.days+' 天 · 不借款最低預付 ','Borrowing for '+l.days+' days · Advance to avoid debt ')}<b>${min===null?t('全額仍不足','Even 100% falls short'):pct(min)}</b></p>
     ${timeline(l)}<p>${t('此站按試報價，未扣下一站的尾款折讓。','Before any additional discount in the FX test.')}</p>`
   }
   return `<div class="fd-highlight"><small>${t('壓力情境貢獻 · 非淨利','Stressed contribution · Before unlisted costs')}</small><h3>${nt(r.value)}</h3><p>${t('與目標相差 ','Against target ')}${nt(r.value-data.fx.target)} · ${t('淨美元曝險 ','Net USD ')}${usd(r.net)}</p></div>
   ${chart(r)}
   <div class="fd-ledger">
   <div>${t('上限內最低試報價','Minimum quote within cap')}<b>${r.quote===null?t('上限內無解','Above cap'):unit(r.quote)}</b></div>
   <div>${t('尾款最多可讓','Maximum balance discount')}<b>${!l.open?t('已收清','Paid in full'):r.discount===null?t('不讓也不足','Target missed at 0%'):pct(r.discount)}</b></div>
   <div>${r.net<0?t('最高匯率','Maximum FX'):t('最低匯率','Minimum FX')}<b>${!r.net?t('無淨曝險','No net exposure'):r.bound===null?t('範圍內無解','Outside range'):r.bound.toFixed(4)}</b></div></div>
   <p>${t('匯率範圍 0.0001–200。反推時只動一個條件。','FX range 0.0001–200. Each limit varies one term at a time.')}</p>`
 }
 function update(){
   const data=value()
   if(stage===6){
     find('#fd-paper').innerHTML=`<div class="gd-revisit">${btn('guided',lab.book?.review?t('繼續交易復盤','Resume assessment'):t('再談一步，看交易復盤','One More Move · Review the deal')+' →','fd-go')}</div>`+brief(packet,data,t,{demo,edited,previous,alternative:compareNote(packet,data.f,challenge,t)})
     return
   }
   const ready=stage===4?!!data:!!data?.result
   find('#fd-next').disabled=!ready
   const diff=data?.result?data.result.value-data.fx.target:0
   const explain=diff<0?t('距離目標還差 ','Below target by ')+nt(-diff):t('達標，餘裕 ','Cushion above target ')+nt(diff)
   const review=lab.book?.review
   find('#gd-choice').innerHTML=!ready?'':stage===4?`<div class="gd-small">${btn('compareNow',t('想少借一點？比較替代方案 →','Need less funding? Compare alternatives →'))}</div>`:
    `<section class="gd-choice"><small>ONE MORE MOVE</small><h3>${explain}</h3>
    <p>${diff<0?t('再談一次，哪一項條件最值得改？','Which single change would close the gap?'):t('再查交期、餘貨與證據，才知道能不能接。','Check delivery, stock and evidence before committing.')}</p>
    ${btn('guided',review?t('續評方案 ','Resume ')+String.fromCharCode(67+review.chosen):t('再談一項條件','Test one more term')+'　↗','fd-go')}
    ${btn('versions',t('比較還價版本','Compare offers'))}</section>`
   const step=find('[data-page="6"]')
   step.disabled=!approved||!data?.result
   find('[data-page="5"]').disabled=!approved
   find('#fd-status').textContent=!ready?(stage===4?t('請補齊條件。報價須在上限內，天數 0–365，比例 0–100%。','Complete the terms. Price within cap, days 0–365 and percentages 0–100.'):t('請核對匯率、折讓、目標及未鎖匯金額。最多 US$'+((data.l.due?data.l.payable:0)/100).toLocaleString('en-US'),'Check FX, discount, target and exposure. Payable limit '+unit(data.l.due?data.l.payable:0))):
    (demo?t('含示範假設','Includes sample assumptions'):t('自行輸入的試算','User assumptions'))+(edited?t(' · 已調整',' · Edited'):'')
   const glance=find('#fd-glance')
   const available=data?Math.round(data.f.cash*100)-data.l.peak:0
   glance.innerHTML=ready?`<div>${stage===4?(available<0?t('最高資金缺口','Peak funding gap'):t('最低資金餘裕','Cash headroom')):t('壓測貢獻','Stress contribution')} <b>${stage===4?unit(Math.abs(available)):nt(data.result.value)}</b></div>${btn('jump',t('回談 ↓','Negotiate ↓'))}`:''
   find('#fd-data').innerHTML=ready?summary(data):`<div class="fd-highlight"><small>${t('從方案 C 帶入','From plan C')}</small><h3>${unit(x.qty*c.price)}</h3><p>${t('按單價上限估算，尚非成交金額。','At the price cap. No sale confirmed.')}</p><div class="fd-kpis">${stat(t('工廠單價','Factory'),usd(c.unit))}${stat(t('整批支出','Lot spend'),usd(c.unit*Math.max(c.moq,x.qty)+c.extra))}${stat(t('預計到貨','Arrival'),'D'+(c.make+c.transit))}</div></div><h3>${t('先查什麼？','What to verify')}</h3><p>${risks(x,c,t)}</p><p>${t('請核對客戶收款、工廠付款和可用資金。空白欄位不當成零。','Check receipts, supplier payments and available cash. Blanks are unknown.')}</p>`
   find('#fd-options').innerHTML=ready?`<div class="challenge-entry"><small>CHALLENGE THE DEAL</small><h3>${t('除了多收訂金，還有別的路嗎？','What if the deposit stays the same?')}</h3>
      <p>${compareNote(packet,data.f,challenge,t)||t('同一份付款時間表，換個條件試算。','Try another lever on the same payment calendar.')}</p>
      ${btn('challenge',t('比較替代方案','Compare alternatives')+' →')} ${btn('lab',t('還價與版本比較','Counteroffer Lab')+' ↗')}${lab.book?.review?btn('resumeFinal',t('繼續財務評估','Resume assessment')+' · '+String.fromCharCode(67+lab.book.review.chosen)):''}${challenge?btn('forget',t('移除備案','Remove note')):''}</div>`:''
   find('#fd-talk').innerHTML=ready?talk(data):''
 }
 function talk(data){
   const {l,result:r}=data
   const advice=stage===4?(l.bank?t('先比提高預付與延後付廠款，哪個能縮短借款天數？','Would an advance or later supplier payment reduce borrowing days?'):t('額度足夠仍須核對收款日，試算不代表買家同意。','Funding fits. Verify receipt dates before relying on these terms.')):
     r.net<0?t('未鎖匯應付大於未收款，美元上漲也會壓縮貢獻。','Open payables exceed receipts. A stronger dollar can hurt contribution.'):t('先看尾款讓價上限，再決定願意交換哪個條件。','Check discount headroom before choosing a concession.')
   const prior=previous?`<p>${t('上次回談 · 資金缺口 ','Last round · Gap ')}${unit(previous.bank)} → ${unit(l.bank)}${r&&previous.value!=null?' · '+nt(previous.value)+' → '+nt(r.value):''}</p>`:''
   return `<small>WELL SAID　/　${t('私人策略室','PRIVATE STRATEGY')}</small><h3>${t('帶著數字回談判桌','Back to the table')}</h3><p>${advice}</p>${prior}
   <p>${t('只帶你選擇的提議。資金缺口、成本與底線留在這裡。','Share only the proposed term. Your gap, costs and target stay here.')}</p>
   <div class="fd-actions">${btn('deposit',t('買方 · 提高預付','Buyer · Advance'))}${btn('credit',t('工廠 · 延後付款','Factory · Terms'))}${stage===5&&l.open?btn('cut',t('買方 · 守住讓價','Buyer · Discount')):''}</div>
   <div id="fd-counter"></div>`
 }
 function choose(key,override){
   closeTalk()
   const data=value(),f=data.f
   const min=minimum(packet,f)
   const proposed=key==='deposit'?Math.min(100,Math.max(f.deposit,Math.ceil((min??100)/5)*5)):key==='credit'?Math.min(365,Math.max(f.credit,c.transit+f.collection+1)):Math.min(Math.max(0,data.fx.cut-1),data.result.discount??0)
   action=key
   find('#fd-counter').innerHTML=`<label>${label(key)}<input id="fd-propose" inputmode="decimal" maxlength="7" value="${override??proposed}"></label>
   <p>${t('新開一桌練習。只提供品類、談判方向與此數字，不帶舊對話。','A fresh round. Only product category, request type and this number leave the page.')}</p>
   ${btn('send',t('預覽無誤，進 Well Said','Confirm & open Well Said')+' ↗')}<p id="fd-answer" role="status"></p>`
   find('#fd-propose').focus()
 }
 function send(){
   const k=action,n=number(find('#fd-propose').value,k==='credit'?365:100,k==='credit'?0:2)
   const slot=find('#fd-answer')
   if(n===null){slot.textContent=t('請核對條件範圍。','Check the proposed value.');return}
   find('#fd-propose').disabled=true
   find('#fd-send').disabled=true
   slot.textContent=t('請在新分頁練習，回來再核對。','Practise in the new tab and return to review.')
   const expire=()=>{slot.textContent=t('分頁關閉、逾時或未開啟。請重選提案。','Closed, expired or blocked. Choose the request again.')}
   expires=ages()
   stop=reopen(origin,zh,x.kind,k,n,answer=>{
     if(Date.now()>expires||action!==k||!dialog.open)return expire()
     proposal=answer
     const newer={...v,[k]:String(answer)}
     const f=readFunding(newer,c.price),l=ledger(packet,f)
     const fx=readFx(newer,l)
     const effect=stage===5&&fx?protection(packet,f,fx):null
     slot.innerHTML=`${t('模擬回覆，非核准','Trial only')} · ${label(k)}　${esc(v[k])} → ${answer} · ${t('資金缺口 ','Gap ')}${unit(l.bank)} ${effect?' · '+nt(effect.value):''}　${btn('apply',t('套用試算','Apply trial'))} ${btn('cancel',t('保留原案','Keep original'))}`
     slot.scrollIntoView({block:'nearest'})
   },expire)
 }

 function sample(){
   const price=Math.min(c.price,Math.max(1,c.price-40))/100
   const cost=((Math.max(x.qty,c.moq)*c.unit)+c.extra)/100
   const known=x.kind==='hotel'
   if(stage===4){
     challenge=null
     v={quote:price,cash:known?1500:Math.round(cost*.4),deposit:30,supplier:30,credit:0,collection:30,apr:5}
     approved=false;previous=null
   }else {
     if(previous?.value!=null)previous=null
     Object.assign(v,{base:33,rate:31,cut:value().l.open?2:0,floating:0,target:known?15000:Math.round(Math.max(0,(value().l.sales-value().l.spend)/100*26))})
   }
   demo=true;edited=!!previous;render()
 }
 dialog.addEventListener('input',e=>{
   const k=e.target.dataset.k
   if(!k)return
   closeTalk();v[k]=e.target.value;edited=true
   if(stage===4||previous?.value!=null)previous=null
   if(stage===4){lab={limits:lab.limits};challenge=null;approved=false;if(['supplier','credit'].includes(k))v.floating=''}
   update()
 })
 dialog.addEventListener('click',e=>{
   const b=e.target.closest('button')
   if(!b||b.disabled||b.hasAttribute('data-room-save'))return
   const id=b.id.slice(3)
   if(id==='close')return dialog.close()
   if(id==='compareNow')return find('#fd-challenge').click()
   if(id==='versions')return find('#fd-lab').click()
   if(id==='guided'){
     if(!value()?.result)return
     if(lab.book?.review)return resumeFinal()
     closeTalk()
     lab.book??=bookFor(packet,funding())
     finalDecision({packet,values:funding(),book:lab.book,limits:lab.limits||{},zh,fromC:true,defaults:{...v,sample:demo},back:render})
     return
   }
   if(id==='resumeFinal')return resumeFinal()
   if(id==='lab'){
     closeTalk();update();prepareLab()
     counterLab({packet,t,store:lab,values:funding()})
     return
   }
   if(id==='challenge'){
     closeTalk()
     update()
     prepareLab()
     openChallenge({packet,t,store:lab,values:funding(),choice:challenge?.code,price:challenge?.price,
       select:note=>{challenge=note;update();document.dispatchEvent(new Event('roomchange'))},
       choose})
     return
   }
   if(id==='forget'){challenge=null;closeTalk();update();return}
   if(id==='jump'){
     const q=find('#fd-deposit')
     q.focus({preventScroll:true});q.scrollIntoView({block:'center'})
     return
   }
   if(id==='locked'||id==='open'){
     const input=find('[data-k=floating]'),l=value().l
     input.value=id==='open'&&l.due?l.payable/100:0
     input.dispatchEvent(new Event('input',{bubbles:true}))
     return
   }
   if(id==='send')return send()
   if(['deposit','credit','cut'].includes(id))return choose(id)
   if(id==='print')return printPaper()
   if(id==='apply'){
     if(proposal===null||Date.now()>expires){closeTalk();update();return}
     const old=value()
     previous={bank:old.l.bank,value:stage===5?old.result.value:null,key:action,from:v[action],to:proposal}
     if(action==='credit'&&proposal!==Number(v.credit)&&stage===4)delete v.floating
     if(action!=='cut')lab={limits:lab.limits}
     challenge=null
     v[action]=proposal;edited=true
   }
   closeTalk()
   if(id==='sample'){if(stage===4)lab={limits:lab.limits};return sample()}
   if(id==='lang')zh=!zh
   if(id==='reset'){lab={};challenge=null;stage=4;v={};demo=edited=approved=false;previous=null}
   if(id==='next'){if(stage===4)approved=true;stage++}
   if(b.dataset.page)stage=Number(b.dataset.page)
   render()
 })
 function printPaper(){
   document.getElementById('fd-printout')?.remove()
   const clone=find('.fd-sheet').cloneNode(true)
   if(x.label.length+x.spec.length+x.offer.length+packet.market.length>105)clone.classList.add('dense')
   clone.id='fd-printout';document.body.append(clone)
   window.addEventListener('afterprint',()=>clone.remove(),{once:true})
   window.print()
 }
 dialog.addEventListener('close',closeTalk)
 return {snapshot:()=>({book:lab.book||null,v:{...v},stage,demo,edited,challenge,last:previous?{key:previous.key,from:String(previous.from),fx:previous.value!==null}:null}),open(){closeTalk();render();if(!dialog.open)dialog.showModal();resumeFinal()},dispose(){closeTalk();dialog.remove()}}
}