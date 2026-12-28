import {cycleProfile} from './cycle-profiles.js?v=auto'
import {SG} from './sg-order.js?v=auto'
import {buyerIndex, sold} from './review-model.js?v=auto'
import {reconcileLot} from './sg-close-model.js?v=auto'
import {readBook, reviewKey} from './review.js?v=auto'

const channel = cycleProfile(SG.id).channel
const demoId = 'example-gifts-a'
const kinds = ['delivery','payment','returns','complaint']

// One optional example for a first visit. Never write it as a completed sale.
const example = {
  planned:'2026-04-13', shipped:'2026-04-15', signed:'2026-04-27', delivered:'300',
  receipts:[{on:'2026-03-02',usd:'1845.00'},{on:'2026-05-30',usd:'4305.00'}],
  terms:'net30', returned:'2', allowance:'0', spent:'5730', complaint:'resolved',
  proof:true, refund:'41.00', refundedOn:'2026-06-01', price:20.50, factory:'B', channel,
  caseCode:SG.code, revision:SG.revision, currency:'USD'
}

const daysLate = (a,b)=>Math.round((Date.parse(a)-Date.parse(b))/86400000)

// Recompute from the checked figures, not a comment, a stored status label or an FX estimate.
export function signals(row, id=SG.id) {
  const profile=cycleProfile(id)
  const s=row?.settlement
  if (!profile || !s || !sold(row.status) || s.caseCode!==profile.code || s.revision!==profile.revision ||
      s.currency!=='USD' || (s.channel!==profile.channel && !(id===SG.id && s.channel===undefined)) ||
      (id!==SG.id && s.terms!=='written') ||
      !Number.isFinite(s.price) || s.price<=0 || !Number.isInteger(row.qty) ||
      Math.round(row.sales*100)!==Math.round(s.price*100)*row.qty ||
      !Array.isArray(s.receipts) || s.receipts.some(r=>!r || typeof r.on!=='string')) return []
  const r=reconcileLot({valid:true,qty:row.qty,price:s.price,sales:Math.round(row.sales*100),
    cost:Math.round(row.cost*100),payment:s.terms},s)
  if (r.error || r.hold || r.received!==Math.round(row.received*100) || r.spent!==Math.round(row.spent*100)) return []
  const items=[]
  if (r.shippedLate>0) items.push({id:'delivery',value:r.shippedLate})
  if (r.late || r.advanceShort) items.push({id:'payment',value:r.late?
    daysLate(s.receipts.map(p=>p.on).sort().at(-1),r.due):0})
  if (+s.returned>0) items.push({id:'returns',value:+s.returned})
  if (s.complaint==='resolved') items.push({id:'complaint'})
  return items
}

export function planFor(c,book) {
  const profile=cycleProfile(c.id)
  if(!profile || (c.id===SG.id && c.revision!==SG.revision) || buyerIndex(c)<0) return null
  const versions=book.lessonVersions??[]
  if(!Array.isArray(versions) || versions.some(v=>!v || typeof v.source!=='string' ||
    !Array.isArray(v.selected) || v.selected.some(k=>!kinds.includes(k)))) return {error:true}
  const row=book.rows.findLast(r=>sold(r.status))
  const demo=!book.rows.length && buyerIndex(c)===0 && c.choices.route===profile.demoRoute
  if(!row && !demo)return null
  const source=demo?demoId:row.id
  const origin=demo && c.id===SG.id ? {status:'paid',qty:300,sales:6150,cost:5730,received:6109,spent:5730,settlement:example}:row
  const items=demo && profile.demo ? profile.demo.map(([id,value])=>({id,value})) : signals(origin,c.id)
  if(!items.length)return null
  const supplier=c.id===SG.id ? origin.settlement.factory : null
  const factory=['A','B','C'].includes(supplier)?supplier:null
  const other=!!factory && !!c.sgFactory && c.sgFactory.id!==factory
  const available=items.filter(i=>i.id==='payment' || !other)
  const previous=versions.at(-1)
  const chosen=previous?.source===source ? previous.selected : []
  const selected=available.filter(i=>chosen.includes(i.id))
  return {source,demo,number:book.rows.indexOf(row)+1,factory,other,available,selected,
    canWithdraw:chosen.length>0,version:versions.length}
}

