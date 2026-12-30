import {opening,assess,saving,handling,countercases} from './model.js?v=auto'
import {drawing} from './art.js?v=auto'

const by=id=>document.getElementById(id)
const $=sel=>document.querySelector(sel)
const usd=n=>(n<0?'−':'')+'US$'+(Math.abs(n)/100).toLocaleString('en-US',{maximumFractionDigits:2})
const signed=n=>(n>0?'+':'')+usd(n)
let zh=new URLSearchParams(location.search).get('lang')!=='en'
const t=(cn,en)=>zh?cn:en
let step=0,first=null,order=opening(),policy=null,note='',lesson=null,trial=0
let challenge='',reply=null
function changed(){
  lesson=null
  challenge=''
  reply=null
}
const decisions=()=>[t('納入提醒','Keep as a reminder'),t('需要再查','Verify first'),t('不採用','Decline')]
const langList=()=>[t('先跟 B 談','Explore B'),t('先留在 A','Stay with A'),t('先問誰負擔補寄','Ask who pays for replacements')]
const ruleName=strict=>strict?t('逐件寄送時，另查本地履約證明','Require local fulfilment evidence for direct shipments'):t('先按品質、書面費用與餘額篩選','Screen on quality, written costs and net savings')
const labels=()=>[t('看報價','Offer'),t('換條件','Terms'),t('驗下一單','Next order')]
const moneyResult=r=>r.delta>0?t('比 A 少花','Savings vs A'):r.delta===0?t('兩廠打平','Even with A'):t('比 A 多花','Extra cost vs A')
const question=()=>[
 t('若 B 只補新品，寄到客人手上的那一段，誰付？','If B replaces the goods, who gets them to the customer and who pays?'),
 t('如果買方能整批收貨，B 也通過複測，還值得直接排除它嗎？','If the buyer can take a single delivery and B passes a retest, is it worth keeping B in play?'),
 t('買方肯收一箱，和要求你分寄到家，會差多少？','How much does the answer change if one warehouse delivery becomes many home deliveries?')
][first]
const reasons=()=>({
 quality:t('品管先拿到同規格改善後的合格複測報告。','Quality needs a passing retest on the corrected product.'),
 cost:t('請採購重談補寄費用，現有條件已無成本優勢。','Purchasing should renegotiate replacement costs. The saving is gone.'),
 capacity:t('請物流提供當地逐件派送的時效與備品紀錄。','Ask logistics for local delivery times and spare stock records.')
})
const verdict=r=>r.review?t('可送人工覆核','Ready for human review'):t('暫緩換廠','Hold the switch')
const next=r=>r.review?t('請負責人核對條件與承擔範圍，再決定是否試單。','The decision-maker must review these terms and decide whether to run a trial.'):r.checks.map(k=>reasons()[k]).join(' ')
const firstPage=()=>`
  <div class="hero">
    <div class="lead">
      <small>${t('加拿大  /  不鏽鋼保鮮盒','CANADA  /  STEEL LUNCH BOXES')}</small>
      <h1>${t('每組便宜 30 美分，<br>值得換廠嗎？','Would you switch for<br>30¢ less per set?')}</h1>
      <p>${t('2,000 組，售價 US$12／組，交期相同。','The buyer wants 2,000 sets at US$12 each. Both factories offer the same lead time.')}</p>
      <div class="bids"><div><span>A　${t('合作廠','Current')}</span><b>US$8.50</b></div><div><span>B　${t('新廠','New')}</span><b>US$8.20</b></div></div>
    </div>
    <div class="plate">${drawing}<div class="promise"><span>B　/　${t('報價單備註','QUOTE NOTE')}</span>
      <strong>${t('「漏水，免費補新。」','“Leaks? Free replacements.”')}</strong></div></div>
  </div>
  <div class="memo"><div><small>${t('AI 初判 · 預寫','AI DRAFT · PREPARED')}</small><strong>${t('B 的帳面優勢','B’s price advantage')}</strong></div>
    <b>${usd(saving)}</b><p>${t('我會留下 B 比價。兩份報價可以算出差額，但「免費補新」沒寫寄到哪裡。','Keep B on the shortlist. The quotes show a saving, but the promise doesn’t specify where B will deliver replacements.')}</p>
  </div>
  <div class="ask"><h2>${t('換作你，第一步怎麼做？','What would you do first?')}</h2>
  <div class="picks">${langList().map((s,i)=>`<button data-first="${i}" aria-pressed="${first===i}">${s}　↗</button>`).join('')}</div></div>`

