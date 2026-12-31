import {esc} from '../trade-radar/lesson/desk.js?v=auto'
import {tag,maxVersions,moved} from '../trade-radar/find/counter-model.js?v=auto'
import {usd} from '../trade-radar/find/triangle-model.js?v=auto'
import {computePlan,pointSeries,proposed,parseMove} from './final-model.js?v=auto'
import {paper,nt,cash,motto} from './final-paper.js?v=auto'
import {story,bindLesson} from './deal-story.js?v=auto'
import {reopen} from './reopen.js?v=auto'

const origin=location.origin==='http://127.0.0.1:48941'?'http://127.0.0.1:48942':'https://apchen1978.github.io'
const button=(id,title,style='')=>`<button type="button" id="final-${id}" data-fx="${id}" class="${style}">${title}</button>`
const metric=(name,value)=>`<div><small>${name}</small><b>${value}</b></div>`
const pair=(k,v)=>`<div class="fx-row"><span>${k}</span><b>${v}</b></div>`
function numberField(k,title,v){
 return `<label>${title}<input autocomplete="off" data-input="${k}" inputmode="decimal" maxlength="15" value="${esc(v??'')}" placeholder="—"></label>`
}
function graph(a,b,t){
 const A=pointSeries(a.l),B=pointSeries(b.l)
 const end=Math.max(1,A.at(-1).day,B.at(-1).day)
 const ceiling=Math.max(1,a.l.peak,b.l.peak,Math.round(b.f.cash*100))
 const X=d=>12+450*d/end,Y=v=>156-134*v/ceiling
 // Each jump is an actual cash event, including coincident payments and receipts.
 const draw=(series,color,offset)=>`<path fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round" d="M12 156 ${series.map(p=>'H'+X(p.day)+' V'+Y(p.need)).join(' ')} H462"/>
 ${series.map(p=>`<circle cx="${X(p.day)}" cy="${Y(p.need)}" r="${offset}" fill="${color}"/>`).join('')}`
 const cap=Y(Math.round(b.f.cash*100))
 return `<div class="fx-plot"><div class="fx-line"><b>${t('累計墊款','Cash required')}</b><span>USD　 ·　 D0 – D${end}</span></div>
 <svg viewBox="0 0 475 170" role="img" aria-label="${t('按付款日比較墊款，數字見下表','Cash needs by day. See table below.')}">
 <rect x="12" width="450" height="${cap}" fill="#b6573212"/>
 ${[22,67,112,156].map(h=>`<path d="M12 ${h}H462" stroke="#bdcfc8" stroke-dasharray="2 5"/>`).join('')}
 ${draw(A,'#bc8438',4)}${draw(B,'#087269',3)}
 <path d="M12 ${cap}H462" stroke="#b95130" stroke-width="2" stroke-dasharray="6 5"/>
 </svg>
 <p><b class="amber">● ${tag(a.i)}</b>　<b class="pine">● ${tag(b.i)}</b>　<span class="brick">┄ ${t('自有資金','Own cash')} ${cash(Math.round(b.f.cash*100))}</span></p>
 <div class="fx-row"><b>${t('事件','Event')}</b><b>${tag(a.i)}</b><b>${tag(b.i)}</b></div>
 ${Object.entries({advance:t('收預付','Advance'),upfront:t('付訂金','Deposit'),extra:t('付另費','Extras'),payable:t('付廠款','Pay'),collect:t('收尾款','Collect')}).map(([id,label])=>`<div class="fx-row"><span>${label}</span>${[A,B].map(series=>{const q=series.find(p=>p.id===id);return `<b>D${q.day}　${usd(q.n)}</b>`}).join('')}</div>`).join('')}</div>`
}
function singleBridge(b,t){
 const r=b.result
 return `<div class="fx-plot gd-bridge"><h3>${t('這筆訂單剩下多少？','What remains on this order?')}</h3>
 ${pair(t('未扣息差額','Before interest'),nt(r.gross))}
 ${pair(t('借款利息','Interest'),nt(r.funded-r.gross))}
 ${pair(t('匯率影響','FX effect'),nt(r.stressed-r.funded))}
 ${pair(t('讓價影響','Discount'),nt(r.value-r.stressed))}
 ${pair(t('壓測貢獻','Stressed contribution'),nt(r.value))}
 ${pair(t('淨美元曝險','Net USD'),cash(r.net))}</div>`
}
function falls(a,b,t){
 const rows=[[t('原始差額','Before interest'),'gross'],[t('借款利息','Interest'),'funded'],[t('匯率影響','FX effect'),'stressed'],[t('讓價影響','Discount'),'value']]
 const points=[0,...rows.flatMap(([,k])=>[a.result[k],b.result[k]])]
 const lo=Math.min(...points),range=Math.max(...points)-lo||1
 const position=v=>100*(v-lo)/range
 return `<div class="fx-plot"><div class="fx-line"><b>${t('貢獻瀑布圖','Contribution bridge')}</b><span>NT$　<b class="amber">● ${tag(a.i)}</b>　<b class="pine">● ${tag(b.i)}</b></span></div>
 ${rows.map(([label,key],i)=>`<div class="fx-fall"><span>${label}</span><div>${[a,b].map(p=>{
   const last=i?p.result[rows[i-1][1]]:0,next=p.result[key]
   return `<div><i><em style="left:${position(Math.min(last,next))}%;width:${Math.abs(position(next)-position(last))}%"></em></i><b>${nt(next-last)}</b></div>`
 }).join('')}</div></div>`).join('')}
 ${pair(t('壓測貢獻','Stress'),nt(a.result.value)+' → '+nt(b.result.value))}
 ${pair(t('淨美元曝險','Net USD'),usd(a.result.net)+' → '+usd(b.result.net))}</div>`
}
export function finalDecision({packet,values,book,limits={},zh,resume=false,tour=false,fromC=false,back,defaults={}}){
 const x=packet.ticket,rows=book.rows,el=document.createElement('dialog')
 const t=(cn,en)=>zh?cn:en
 const $=s=>el.querySelector(s)
 const state=resume&&book.review?structuredClone(book.review):{
   base:fromC||book.left===book.right?0:book.left,chosen:fromC?0:book.right,stage:fromC?5:3,
   raw:{quote:values.quote,cash:values.cash,apr:values.apr,supplier:values.supplier,base:defaults.base??'',rate:defaults.rate??'',cut:defaults.cut??'',target:defaults.target??'',floating:defaults.floating??''},sample:!!defaults.sample
 }
 const raw=state.raw
 const hasLimits=Object.values(limits).some(v=>v===true||typeof v==='string'&&v.trim())
 const needsLimits=book.review?.recheck&&!hasLimits
 state.recheck=!!(needsLimits||hasLimits)
 if(!resume&&!fromC&&book.review){
   Object.assign(raw,book.review.raw)
   if(state.base!==book.review.base||state.chosen!==book.review.chosen)raw.floating=''
   state.sample=book.review.sample
 }
 let pending=null,stop,action,lesson,firstLook=true
 const release=()=>{stop?.();stop=null;pending=null;action=null}
 const keep=()=>{
   if(tour||state.stage<4)return
   book.review=structuredClone(state)
   document.dispatchEvent(new Event('roomchange'))
 }
 const plan=i=>{
   const p=computePlan(packet,values,rows,i,raw,limits)
   if(p&&needsLimits){p.status='hold';p.issues.push('recheck')}
   return p
 }
 const version=()=>tag(state.chosen)
 const actionName=k=>({deposit:t('提高預付','Advance %'),credit:t('延後付廠款','Supplier days'),cut:t('尾款讓價','Balance discount')})[k]
 const go=(stage)=>{state.stage=stage;keep();render()}
 el.className='final-desk'
 el.setAttribute('aria-labelledby','final-title')
 document.body.append(el)
 function render(){
   release()
   const a=plan(state.base),b=plan(state.chosen)
   if((!a||!b)&&state.stage>4)state.stage=4
   if(state.stage===6&&(!a?.fx||!b?.fx))state.stage=5
   const step=state.stage
   const leaving=el.querySelector('.gd-learn textarea')
   if(leaving)lesson=leaving.value===leaving.defaultValue?undefined:leaving.value
   const name=[t('核對交易版本','Check the selected offer'),t('離港之前','Before Sailing'),t('一碼之後','After the Rate Decision'),t('最終主管決策簡報','Executive decision brief')][step-3]
   el.innerHTML=`<header><div class="fx-line"><small>TRADE RADAR　 /　 THE FINAL DECISION</small><div>${button('lang',t('EN','中文'))}${tour?'':`<button data-room-save>${t('儲存','Save')}</button>`}${button('close',t('返回 ×','Close ×'))}</div></div>
     <h2 id="final-title">${name}</h2><p>${esc(x.label)} · ${x.qty} ${t('件','units')}　/　${state.base===state.chosen?'':t('基準','Reference')+' '+tag(state.base)+' → '}<b>${t('選定','Selected')} ${version()}</b>　·　${t('模擬，未核准','Trial only')}</p>
     <nav>${[t('核對','Review'),t('資金','Cash'),t('匯率','FX'),t('簡報','Brief')].map((n,i)=>`<button data-stage="${3+i}" ${step===3+i?'aria-current="step"':''} ${3+i>step?'disabled':''}>0${3+i}　${n}</button>`).join('')}</nav></header>
     <div id="final-body"></div>`
   if(step===3)review()
   else if(step===6){
    $('#final-body').innerHTML=story(book,b,plan,t)+`<div class="fx-line"><p>${t('本頁依選定條件重算，原案仍保留。','Comparison only. The source deal is unchanged.')}</p>${button('print',t('列印 / 存 PDF','Print / Save PDF'),'primary')}</div>`+paper(packet,book,a,b,t,state.sample,rows[b.i].type==='revision'?plan(rows[b.i].parent):null)
    if(lesson!==undefined)el.querySelector('.gd-learn textarea').value=lesson
    bindLesson(el,t)
   }else{
     $('#final-body').innerHTML=`<div id="final-kpi"></div><div class="fx-columns">
     <section id="final-chart"></section>
     <section><div class="fx-line"><h3>${step===4?t('共用資金假設','Shared assumptions'):t('匯率壓力測試','FX stress test')}</h3>${step===5?button('sample',t('填示範值','Use sample')):''}</div>
     <div class="fx-fields">${(step===4?[['quote',t('試報單價 USD','Quote USD')],['cash',t('自有資金 USD','Cash USD')],['supplier',t('工廠訂金 %','Factory deposit %')],['apr',t('年利率 %','APR %')]]:[['base',t('基準 USD/TWD','Base USD/TWD')],['rate',t('壓測 USD/TWD','Stress USD/TWD')],['cut',t('基準尾款讓價 %','Base discount %')],['floating',t('兩案未鎖匯廠款 USD','Open payable USD')],['target',t('最低貢獻 NT$','Target NT$')]]).map(([k,v])=>numberField(k,v,raw[k])).join('')}</div>
     <p class="fx-hint">${step===4?t('按日計息，預付先收，同日其餘款項先付後收。付款日沿用各版本。','Daily interest. Receive the advance first, then pay before collecting on the same day.'):t('兩案採相同匯率及未鎖匯應付金額。確認廠款已全固定才填 0。回談版本沿用專屬折讓，全額預付免折讓。','Same FX and floating payable for both plans. Enter 0 only if all costs are fixed. Revised cuts stay with the version. No discount on full prepayment.')}</p>
     <div id="final-limits"></div></section></div>
     <div id="final-move"></div><div class="fx-line end">${button('back',t('← 上一步','← Back'))}${button('next',step===4?t('下一步 · 匯率壓測 →','Next · FX stress →'):t('最終主管簡報 →','Executive brief →'),'primary')}</div>`
     update()
   }
   el.scrollTop=0
   if(fromC&&step===5&&firstLook){el.scrollTop=el.scrollHeight;$('#final-move button')?.focus({preventScroll:true})}
   firstLook=false
 }
 function review(){
   const a=plan(state.base),b=plan(state.chosen)
   const both=fn=>fn(a)+'　→　'+fn(b)
   const list=rows.map((r,i)=>`<option value="${i}">${tag(i)} · ${({base:t('原案','Baseline'),ask:t('提案','Offer'),reply:t('還價','Counter'),both:t('組合','Combined'),revision:t('再談','Revision')})[r.type]}</option>`).join('')
   $('#final-body').innerHTML=`${tour?`<div class="gd-intro"><small>THE GUIDED DEAL　 /　${t('獨立示範 · 不改你的交易','PRACTICE · YOUR DEAL STAYS INTACT')}</small>
    <h3>${t('買家要 500 件，工廠卻要做 600 件。','The buyer needs 500. The factory wants a run of 600.')}</h3>
    <p>${t('荷蘭買家希望 38 天內收到防水馬鞍袋。工廠願意少做 50 件，但要加價，多花 5 天。買家也願意提高預付。比較原案 C 和合併兩邊條件的 H 案，看看少借多少、還留幾天驗貨。','A Dutch buyer wants waterproof panniers in 38 days. The factory can cut the run by 50 for a premium and five extra days. The buyer offers a larger advance. Compare C with the combined offer H. What happens to borrowing and inspection time?')}</p></div>`:''}<div class="fx-columns"><section>
    <div class="fx-fields"><label>${t('比較基準','Reference')}<select id="final-base">${list}</select></label><label>${t('選定評估','Evaluate')}<select id="final-pick">${list}</select></label></div>
    <div id="final-diffs">${a&&b?[
      pair(t('起訂量','MOQ'),both(s=>s.order.moq)),pair(t('廠價 USD','Unit USD'),both(s=>usd(s.order.unit))),
      pair(t('新增費用','Added fee'),both(s=>usd(s.order.setup))),pair(t('預付','Advance'),both(s=>s.f.deposit+'%')),
      pair(t('廠款帳期','Supplier credit'),both(s=>s.f.credit+' d')),pair(t('收尾款天數','Collection'),both(s=>s.f.collection+' d')),
      pair(t('尾款讓價','Balance discount'),both(s=>s.cut===null?t('跟隨試算','Use FX input'):s.cut+'%')),
      pair(t('到貨餘裕','Buffer'),both(s=>s.m.slack+' d'))].join(''):t('下一步請補齊付款條件。','Complete the assumptions on the next screen.')}</div></section>
    <section><h3>${t('帶入什麼，哪些要重查？','What carries over?')}</h3>
    <p>${t('沿用承購量、試報價與運輸天數。新增費用只計一次。兩版重新計算資金與匯率，未鎖匯金額需再核對。','Keep order size, quote and transit. Add fees once. Recalculate cash and FX for both versions and check the open payable.')}</p>
    <p>${b?.m.proof!=='pass'?t('規格仍待核對或已變動，不能沿用舊核准。','Check the specification. Previous approvals cannot transfer.'):t('規格沿用原案標記，仍需確認文件有效。','Check that the original evidence still applies.')}</p>
    <p>${t('本次選定會更新評估版本，保留所有歷史提案，不會通知對方。','This selects a version without replacing the history or notifying another party.')}</p>
    ${button('confirm',t('確認，帶入資金試算 →','Confirm & calculate →'),'primary')}</section></div><p class="fx-motto">${motto(t)}</p>`
   $('#final-base').value=String(state.base);$('#final-pick').value=String(state.chosen)
   for(const [id,k] of [['#final-base','base'],['#final-pick','chosen']])$(id).onchange=e=>{
     state[k]=+e.target.value;raw.floating='';review()
   }
 }
 function update(){
   release()
   const a=plan(state.base),b=plan(state.chosen),fx=state.stage===5,ok=a&&b&&(!fx||a.fx&&b.fx)
   $('#final-next').disabled=!ok
   $('#final-move').innerHTML=''
   $('#final-chart').innerHTML=''
   $('#final-limits').innerHTML=''
   if(!ok){
     $('#final-kpi').innerHTML=`<p class="fx-error">${fx?t('請補齊匯率與目標，並核對折讓和兩案可抵銷的應付金額。','Enter rates and target. Check the discount and open payable for both versions.'):t('請核對試報價、資金、訂金和利率。','Check quote, cash, deposit and rate.')}</p>`
     return
   }
   const both=fn=>fn(a)+' → '+fn(b)
   const delta=b.result?b.result.value-b.fx.target:0
   $('#final-kpi').innerHTML=`<div class="fx-band"><div><small>${fx?t('壓測貢獻 · 非淨利','Stressed contribution · Not net profit'):t('最高資金缺口','Peak funding gap')} / ${version()}</small><strong>${fx?nt(b.result.value):cash(b.l.bank)}</strong></div>
   <div>${metric(fx?(a.i===b.i?t('最低目標','Target'):t('比較基準','Reference')):t('缺口減少','Gap reduction'),fx?nt(a.i===b.i?b.fx.target:a.result.value):cash(a.l.bank-b.l.bank))}</div>
   ${metric(fx?t('與目標差距','Against target'):t('利息','Interest'),fx?nt(delta):cash(b.l.interest))}
   ${metric(fx?t('本版尾款讓價','Selected cut'):t('借款天數','Borrowing days'),fx?b.fx.cut+'%':b.l.days)}</div>`
   $('#final-chart').innerHTML=fx&&a.i===b.i?singleBridge(b,t):fx?falls(a,b,t):graph(a,b,t)
   $('#final-limits').innerHTML=fx?pair(t('最低試報單價','Price floor'),b.result.quote===null?t('超過上限','Above cap'):cash(b.result.quote))+
     pair(t('尾款最多可讓','Max discount'),!b.l.open?t('已收清','Fully prepaid'):b.result.discount===null?t('不讓也不足','Below at 0%'):b.result.discount+'%')+
     pair(t('可承受匯率','FX limit'),!b.result.net?t('無淨曝險','Neutral'):b.result.bound===null?t('無解','No solution'):(b.result.net<0?'≤ ':'≥ ')+b.result.bound.toFixed(4))+
     pair(t('交期餘裕','Buffer'),b.m.slack+' d'):
     pair(t('借款利息','Interest'),both(s=>cash(s.l.interest)))+pair(t('首批支出','Spend'),both(s=>cash(s.l.spend)))+pair(t('含餘貨占款','Includes surplus'),both(s=>cash(s.m.tied)))+
     pair(t('不借款最低預付','Minimum advance'),both(s=>s.min===null?'—':s.min+'%'))
   const options=(fx?['cut','deposit','credit']:['deposit','credit']).filter(k=>k==='deposit'?b.f.deposit<100:k==='credit'?b.f.credit<365:(b.l.open&&b.result.discount!==null&&b.fx.cut>0))
   const scenario=k=>{
     const n=proposed(b,k),revision=moved(rows[b.i],b.i,k,parseMove(k,n))
     const alt=revision&&computePlan(packet,values,[...rows,revision],rows.length,raw)
     if(!alt||fx&&!alt.fx)return ''
     const change=fx?alt.result.value-b.result.value:b.l.bank-alt.l.bank
     const effect=(change>0?'+':'')+(fx?nt(change):cash(change))
     return button(k,actionName(k)+'　'+n+(k==='credit'?' d':'%')+' ↗<small>'+effect+'</small>')
   }
   $('#final-move').innerHTML=`<section class="fx-strategy"><small>WELL SAID　 /　 ${t('私人策略室','PRIVATE STRATEGY')}</small><h3>One More Move</h3>
    <p>${fx?(delta<0?t('離目標還差 ','Short of target by ')+nt(-delta):t('高於或達到目標，餘裕 ','Target met. Cushion ')+nt(delta)):t('先看哪一個付款日造成缺口，再選擇回談對象。','Find the payment driving the gap, then choose one term.')}</p>
    ${needsLimits?`<p>${t('私人底線未隨草稿保存。請回版本比較重新填入後再送審。','Private limits were not saved. Re-enter them in the lab before review.')}</p>`:''}
    <p class="fx-caption">${fx?t('每次只改一項，預看壓測貢獻增減。','Change one term to preview the effect on stressed contribution.'):t('每次只改一項，正數表示少借的金額。','One change at a time. Positive amounts show borrowing saved.')}</p>
    <div class="fx-buttons fx-options">${options.map(scenario).join('')||t('本版沒有其他適用的單項試算。','No additional single-term move available.')}</div>
    ${tour&&fx&&b.i===5&&b.fx.cut!==1.5?button('replay',t('試把尾款折讓改為 1.5%，看 I 案 →','Try a 1.5% discount · View I →')):''}
    <div id="fx-ask"></div></section>`
 }
 function propose(k){
   release()
   const current=plan(state.chosen)
   action=k
   $('#fx-ask').innerHTML=`<p>${t('只傳品類、談判方向與下列數字。資金缺口與底線不外送。','Only category, term and proposed number leave this page. No gap or private limits.')}</p>
   <div class="fx-buttons">${numberField('ask',actionName(k),proposed(current,k))}${button('send',t('確認並開啟 Well Said','Confirm & open Well Said'),'primary')}</div><div id="fx-return" role="status"></div>`
   $('[data-input=ask]').focus()
 }
 function send(){
   const chosen=state.chosen,original=rows[chosen],k=action,n=parseMove(k,$('[data-input=ask]').value)
   const host=$('#fx-return')
   if(rows.length>=maxVersions){host.textContent=t('已達 24 版上限。','Limit of 24 versions reached.');return}
   if(n===null){host.textContent=t('請核對數值。','Invalid value.');return}
   const retry=()=>{$('#final-send').disabled=false;$('[data-input=ask]').disabled=false}
   $('#final-send').disabled=true;$('[data-input=ask]').disabled=true
   host.textContent=t('回談後請回來確認。','Return here to check the reply.')
   const until=Date.now()+600000
   stop=reopen(origin,zh,x.kind,k,k==='credit'?n:n/100,answer=>{
     if(!el.open||Date.now()>until||action!==k||original!==rows[state.chosen])return
     retry()
     const revised=moved(original,chosen,k,parseMove(k,answer))
     if(!revised||rows.length>=maxVersions){host.textContent=t('已達版本上限或條件無效。','Version limit or invalid value.');return}
     const next=computePlan(packet,values,[...rows,revised],rows.length,raw,limits)
     const before=plan(chosen)
     if(!next||state.stage===5&&!next.result){host.textContent=t('條件不相容，請先核對折讓與應付金額。','Check discount and open payable first.');return}
     const from=k==='cut'?before.fx.cut:k==='credit'?before.f.credit:before.f.deposit
     if(from===answer){host.textContent=t('條件沒有變動，保留原版。','No change. Original retained.');return}
     $('#final-send').disabled=true;$('[data-input=ask]').disabled=true
     pending=revised
     host.innerHTML=`<p>${t('未套用 · 模擬還價','Trial only · Not applied')}　${tag(chosen)} → ${tag(rows.length)} · ${actionName(k)}　${from}${k==='credit'?'d':'%'} → ${answer}${k==='credit'?'d':'%'}</p>
       <p>${state.stage===5?nt(before.result.value)+' → '+nt(next.result.value)+' · '+t('距目標 ','vs target ')+nt(next.result.value-next.fx.target):cash(before.l.bank)+' → '+cash(next.l.bank)}</p>
       ${button('append',t('另存新版本','Keep as new version'),'primary')}${button('discard',t('維持原案','Keep original'))}`
     host.scrollIntoView({block:'nearest'})
   },()=>{retry();host.textContent=t('分頁未開啟、已關閉或逾時，請重試。','Tab blocked, closed or expired. Try again.')})
 }
 el.addEventListener('input',e=>{
   const k=e.target.dataset.input
   if(!k||k==='ask')return
   raw[k]=e.target.value
   if(k==='supplier')raw.floating=''
   keep();update()
 })
 el.addEventListener('click',e=>{
   const b=e.target.closest('button')
   if(!b||b.disabled||b.hasAttribute('data-room-save'))return
   if(b.dataset.stage){go(+b.dataset.stage);return}
   const cmd=b.dataset.fx
   if(cmd==='close')return el.close()
   if(cmd==='lang'){zh=!zh;render()}
   if(cmd==='confirm'){book.left=state.base;book.right=state.chosen}
   if(cmd==='confirm'||cmd==='next')go(state.stage+1)
   if(cmd==='back')go(state.stage-1)
   if(cmd==='replay'&&tour){state.chosen=6;go(5)}
   if(cmd==='sample'){Object.assign(raw,{base:33,rate:31,cut:2,floating:0,target:20000});state.sample=true;keep();render()}
   if(['credit','deposit','cut'].includes(cmd))propose(cmd)
   if(cmd==='send')send()
   if(cmd==='discard')update()
   if(cmd==='append'&&pending){
     rows.push(pending);state.chosen=rows.length-1
     book.left=state.base;book.right=state.chosen;go(state.stage)
   }
   if(cmd==='print'){
     document.querySelector('#fd-printout')?.remove()
     const clone=$('.final-sheet').cloneNode(true)
     clone.id='fd-printout'
     if(packet.industry||x.label.length+(packet.market?.length||0)+(x.spec?.length||0)+(x.offer?.length||0)>120)clone.classList.add('fx-long')
     document.body.append(clone)
     window.addEventListener('afterprint',()=>clone.remove(),{once:true})
     window.print()
   }
 })
 el.addEventListener('close',()=>{release();el.remove();back()},{once:true})
 el.showModal();render()
}