function readPlan(c) {
  if(!cycleProfile(c.id) || buyerIndex(c)<0)return {}
  const key=reviewKey(c,c.id)
  const stored=readBook(key)
  if(!stored)return {plan:{error:true}}
  return {key,stored,plan:planFor(c,stored.book)}
}

function genericCopy(item,zh) {
  const t=(cn,en)=>zh?cn:en
  const n=item.value
  switch(item.id){
    case 'delivery':return [t('交貨','Delivery'),t(`晚出貨 ${n} 天`,`Shipped ${n} day${n===1?'':'s'} late`),
      t('採購向工廠取得書面排程，確認最晚出貨日。','Purchasing: get the factory schedule and latest dispatch date in writing.')]
    case 'payment':return [t('收款','Payment'),n?t(`晚收款 ${n} 天`,`Paid ${n} day${n===1?'':'s'} late`):t('訂金未如期到齊','Deposit short at shipment'),
      t('財務請買方確認訂金、尾款日與付款憑證。','Finance: confirm the deposit, balance date and payment proof with the buyer.')]
    case 'returns':return [t('退貨','Returns'),t(`退回 ${n} 件`,`${n} unit${n===1?'':'s'} returned`),
      t('品管核對退貨原因，把同一項列入出貨抽驗。','Quality: check the return reason and include it in the pre-shipment inspection.')]
    case 'complaint':return [t('客訴','Complaint'),t('上次客訴已處理','Complaint resolved'),
      t('業務取得改善紀錄，請買方確認驗收標準。','Sales: obtain the corrective action record and agree acceptance criteria with the buyer.')]
  }
}

function copy(c,item,zh) {
  const labels=genericCopy(item,zh)
  const instruction=cycleProfile(c.id)[item.id]
  if(instruction)labels[2]=instruction[zh?0:1]
  if(item.id==='returns' && zh)labels[1]='退回 '+item.value+' '+c.product.unit
  return labels
}

export function lessonChecks(c,zh) {
  const {plan}=readPlan(c)
  if(plan?.error)return null
  return plan?.selected.map(item=>[`repeat-${plan.version}-${item.id}`,copy(c,item,zh)[2]])??[]
}