function conditionCard(){
  const direct=order.route==='direct'
  return `<div class="note"><small>${t('你先選了','YOUR FIRST CALL')} · ${langList()[first]}</small>
    <h2>${question()}</h2><p>${t('AI 追問 · 預寫示範','AI follow-up · prepared example')}</p></div>
    <div class="split">
    <div class="paper">
      <h3>01　${t('買方要怎麼收？','Where do replacements go?')}</h3>
      <div class="picks">${[t('併箱送買方倉庫','Consolidated to depot'),t('逐件寄給消費者','Direct to consumers')].map((s,i)=>`<button data-route="${i?'direct':'warehouse'}" aria-pressed="${!!i===direct}">${s}</button>`).join('')}</div>
      <p>${direct?t('買方條款 B2：賣方逐件派送。每組運費 US$28，另付處理費 US$2。','Buyer B2: seller ships to each home. US$28 freight and US$2 handling per set.'):t('買方條款 B1：買方倉庫收貨後自行分送。每組攤運費 US$4，另付處理費 US$2。','Buyer B1: buyer handles the last mile. Allocated freight US$4 and handling US$2 per set.')}</p>
      <h3>02　${t('B 廠願意分攤運費嗎？','Does B cover freight?')}</h3>
      <div class="picks">${['none','verbal','signed'].map((k,i)=>`<button data-rebate="${k}" aria-pressed="${order.rebate===k}">${[t('只補新品','Goods only'),t('口頭答應','Verbal offer'),t('書面確認','In writing')][i]}</button>`).join('')}</div>
      <p>${order.rebate==='none'?t('報價 Q2：免費補新品。沒有承諾替我們付運費。','Quote Q2 covers replacement goods only.'):order.rebate==='verbal'?t('通話紀要：對方說每組最多補 US$20，還沒簽，暫不扣。','Call note: up to US$20 per set. Unsigned, so no offset yet.'):t('假設取得附件 Q3：按實際運費每組最多補 US$20，不含處理費。','Assumed rider Q3: up to US$20 of actual freight per set, excluding handling.')}</p>
      <h3>03　${t('品質問題解決了嗎？','Has the leak been resolved?')}</h3>
      <p>${t('試產紀錄 I1：抽驗 100 組，1 組滲水。這一筆抽驗不足以預測整批退貨量。','Pilot I1: one leak in 100 tested. That sample cannot forecast returns for the full lot.')}</p>
      <label class="check"><input type="checkbox" id="quality" ${order.quality?'checked':''}>${t('假設改善後，同規格複測合格','Assume the corrected design passed a like-for-like retest')}</label>
      <button id="jump"></button>
    </div>
    <div class="ledger" tabindex="-1">
      <label for="extra">${t('假設換廠後多補寄幾組？','Extra replacements if we switch?')} <output id="count"></output></label>
      <input type="range" min="0" max="120" id="extra" value="${order.extra}">
      <div class="marks"><span>0</span><span>${t('壓力試算，非預測','Scenario, not a forecast')}</span><span>120</span></div>
      <div id="calc" aria-live="polite"></div>
    </div></div>
    <div class="quote"><small>${t('Paul 的經驗判斷 · 不是數據','PAUL’S JUDGMENT · EXPERIENCE, NOT DATA')}</small>
      <p>${t('品質、交期、價格是基本面，缺一不用談；其中品質放最前面，因為我最怕退換貨和賠償。','Quality, delivery and price are the baseline; if one is missing, there is nothing to discuss. Quality comes first, because returns and compensation are what I fear most.')}</p>
    </div>
    <p class="fine">${t('補寄數是相對 A 新增的組數。兩廠共同費用抵銷，未估商譽、罰款或其他連帶損失。','Only replacements above A’s baseline count. Common charges cancel out. Reputation, penalties and indirect losses are unpriced.')}</p>
    <div class="actions"><button data-go="0">← ${t('看原報價','Offer')}</button><button class="primary" data-go="2">${t('把經驗帶到下一單','Test a rule on the next order')} →</button></div>`
}

