import {parseNumber,causes,parties,audit,quarter} from './model.js?v=auto'
import {labels,propose,patterns,routes,defaults} from './guide.js?v=auto'

export function annualDesk({t, $, html, field, fmt, pct, cash, currency, data, isOwn, basis}) {
const unit = () => currency()==='TWD'?t('新台幣','TWD'):t('美元','USD')
const label = key => t(...labels[key])
const options = (keys,active) => keys.map(k=>`<option value="${k}" ${active===k?'selected':''}>${label(k)}</option>`).join('')

const direction = (id,owner) => id==='air'?'air-'+owner:id
function targets(result) {
  return causes.flatMap(id=>{
    if(!result.amounts?.[id])return []
    if(id!=='air')return [{key:id,id,amount:result.amounts[id]}]
    const items=parties.filter(k=>result.split[k]>0).map(owner=>({key:direction(id,owner),id,owner,amount:result.split[owner]}))
    if(result.pending>0)items.push({key:'air-pending',id,amount:result.pending})
    return items
  })
}
const targetTitle = row => label(row.id)+(row.id==='air'?' · '+(row.owner?label(row.owner):t('責任待查','Responsibility pending')):'')
function ledger(){
  const own=isOwn()
  const d=data()
  return `<section class="ledger" id="annual">
    ${own?`<div class="private-note"><img alt="" src="act-5-800.webp"><div><strong>${t("用自己的數字開一次檢討會","Run your own review")}</strong><p>${t("先填三個數字，再分配原因。只有你確認的做法會進入下一單清單。","Enter three figures and trace the causes. You choose the actions that go into the checklist.")}</p></div></div>`:`<div class="ledger-head"><div><p class="eyebrow">${t('獨立年度範例 · 可修改','Separate annual example · editable')}</p>
      <h2 tabindex="-1">${t('這一年的差額，怎麼拆？','Account for the annual gap')}</h2></div>
      <button class="swap" data-switch>${t('帶入我的數字','Use my figures')} ↗</button></div>`}
    ${own?`<div class="pills" role="group" aria-label="${t('試算幣別','Review currency')}">
      <button type="button" data-currency="USD" aria-pressed="${currency()==='USD'}">${t('美元','USD')}</button>
      <button type="button" data-currency="TWD" aria-pressed="${currency()==='TWD'}">${t('新台幣','TWD')}</button>
    </div><p class="note">${t('兩種幣別分開記錄，不自動換算。離開前請分別下載。','Each currency has its own figures. No conversion. Download each memo before leaving.')}</p>`:''}
    <p>${t('以同一筆全年營收比較兩個貢獻率。若銷量或產品組合變了，請另外核對。','Compare both rates at the same annual sales. Check volume and product mix separately.')}</p>
    <div class="annual-inputs">${field('sales',t(`全年營收（${unit()}）`,`Annual sales (${unit()})`),d.sales)}
      ${field('plan',t('原估貢獻率 %','Planned margin %'),d.plan)}
      ${field('actual',t('實際貢獻率 %','Actual margin %'),d.actual)}</div>
    <details class="help"><summary>${t('怎麼算貢獻率？','How do I calculate the rate?')}</summary><p>${t('每賣 100 元，扣除隨訂單發生的成本後，還有 20 元可支付房租等固定支出，貢獻率就是 20%。原估與實際要扣同一類成本。','If 100 in sales leaves 20 after variable order costs, the contribution margin is 20%. That 20 still has to cover fixed costs such as rent. Use the same cost categories for plan and actual.')}</p></details>
    <div id="totals" role="status"></div>
    <div class="work"><section class="lines">
      <h3>${t('哪些原因讓你少賺？','What caused the shortfall?')}</h3><p>${t(`可複選。只填比原估少留下的金額（${unit()}）。已收回的補償先扣掉，每筆只算一次。`,`Select all that apply. Enter only the shortfall against plan (${unit()}). Deduct recoveries received and count each amount once.`)}</p>
      ${causes.map(id=>{
        const on=Object.hasOwn(d.amounts,id)
        return `<div class="line"><label><input type="checkbox" data-reason="${id}" ${on?'checked':''}><span>${label(id)} <small data-share="${id}"></small></span></label>
          <div ${on?'':'hidden'}>${field('amount-'+id,'',d.amounts[id]??'',`aria-label="${label(id)} ${currency()}"`)}</div></div>
          ${id==='air'?`<div id="split" ${on?'':'hidden'}><b>${t(`這筆額外空運費怎麼分（${unit()}）？`,`Split the extra freight cost (${unit()})`)}</b>
            <small>${t(`例如原估 2,000、實付 10,000，尚未收回補償，填 8,000。責任不明先留白，分攤不等於已收款。`,`Example: 2,000 planned, 10,000 paid, nothing recovered. Enter 8,000 above. Leave uncertain shares blank. A proposed split is not a payment.`)}</small>
            <div class="split-grid">${parties.map(k=>field('split-'+k,label(k),d.split[k]??'')).join('')}</div><p id="pending"></p></div>`:''}`
      }).join('')}
      <p class="note">${t('「還不確定」保留在未說明金額內。即使空運費已知，責任仍可能待查。','Uncertain amounts stay unexplained. Freight expense can be known while responsibility is unresolved.')}</p>
      <button class="to-review" data-jump>${t('看處理建議','Review actions')} ↓</button>
    </section><section id="recommendations"></section></div>
    <section id="minutes"></section>
    <p class="note">${t('下季查四件事：原因查證了嗎？會重複嗎？能先改流程嗎？成本是否已計入？','Next quarter, verify the cause, check recurrence, look for a process fix and rule out double counting.')}</p>
    ${own?basis(4):''}
    <div class="advance"><button data-export>${t('下載決策備忘','Download decisions')} ↓</button></div>
    <p class="note">${t('本機演練。離開或重整會清除本頁資料。備忘由你保管，正式交易另須簽核。','Local exercise. Leaving or reloading clears this page. Keep your downloaded memo. Live transactions need separate sign-off.')}</p>
   </section>`
}

function message(r) {
  if (r.error==='input' && !data().sales && !data().plan && !data().actual)return t('先填全年營收、原估和實際貢獻率，這裡會算出全年差額。','Enter annual sales and both contribution rates to see the gap here.')
  if (r.error==='input')return t(`請填兩個貢獻率與全年營收。營收須大於零，最多十億${unit()}，最多兩位小數。`,`Enter positive annual sales up to 1 billion ${unit()} and both margins, with up to two decimal places.`)
  if (r.error==='noGap')return t(`實際貢獻 ${cash(r.realized)}，已達原估或超出。先維持標準，下季再確認。`,`Actual contribution of ${cash(r.realized)} meets or beats plan. Keep the limits and review next quarter.`)
  if (r.error==='cause')return t(`請填「${label(r.id)}」的正數金額，或取消勾選。`,`Enter a positive amount for “${label(r.id)}” or clear the box.`)
  if (r.error==='split')return t('責任分攤請填非負金額或留白。','Enter nonnegative allocations or leave blank.')
  if (r.error==='overSplit')return t(`分攤超出空運費 ${cash(-r.pending)}，請查重。`,`Allocations exceed freight by ${cash(-r.pending)}. Check duplicates.`)
  if (r.error==='excess')return t(`已超列 ${cash(-r.unassigned)}，請先排除重複金額。`,`Over by ${cash(-r.unassigned)}. Remove duplicate amounts.`)
  return ''
}
const colours=['#bd6a38','#e2b958','#70b9ac','#dd9079','#b7bfd2','#95b966','#e7d7ae','#557370']
function pendingAmounts(r){
  return t(`其中，已填待查 ${cash(r.amounts.unknown)}，尚未分配 ${cash(r.unassigned)}。`,`Of this, ${cash(r.amounts.unknown)} awaits verification and ${cash(r.unassigned)} is unassigned.`)
}
function totals(r){
  const note=message(r)
  if(r.error==='input'||r.error==='noGap')return `<p>${note}</p>`
  const decline=r.expected>0?(r.shortfall/r.expected*100):null
  return `<div class="total-row">
    <div><small>${t('這一年少留','Annual shortfall')}</small><strong>${cash(r.shortfall)}</strong></div>
    <div><b>${cash(r.expected)} → ${cash(r.realized)}</b>
      <p>${t(`貢獻率少 ${fmt(r.points/100)} 個百分點`,`Down ${fmt(r.points/100)} percentage points`)}${decline===null?'':' · '+t('金額減少 ','Amount down ')+pct(decline)}</p></div></div>
    ${note?`<p class="bad">${note}</p>`:`<div class="spectrum" aria-hidden="true"></div>
    <div class="total-row"><b>${t('已說明','Explained')} ${cash(r.explained)}</b><b>${t('尚未說明','Unexplained')} ${cash(r.remaining)}</b></div>
    ${r.amounts.unknown?`<p class="uncertain">${pendingAmounts(r)}</p>`:''}`}`

}
let selected = ''
let notice = ''
function draftFor(row) {
  const d = data()
  const pending = row.key==='air-pending'||row.id==='unknown'
  if (!d.drafts[row.key]) {
    const pattern = pending || isOwn() ? 'verify' : defaults[row.id]
    const {route}=propose(row.id,pattern,row.owner,t)
    d.drafts[row.key]={pattern,route,why:'',by:'',where:'',when:quarter(new Date())}
  }
  return d.drafts[row.key]
}
function panel(r){
  if(r.error) return `<h3>${t('先核對金額','Check the figures')}</h3><p>${message(r)}</p>`
  const items = targets(r)
  if (!items.length) return `<h3>${t('先選一個原因','Pick a cause')}</h3><p>${t('從影響最大的項目開始。未確認的金額可留待下季查明。','Start with the largest item. Leave uncertain amounts open for review.')}</p>`
  const row = items.find(i=>i.key===selected) || items[0]
  selected = row.key
  const d=draftFor(row)
  const pending=row.key==='air-pending'||row.id==='unknown'
  const suggestion=propose(row.id,d.pattern,row.owner,t)
  const saved=data().decisions[row.key]
  const line=(key,name,placeholder)=>`<label>${name}<input type="text" autocomplete="off" required maxlength="120" data-decision="${key}" value="${html(d[key])}" placeholder="${placeholder}"></label>`
  return `<h3>${t('下一單，先改哪裡？','What changes next time?')}</h3>
   <label>${t('選一筆討論','Pick an item')}
    <select id="item">${items.map(item=>`<option value="${item.key}" ${item.key===selected?'selected':''}>${targetTitle(item)} · ${cash(item.amount)} ${data().decisions[item.key]?'✓':''}</option>`).join('')}</select></label>
   ${pending?`<p class="note">${t('待查款項先列入觀察。核實後再分配到原因。','Keep this amount under review until you can assign a cause.')}</p>`:`<label>${t('這次屬於哪一種？','How would you classify it?')}<select id="pattern">${options(patterns,d.pattern)}</select></label>`}
   <aside><b>${t('AI 建議 · 預寫，依選項顯示','AI suggestion · scripted for this choice')}</b>${suggestion.tip}</aside>
   <form id="decide">
    <label>${t('我的處理方式','My action')}<select id="route">${options(pending?['watch']:routes,d.route)}</select></label>
    ${line('why',t('理由與下一步','Reason and next step'),t('例如：請貨代確認截關日','e.g. Confirm the cut-off with logistics'))}
    <div class="split-grid">
      ${line('by',t('核准人','Approver'),t('職稱或代號','Role or initials'))}
      ${line('where',t('適用範圍','Scope'),t('例如：同類訂單','e.g. Repeat orders'))}
    </div>
    <label>${t('下次檢討日','Review on')}<input type="date" required data-decision="when" min="${today()}" value="${html(d.when)}"></label>
    <small>${t('預設三個月後。樣本太少就繼續觀察。僅記錄在這份演練。','Defaults to three months. Keep observing if orders are scarce. This records a decision in the exercise only.')}</small>
    <p id="form-note" role="status">${saved?t('本項已記錄。','Recorded for this item.'):''}</p>
    <div class="form-buttons">
      <button type="submit" class="primary">${t('確認採用','Confirm action')}</button>
      <button type="button" data-defer>${t('暫不採用','Defer')}</button>
    </div>
   </form>`
}

function today(){
  const date=new Date()
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-')
}

function decisionText(row,d) {
  return [
    targetTitle(row)+' · '+cash(row.amount)+' · '+label(d.pattern),
    label(d.route)+' — '+d.why,
    [t('核准人','Approver')+' '+d.by,t('範圍','Scope')+' '+d.where,t('檢討日','Review')+' '+d.when].join(' · ')
  ]
}
function minutes() {
  const r=audit(data())
  const items=r.error?[]:targets(r)
  const chosen=items.filter(row=>data().decisions[row.key])
  for(const item of items) {
    const option=$('#item option[value="'+item.key+'"]')
    if(option)option.textContent=targetTitle(item)+' · '+cash(item.amount)+(data().decisions[item.key]?' ✓':'')
  }
  $('#minutes').hidden=items.length===0
  $('#minutes').innerHTML=`<p role="status">${html(notice)}</p>${items.length?`<h3>${t('下一單查核清單','Next-order checklist')} · ${chosen.length} / ${items.length}</h3>
    ${chosen.length?'':`<p>${t('確認採用後，會列出負責人和下次檢討日。','Confirm an action to list the approver and next review date.')}</p>`}
    ${chosen.map(row=>{
      const [title,action,who]=decisionText(row,data().decisions[row.key])
      return `<article><div><b>${html(title)}</b><p>${html(action)}</p><small>${html(who)}</small></div>
        <button data-undo="${row.key}">${t('撤回','Withdraw')}</button></article>`
    }).join('')}`:''}`
  $('[data-export]').disabled=!!r.error && r.error!=='noGap'
}

function updateLedger() {
  const d=data(),r=audit(d)
  $('#totals').innerHTML=totals(r)
  for(const key of causes){
    const part=$('[data-share="'+key+'"]')
    part.textContent=(!r.error&&r.amounts[key])?pct(r.amounts[key]/r.shortfall*100):''
  }
  if(!r.error){
    const chart=$('.spectrum')
    let x=0
    const segments=causes.filter(k=>r.amounts[k] && k!=='unknown').map(k=>{
      const w=r.amounts[k]/r.shortfall*1000
      const segment=`<rect x="${x}" width="${w}" height="12" fill="${colours[causes.indexOf(k)]}"><title>${label(k)} ${cash(r.amounts[k])}</title></rect>`
      x+=w
      return segment
    }).join('')
    chart.innerHTML=`<svg viewBox="0 0 1000 12" preserveAspectRatio="none" width="100%" height="100%">${segments}</svg>`
  }
  $('#pending').textContent=r.error?message(r):t(`責任待查 ${cash(r.pending)}`,`Responsibility pending: ${cash(r.pending)}`)
  $('#recommendations').innerHTML=panel(r)
  minutes()
}
function invalidate(key) {
  const d=data()
  const old=Object.keys(d.decisions)
  for(const item of old){
    if(!key || item===key || (key==='air'&&item.startsWith('air-')))delete d.decisions[item]
  }
  if (old.length!==Object.keys(d.decisions).length)notice=t('條件已變，受影響的決定請重新確認。','Terms changed. Reconfirm affected items.')
}
function respond(){
  const d=data()
  if(!selected||!$('#decide'))return
  const draft=d.drafts[selected]
  if(!draft.why.trim()||!draft.by.trim()||!draft.where.trim()||!draft.when || draft.when<today()) {
    $('#form-note').textContent=t('請填完四項，檢討日須為今天或以後。','Complete all four fields and choose today or later.')
    return
  }
  if(audit(d).error)return
  d.decisions[selected]={...draft}
  notice=t('已加入下一單清單。正式報價仍須另行簽核。','Added to the checklist. A real quote requires separate approval.')
  $('#form-note').textContent=notice
  minutes()
  $('#minutes').scrollIntoView({block:'nearest'})
}
function memoLines(){
 const d=data(),r=audit(d)
 if (r.error&&r.error!=='noGap')return []
 const lines=[isOwn()?t('自填年度資料','Your annual figures'):t('年度演練 · 合成資料','Annual exercise · sample figures'),
   t('全年營收','Annual sales')+' ('+currency()+') '+cash(r.sales),
   t('貢獻率','Margin')+' '+pct(r.plan/100)+' → '+pct(r.actual/100),
   t('貢獻金額','Contribution')+' '+cash(r.expected)+' → '+cash(r.realized)]
 if(r.error)return [...lines,message(r)]
 lines.push(t('同一營收下的年度落差','Annual gap at the same sales')+' '+cash(r.shortfall)+' · '+fmt(r.points/100)+t(' 個百分點',' percentage points')+(r.expected>0?' · '+t('金額減少 ','Amount down ')+pct(r.shortfall/r.expected*100):''),
   t('已說明','Explained')+' '+cash(r.explained),t('未說明','Unexplained')+' '+cash(r.remaining))
 if(r.amounts.unknown)lines.push(pendingAmounts(r))
 for(const row of targets(r)){
   const decision=d.decisions[row.key]
   lines.push('',...(decision?decisionText(row,decision):[targetTitle(row)+' · '+cash(row.amount)+' · '+t('待覆核','Review pending')]))
 }
 return [...lines,'',t('本季逐項覆核。改長期門檻前，查證持續性、其他改善方案與重複計算。','Review quarterly. Check recurrence, alternatives and double counting before changing long-term limits.')]
}

function bindLedger(){
 $('#annual').addEventListener('submit',e=>{ e.preventDefault(); respond() })
 $('#annual').addEventListener('input',e=>{
   const el=e.target
   const name=el.dataset.input
   const d=data()
   if(name){
     const [type,id]=name.split('-')
     if(type==='amount')d.amounts[id]=el.value
     else if(type==='split')d.split[id]=el.value
     else d[type]=el.value
     invalidate(type==='split'?'air':id)
     updateLedger()
   }
   if(el.dataset.decision){
     d.drafts[selected][el.dataset.decision]=el.value
     invalidate(selected)
     $('#form-note').textContent=''
     minutes()
   }
 })
 $('#annual').addEventListener('change',e=>{
   const el=e.target, id=el.dataset.reason
   const d=data()
   if(id){
     const box=el.closest('.line').querySelector('input[type=text]')
     box.parentElement.parentElement.hidden=!el.checked
     if(el.checked){d.amounts[id]=box.value;selected=id==='air'?'air-pending':id}
     else{delete d.amounts[id];invalidate(id)}
     if(id==='air')$('#split').hidden=!el.checked
     updateLedger()
     if(el.checked)box.focus({preventScroll:true})
   }else if(el.id==='item'){
     selected=el.value
     updateLedger()
     $('#item').focus({preventScroll:true})
   }else if(el.id==='pattern'){
     const row=targets(audit(d)).find(i=>i.key===selected)
     const draft=d.drafts[selected]
     draft.pattern=el.value
     draft.route=propose(row.id,draft.pattern,row.owner,t).route
     invalidate(selected)
     updateLedger()
     $('#pattern').focus({preventScroll:true})
   }else if(el.id==='route'){
     d.drafts[selected].route=el.value
     invalidate(selected)
     $('#form-note').textContent=''
     minutes()
   }
 })
 $('#annual').addEventListener('click',e=>{
   const btn=e.target.closest('button')
   if(!btn)return
   if(btn.hasAttribute('data-jump'))$('#recommendations').scrollIntoView({block:'start'})
   if(btn.dataset.undo||btn.hasAttribute('data-defer')){
     const key=btn.dataset.undo||selected
     delete data().decisions[key]
     notice=t('此項保留待覆核。','This item is pending review.')
     selected=key
     updateLedger()
     $('#item')?.focus()
   }
 })
 updateLedger()
}

return {ledger, bindLedger, memoLines, clear(){selected='';notice=''}}
}