export function renderLessons(host,c,zh,refresh) {
  const t=(cn,en)=>zh?cn:en
  const sg=c.id===SG.id
  const profile=cycleProfile(c.id)
  const {key,stored,plan}=readPlan(c)
  const get=s=>host.querySelector(s)
  if(buyerIndex(c)<0 && c.choices.route===profile.demoRoute && !c.sgFactory && !c.sgPending && !c.sgChecks && !c.sgPayment && !c.choices.closed.length){
    host.innerHTML=`<button type="button" class="lesson-demo" data-lesson-demo>
      <span>${t('下一單，哪些事要先查？','What should we check next time?')}</span>
      <b>${sg?t('選禮品商 A 試看','Try buyer A'):t('選買家 A 試看','Try buyer A')} →</b></button>`
    return
  }
  if(!plan)return
  if(plan.error){
    host.textContent=t('無法核對前單提醒，請確認瀏覽器紀錄後再放行。','Prior checks unavailable. Review browser records before release.')
    return
  }
  const {source,demo,number,factory,other,available,selected,version}=plan
  const active=selected.map(i=>i.id)
  const company=c.choices.company
  const factoryLabel=factory?t(factory+' 廠','Factory '+factory):t('未記錄工廠','Factory unrecorded')
  const origin=demo?t('範例前單','Sample prior order'):t('結案 #','Closed order #')+number
  const title=available.length?t('這一單，多查哪幾件事？','What should we check on this order?'):
    t('這次沒有適用的前單提醒','No prior checks apply to this order')
  const current=active.length
  const rows=available.map(item=>{
    const [name,why,check]=copy(c,item,zh)
    return `<label><input type="checkbox" data-lesson="${item.id}" ${active.includes(item.id)?'checked':''}>
      <span><b>${name}</b><small>${why}</small><span>${check}</span></span></label>`
  }).join('')
  const note=!sg?t('新單仍須重新核准。','This order still needs approval.'):other?t('已換廠，原廠的查核暫不適用。','Factory changed. Previous factory checks are inactive.'):
    !factory?t('舊單未記錄工廠，請先核對適用性。','The previous factory was not recorded. Check applicability first.'):
    !c.sgFactory?t('選廠後會重新比對。換廠只沿用收款提醒。','We check the factory again once selected. Only payment checks carry across factories.'):''
  const instructions=sg
    ? current?t('已加入交付清單，請逐項核對。新單仍須核准。','Verify each selected check. This order still needs approval.'):
      available.length?t('勾選後按「加入查核」。新單仍須重新核准。','Select checks to add. Each order needs fresh approval.') : ''
    : current?t('已加入第六站，出貨前逐項確認。','Review the selected checks at stop 6 before shipping.'):
      t('勾選後按「加入查核」，放進第六站出貨清單。','Select checks to add to the shipping list at stop 6.')
  host.innerHTML=`<section class="lesson-panel" aria-labelledby="lesson-title">
    <div class="lesson-head"><div><small data-source></small>
      <h2 id="lesson-title" tabindex="-1">${title}</h2></div>
      ${current?`<button type="button" data-lesson-open ${sg?'data-flow="pack"':'data-stop="ship"'}>${sg?t('開啟交付清單','Open checklist'):t('到出貨清單','Shipping checklist')} · ${current} →</button>`:''}</div>
    <p>${instructions} ${note}</p>
    <div class="lesson-grid">${rows}</div>
    <div class="lesson-actions">
      ${available.length?`<button type="button" data-adopt-lessons disabled>${current?t('更新查核','Update checks'):t('加入查核','Add checks')}</button>`:''}
      ${plan.canWithdraw?`<button type="button" data-undo-lessons>${t('撤回提醒','Withdraw checks')}</button>`:''}
      <span role="status"></span>
    </div>
  </section>`
  get('[data-source]').textContent=[origin,profile.code+' v'+profile.revision,company,sg?factoryLabel:c.product.name].join(' · ')
  const apply=get('[data-adopt-lessons]')
  const chosen=()=>Array.from(host.querySelectorAll('[data-lesson]:checked'),el=>el.dataset.lesson)
  const status=get('[role=status]')
  status.textContent=(version?'v'+version+' · ':'')+(current?t(`已加入 ${current} 項`,`${current} added`):t('尚未加入','None added'))
  host.onchange=()=>{
    const ids=chosen()
    apply.disabled=!ids.length || ids.join()===active.join()
    status.textContent=t(`勾選 ${ids.length} 項，已加入 ${current} 項`,`${ids.length} selected · ${current} applied`)
  }
  function save(ids) {
    try {
      if (localStorage.getItem(key)!==stored.raw) throw Error()
      const versions=stored.book.lessonVersions??[]
      const entry={source,selected:ids,time:Date.now()}
      localStorage.setItem(key,JSON.stringify({...stored.book,lessonVersions:[...versions,entry]}))
    } catch {
      status.textContent=t('未更新，請重開本案核對最新紀錄。','Not changed. Reopen the case to check the latest record.')
      return
    }
    c.choices.closed=c.choices.closed.filter(k=>!k.startsWith('repeat-'))
    if(c.sgChecks) c.sgChecks=c.sgChecks.filter(k=>!k.startsWith('repeat-'))
    refresh()
  }
  if(apply)apply.onclick=()=>save(chosen())
  if(plan.canWithdraw)get('[data-undo-lessons]').onclick=()=>save([])
}