function refreshCalc(){
  const r=assess(order)
  by('count').textContent=order.extra
  by('jump').textContent=moneyResult(r)+' '+usd(Math.abs(r.delta))+t(' · 看試算 ↓',' · Details ↓')
  by('calc').innerHTML=`<span>${moneyResult(r)}</span><strong class="money" data-delta="${r.delta}">${usd(Math.abs(r.delta))}</strong>
    <progress aria-label="${t('已用價差','Saving consumed')}" max="${saving}" value="${Math.min(r.expense,saving)}"></progress>
    <dl><div><dt>${t('原本省下','Original saving')}</dt><dd>${usd(saving)}</dd></div>
    <div><dt>${t('多補寄','Extra shipments')} · ${order.extra} × ${usd(r.unit)}</dt><dd>−${usd(r.expense)}</dd></div>
    <div><dt>${t('A / B 預估訂單貢獻','Contribution A / B')}</dt><dd>${usd(r.base)} / ${usd(r.revised)}</dd></div></dl>
    <p>${t(`多補寄到第 ${r.limit} 組，價差就用完。每組運費 ${usd(r.freight)}，處理費 US$2，扣掉書面分攤 ${usd(r.offset)}。`,`The saving disappears at ${r.limit} extra sets. Freight ${usd(r.freight)} + US$2 handling − ${usd(r.offset)} in written coverage per set.`)}</p>
    <div class="gate" data-hold="${!r.review}"><b>${verdict(r)}</b><p>${next(r)}</p></div>`
}

function prompt(){
  const s=order
  return t(`你是獨立覆核人。只分析以下合成報價，不替我核准。加拿大不鏽鋼保鮮盒 2,000 組，售價 US$12，A 廠成本 US$8.50，B 廠 US$8.20，交期相同。B 免費補新品。若增加 ${s.extra} 組補寄，每組處理費 US$2，${s.route==='direct'?'逐件寄送每組運費 US$28':'併箱每組運費 US$4'}。${rebateText(s)}。試產 100 組有 1 組滲漏，${s.quality?'假設改善後複測合格':'沒有改善後的複測報告'}。請區分文件和假設，算出價差、額外補寄的打平量。指出一個能改變結論的例外、找誰要哪份證明，以及即使有利差仍應停下的情況。不要推算整批瑕疵率或虛構文件。`,
    `Act as an independent reviewer, without approving anything. Synthetic order: 2,000 steel lunch box sets to Canada, sale US$12 each. A costs US$8.50, B US$8.20. Same lead time. B replaces faulty goods free. Stress-test ${s.extra} additional replacements with US$2 handling each and ${s.route==='direct'?'US$28 direct shipping':'US$4 consolidated freight'} per set. ${rebateText(s)}. One leak in 100 tested. ${s.quality?'Assume a passing retest after correction.':'No passing retest yet.'} Separate evidence from assumptions, calculate the difference and break-even quantity and give an exception that could reverse the decision. When would you stop despite a positive saving? Whom should I ask for which document? Do not extrapolate a defect rate or invent evidence.`)
}
function rebateText(s){
  return {none:t('B 不分攤運費','B pays no freight'),verbal:t('B 口頭說每組運費最多補 US$20','B verbally offered up to US$20 freight per set'),signed:t('假設 B 書面同意按實際運費每組最多補 US$20','Assume B agreed in writing to cover actual freight up to US$20 per set')}[s.rebate]
}

function closing(){
  const current=assess(order)
  return `<div class="note"><small>${t('這一輪的判斷','THIS ROUND')}</small>
    <h2>${langList()[first]}　→　${verdict(current)}</h2>
    <p>${t('相對 A 的差額','Difference vs A')} ${signed(current.delta)} · ${next(current)}</p></div>
    <div class="split">
    <div class="paper"><small>${t('由你訂下範圍','YOUR CALL')}</small>
      <h2>${t('下一筆，你要多查哪一步？','One more check next time?')}</h2>
      <p>${t('共同底線：複測合格、只扣書面分攤、試算後仍有節省。符合才交給人覆核。','Shared screen: passing retest, written offsets only, and positive savings. A pass goes to a human reviewer.')}</p>
      ${[false,true].map((strict,i)=>`<button data-rule="${i}" aria-pressed="${policy===strict}"><b>${ruleName(strict)}</b><span>${strict?t('先拿到備品清單和時效確認，再交給採購評估。','For home delivery, verify local spares and dispatch capacity first.'):t('先讓採購評估，履約能力留到人工覆核再查。','Let purchasing review it. Verify fulfilment capacity during that review.')}</span></button>`).join('')}
      <label class="field">${t('你的理由或例外條件（選填）','Your reason or exception (optional)')}<textarea maxlength="320" rows="2" id="why" placeholder="${t('例如：新通路先要求一張實際派送回單。','Example: Ask a new channel for a delivery receipt.')}"></textarea></label>
      <button class="primary" id="adopt" ${policy===null?'disabled':''}>${t('用這條規則試下一單','Try the rule on a fresh order')} →</button>
      <p class="fine">${t('只在本頁演練。可下載筆記，關頁後不保留。','Practice only. Download your note before leaving the page.')}</p>
    </div>
    <div class="paper replay" id="replay" tabindex="-1"></div></div>
    <details class="more" ${challenge?'open':''}><summary>${t('讓你常用的 AI 挑戰剛才的判斷','Ask your own AI to challenge your call')}</summary>
      <p>${t('把同一份合成資料貼到常用的 AI 聊天室。題目不透露你的結論或筆記，讓它獨立找出例外。','Paste the synthetic facts into your usual AI chat. Your judgment and notes are withheld so it can review independently.')}</p>
      <textarea rows="5" readonly id="prompt" aria-label="${t('覆核指令','Review prompt')}"></textarea>
      <button id="copy">${t('複製覆核題','Copy review prompt')}</button><span role="status" id="copied"></span>
      <label class="field">${t('貼回一句值得討論的反例，請勿填入機密','Add one useful challenge. Do not include confidential material.')}
        <textarea id="challenge" maxlength="800" rows="2" placeholder="${t('例如：買方若要求先退款再調查，補貨承諾夠嗎？','Example: What if the buyer requires an immediate refund?')}"></textarea>
      </label>
      <div class="picks" id="decision">${decisions().map((label,i)=>`<button data-reply="${i}" aria-pressed="${reply===i}" ${challenge.trim()?'':'disabled'}>${label}</button>`).join('')}</div>
      <p class="fine">${t('你的處置只寫入下載筆記，不會放行訂單或自動改規則。變更試算條件會清除這則反例。','Your response goes into the note only. It cannot approve orders or edit rules. Changing inputs clears the challenge.')}</p>
    </details>
    <div class="actions"><button data-go="1">← ${t('再改條件','Adjust terms')}</button><button id="download" ${lesson?'':'disabled'}>${t('下載我的判斷筆記','Download my decision note')} ↓</button></div>`
}

function replay(){
  const box=by('replay')
  if(!lesson){
    box.innerHTML=`<small>${t('AI 提出的反例 · 預寫示範','AI COUNTEREXAMPLE · PREPARED')}</small>
      <h2>${t('如果運費談妥了，還會卡在哪裡？','What could still go wrong after agreeing freight?')}</h2>
      <p>${t('另一筆也是 2,000 組。B 已通過複測，書面同意每組最多補 US$20。買方要求逐件送達，當地備品與時效還沒查。','Another 2,000 sets. B passes the retest and agrees in writing to cover up to US$20 per set. Home delivery is required. Local stock and dispatch capacity are unverified.')}</p>
      <p>${t('選好你的規則，再看哪一筆會改判。','Choose your rule to see which calls would change.')}</p>`
    return
  }
  const test=countercases[trial], base=assess(test), outcome=assess(test,lesson.strict)
  const description=[
    t('B 分攤運費，但沒有當地履約證明。','B contributes to freight. Local fulfilment unverified.'),
    t('B 只口頭答應補運費。','B offers to pay freight verbally.'),
    t('B 的書面分攤與當地履約證明都齊了。','Written coverage and local evidence are both in.'),
    t('就算不增加補寄，仍缺複測報告。','No extra returns assumed. The retest is missing.'),
    t('多補 20 組，正好打平。','Twenty extra replacements. Exactly break-even.')
  ][trial]
  box.innerHTML=`<small>${t('新單演練 · 合成案例','REPLAY · SAMPLE ORDER')}　${trial+1} / ${countercases.length}</small>
    <h2>${description}</h2>
    <div class="picks">${countercases.map((_,i)=>`<button data-trial="${i}" aria-pressed="${i===trial}">${i+1}</button>`).join('')}</div>
    <p>${test.route==='direct'?t('逐件寄送','Direct'):t('併箱','Consolidated')} · ${rebateText(test)} · ${test.quality?t('複測合格','Retest passed'):t('缺複測','Retest missing')} · ${test.capacity?t('履約已核','Fulfilment checked'):t('履約待查','Fulfilment not checked')}</p>
    <dl><div><dt>${usd(saving)} − ${test.extra} × ${usd(outcome.unit)}</dt><dd>${signed(outcome.delta)}</dd></div>
    <div><dt>${t('共同底線','Base rule')}</dt><dd>${verdict(base)}</dd></div>
    <div><dt>${t('你的版本','Your rule')}</dt><dd>${verdict(outcome)}</dd></div></dl>
    <p class="outcome">${next(outcome)}</p>
    <p>${base.review!==outcome.review?t('你加的條件改變了結果。成本仍有優勢，現在多了一道物流查核。','Your extra check changed the result. Savings remain, but logistics evidence is required first.'):t('結果相同。這筆沒有因你選的規則改判。','Same result. Your choice does not change this case.')}</p>
    <button id="undo">${t('撤回，重新選擇','Withdraw and choose again')}</button>`
}

function report(){
  const r=assess(order)
  const lines=[t('換廠之前 · 我的判斷筆記','Before switching suppliers · My decision note'),
    'CA-BOX-01 / v1 · '+t('合成演練，未核准、未驗證成效','Synthetic exercise, no approval or verified outcome'),
    '', t('我先選了','My first call')+' — '+langList()[first], t('AI 反問','AI challenge')+' — '+question(),
    '',prompt(),
    ...(challenge.trim()?[t('你貼回的反例','Challenge supplied by reviewer')+' — '+challenge,
      t('你的處置','Your response')+' — '+(decisions()[reply]??t('待決定','Undecided'))]:[]),
    '', t('本次可核對的試算','Calculation to check'),
    usd(saving)+' − '+order.extra+' × ('+usd(r.freight)+' + '+usd(handling)+' − '+usd(r.offset)+') = '+signed(r.delta),
    t('A / B 預估訂單貢獻','Contribution A / B')+' — '+usd(r.base)+' / '+usd(r.revised),
    verdict(r)+' · '+next(r),'',
    t('我的下一單規則 · 僅適用於這組補寄條件','My rule · limited to these replacement terms'),
    t('同規格複測合格，分攤只算書面，扣完仍有節省；通過後交人工覆核。','Require a passing retest and positive net savings, counting written coverage only. Human review follows.'),
    ruleName(lesson.strict),lesson.note?t('補充筆記（未自動執行） ','Personal note (not executed) ')+lesson.note:'',
    '',t('反例試算，不代表實績','Counterfactuals, not actual results')]
  for(const [i,c] of countercases.entries()){
    const m=assess(c,lesson.strict)
    lines.push([i+1,c.route==='warehouse'?t('併箱','Depot'):t('直寄','Direct'),
      t('多補寄 ','Extra sets ')+c.extra,rebateText(c),c.quality?t('複測合格','Retest passed'):t('缺複測','No retest'),
      c.capacity?t('履約已核','Fulfilment checked'):t('履約待查','Fulfilment unverified'),
      signed(m.delta),verdict(m),next(m)].join(' | '))
  }
  lines.push('',t('實際結果待回填：補寄組數、實付運費、實收補貼、是否逾期、哪個假設錯了、下次要改哪條。','Record actual extra units, freight paid, reimbursement received, delivery misses, failed assumption and proposed revision.'))
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\n')],{type:'text/plain;charset=utf-8'}))
  link.download='CA-BOX-01-'+(zh?'zh':'en')+'.txt'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}

function draw(focus){
  document.documentElement.lang=zh?'zh-Hant':'en'
  document.title=t('換廠之前','Before switching suppliers')+' · TradeRadar Station'
  by('language').textContent=t('EN','中文')
  by('station-back').href='../?lang='+t('zh','en')
  by('station-back-label').textContent=t('← 貿易雷達站','← TradeRadar Station')
  by('restart').textContent=t('重來','Restart')
  by('progress').innerHTML=labels().map((s,i)=>`<span ${step===i?'aria-current="step"':''}>0${i+1}　${s}</span>`).join('')
  by('page').innerHTML=[firstPage,conditionCard,closing][step]()
  $('footer').textContent=t('CA-BOX-01　／　合成資料 · AI 文字預先撰寫 · 試算未經核准 · 成效未驗證','CA-BOX-01　/　Synthetic data · Prepared AI commentary · No approval or verified outcome')
  if(step===1){
    refreshCalc()
    by('extra').oninput=e=>{order.extra=+e.target.value;changed();refreshCalc()}
    by('quality').onchange=e=>{order.quality=e.target.checked;changed();refreshCalc()}
  }
  if(step===2){
    by('why').value=note
    by('why').oninput=e=>{note=e.target.value;lesson=null;by('download').disabled=true;replay()}
    by('prompt').value=prompt()
    by('challenge').value=challenge
    by('challenge').oninput=e=>{
      challenge=e.target.value
      reply=null
      for(const b of document.querySelectorAll('[data-reply]')){
        b.disabled=!challenge.trim()
        b.setAttribute('aria-pressed','false')
      }
    }
    replay()
  }
  if(focus)$(focus)?.focus({preventScroll:true})
}
function move(n){
  step=n
  draw()
  const heading=$('main h1,main h2')
  heading.tabIndex=-1
  heading.focus({preventScroll:true})
  window.scrollTo(0,0)
}
document.onclick=async e=>{
  const btn=e.target.closest('button')
  if(!btn)return
  const d=btn.dataset
  if(btn.id==='language'){zh=!zh;draw('#language');return}
  if(btn.id==='restart'){
    if((note||lesson||challenge)&&!confirm(t('清除這次演練與筆記？','Clear this session and note?')))return
    first=policy=lesson=null;note='';trial=0;order=opening();changed();move(0);return
  }
  if(d.first!==undefined){first=+d.first;lesson=null;move(1);return}
  if(d.go!==undefined){move(+d.go);return}
  for(const k of ['route','rebate'])if(d[k]){
    if(order[k]===d[k])return
    order[k]=d[k];changed();draw('[data-'+k+'="'+d[k]+'"]');return
  }
  if(d.rule!==undefined){policy=!!+d.rule;lesson=null;draw('[data-rule="'+d.rule+'"]');return}
  if(btn.id==='jump'){$('.ledger').focus({preventScroll:true});$('.ledger').scrollIntoView({block:'start'})}
  if(d.reply!==undefined && challenge.trim()){
    reply=+d.reply
    for(const b of document.querySelectorAll('[data-reply]'))b.setAttribute('aria-pressed',String(reply===+b.dataset.reply))
  }
  if(btn.id==='adopt'){
    if(policy===null)return
    lesson={strict:policy,note};trial=0
    replay();by('download').disabled=false
    by('replay').focus({preventScroll:true});by('replay').scrollIntoView({block:'nearest'})
  }
  if(d.trial!==undefined){trial=+d.trial;replay();$('[data-trial="'+trial+'"]').focus({preventScroll:true})}
  if(btn.id==='undo'){lesson=policy=null;draw();$('[data-rule]').focus()}
  if(btn.id==='download'&&lesson)report()
  if(btn.id==='copy'){
    const input=by('prompt')
    try{await navigator.clipboard.writeText(input.value);by('copied').textContent=t('已複製','Copied')}
    catch{input.focus();input.select();by('copied').textContent=t('請手動複製選取的內容','Copy the selected text manually')}
  }
}
draw()
