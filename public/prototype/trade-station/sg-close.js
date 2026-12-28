import { cycleProfile } from './cycle-profiles.js?v=auto'
import { example, orderBasis, reconcileLot } from './sg-close-model.js?v=auto'
import { SG } from './sg-order.js?v=auto'
import { next } from './case.js?v=auto'
import { fulfilmentReady } from './sg-fulfilment.js?v=auto'

const usd = cents => (cents<0?'−':'')+'US$'+(Math.abs(cents)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})

// Keep drafts in this tab only. Reuse across navigation and language changes,
// never across orders or changes to the commercial terms.
let draft
export function renderClose(host, {c,zh,orderId,review,invalidOffer}) {
  const t=(cn,en)=>zh?cn:en
  const b=orderBasis(c,orderId)
  const sg=c.id===SG.id
  const profile=cycleProfile(c.id)
  const unit=c.product.unit
  if(!b.valid || !review || review.saved || invalidOffer) {
    draft=null
    host.textContent=review?.saved?t('這筆已有回顧紀錄，請在下方查看。','See this order’s saved review below.'):
      t('請先核對案件版本、單價、數量與成本。','Verify the case revision, price, quantity and costs first.')
    return
  }
  const initial = () => c.sgNewOrder
    ? {...example(b), shipped:'', signed:'', delivered:'0', receipts:[]}
    : example(b)
  const changed=draft && draft.id===orderId && draft.key!==b.key
  if(draft?.key!==b.key) draft={id:orderId,key:b.key,data:initial(),open:!!(changed && draft.open),changed}
  const state=draft
  const get=s=>host.querySelector(s)
  const field=(key,label,type='number',step='.01')=>`<label>${label}<input data-ledger="${key}" type="${type}" ${type==='number'?'min="0" step="'+step+'"':''}></label>`
  const notes={
    dates:t('請核對日期，簽收不可早於出貨。','Check dates. Delivery cannot precede shipment.'),
    qty:t('件數需為整數，退貨不得超過簽收，簽收不得超過訂單。','Use whole units. Returns cannot exceed deliveries, and deliveries cannot exceed the order.'),
    amount:t('請填妥入帳日與正數收款。成本、折讓不得為負，美元最多兩位小數。','Complete each receipt date and positive amount. Use nonnegative costs and allowances, to two decimals.'),
    credit:t('退貨加折讓超過訂單金額，請核對貸項通知單。','Credits exceed the order. Check the credit note.'),
    delivery:t('請物流核對簽收單與短交件數。','Ask logistics for the signed receipt and check short deliveries.'),
    collect:t('請財務核對入帳，向買方確認尾款日。','Check bank receipts with finance and confirm the balance date with the buyer.'),
    refund:t('請財務核對退款，保留原始入帳紀錄。','Verify the refund with finance and keep the original receipts.'),
    refundProof:t('請核對退款日及金額，退款不可超過當日累計入帳。','Check the refund date and amount against receipts to that date.'),
    complaint:t('客訴未結，請業務取得買方處理確認。','Get the buyer’s written acceptance of the complaint resolution.'),
    terms:!sg?t('請依書面付款條件填入尾款到期日。','Enter the balance due date from the written agreement.'):t('付款條件待定。請到商務決策工作台確認到期日。','Agree payment terms in the decision desk to establish the due date.'),
    proof:t('請核對採購單、簽收、銀行入帳與折讓憑證。','Match the PO, signed receipt, bank entries and credit notes.'),
    gate:!sg?t('請逐站核對買方、價格、樣品核准與出貨清單。','Check the buyer, price, sample approval and shipping checklist at the six stops.'):t('請回總覽核對選廠資格、核樣、待辦及交付文件。','Review supplier eligibility, sample approval, open items and handover documents.'),
    ready:t('款項已對平，交負責人確認。','Amounts match. Request final review.'),
    storage:t('無法儲存，請確認瀏覽器權限及其他分頁的更新。','Unable to save. Check storage permissions and changes in other tabs.')
  }
  function paint() {
    const d=state.data
    host.innerHTML=`<details class="settle" ${state.open?'open':''}>
      <summary><span><small>${t('交貨與收款 · 示範對帳','DELIVERY & PAYMENT · SAMPLE')} · <span class="settle-code">${profile.code}</span></small>
        <strong>${t('貨交了嗎？還差多少款？','Delivered and paid in full?')}</strong><span class="settle-stage"></span></span>
        <span class="settle-total"><small data-balance-label></small><b data-outstanding></b></span></summary>
      <div class="settle-body">
        <p class="settle-note">${state.changed?t('條件已改，請重新核對。','Terms changed. Check the new example. '):''}
        ${c.sgNewOrder?t('新單沿用報價，交貨與收款請重新登錄。未保存前只留在本頁。','Quote carried forward. Record new deliveries and payments. Unsaved entries stay on this page.'):t('沿用本案報價，假設已交貨、先收三成。單據與收款為模擬，未保存前只留在本頁。','This example uses the current quote, assumes delivery and a 30% first payment. Unsaved entries stay on this page.')}</p>
        <div class="settle-grid">
          <div><h3>${t('01　交貨','01　Delivery')}</h3>
          <div class="settle-fields">${field('planned',t('預計出貨','Planned dispatch'),'date')}${field('shipped',t('實際出貨','Actual dispatch'),'date')}
          ${field('signed',t('簽收日','Signed delivery'),'date')}${field('delivered',t('簽收量（'+unit+'）','Received ('+unit+')'),'number','1')}</div>
          <p data-timing></p></div>
          <div><h3>${t('02　分次收款','02　Payments')} · USD</h3>
          ${d.receipts.map((r,i)=>`<div class="settle-receipt">${field(i+'.on',t('入帳日','Bank date'),'date')}${field(i+'.usd',t('第 '+(i+1)+' 筆','Receipt '+(i+1)))}<button type="button" data-remove="${i}" aria-label="${t('刪除第 '+(i+1)+' 筆','Remove receipt '+(i+1))}">×</button></div>`).join('')}
          <div class="settle-actions"><button type="button" data-add-payment>${t('＋ 分次收款','+ Add payment')}</button>
          <button type="button" data-balance-payment>${t('模擬收齊尾款','Try full payment')}</button></div>
          ${sg?'':field('dueOn',t('書面約定尾款日','Agreed balance due date'),'date')}
          <p data-due></p></div>
        </div>
        <details class="settle-adjust" ${state.adjust?'open':''}><summary>${t('退貨、折讓、退款與客訴','Returns, credits, refunds & complaints')}</summary>
        <div class="settle-fields">${field('returned',t('退貨量（'+unit+'）','Returns ('+unit+')'),'number','1')}${field('allowance',t('另給折讓（USD）','Other allowance (USD)'))}
        ${field('refund',t('已退款（USD）','Refund paid (USD)'))}${field('refundedOn',t('退款日','Refund date'),'date')}
        ${field('spent',t('實付總成本（USD）','Total actual cost (USD)'))}
        <label>${t('客訴','Complaint')}<select data-ledger="complaint"><option value="none">${t('無','None')}</option><option value="open">${t('待處理','Open')}</option><option value="resolved">${t('已處理','Resolved')}</option></select></label></div>
        <p>${t('退貨按本案單價全額沖減，折讓只填其他扣款。實付成本含海運，資金成本另計。','Returns are credited at the order price. Enter only additional allowances. Actual cost includes freight. Financing is separate.')}</p></details>
        <div class="settle-ledger" aria-live="polite"></div>
        <p class="settle-message" role="status"></p>
        <label class="settle-proof"><input type="checkbox" data-proof-match>${t('已核對採購單、簽收單、銀行入帳與折讓憑證，異常已處理','PO, delivery, bank and credit records checked. No unresolved discrepancies.')}</label>
        <div class="settle-actions"><button type="button" data-close-reset>${t('還原範例','Reset example')}</button>
        <button type="button" data-post>${t('負責人已覆核，保存示範結案','Reviewed by manager · Save sample outcome')}</button></div>
      </div></details>`
    for(const el of host.querySelectorAll('[data-ledger]')) {
      const [k,prop]=el.dataset.ledger.split('.')
      el.value=prop?d.receipts[k][prop]:d[k]
    }
    get('[data-proof-match]').checked=d.proof
    get('.settle').ontoggle=e=>{state.open=e.currentTarget.open}
    get('.settle-adjust').ontoggle=e=>{state.adjust=e.currentTarget.open}
    update()
  }

  function update() {
    const d=state.data, r=reconcileLot(b,d)
    const reason=r.error || r.hold || (next(c).key!=='done' || (sg && !fulfilmentReady(c)) ? 'gate' : 'ready')
    get('[data-post]').disabled=reason!=='ready'
    const delivery=!d.shipped ? t('尚未出貨','Not shipped') : !d.signed || +d.delivered!==b.qty ? t('交貨待核','Check delivery') : t('已簽收','Signed for')
    get('.settle-stage').textContent=r.error ? t('請檢查輸入','Check entries') :
      delivery+' · '+(reason==='ready'?t('待負責人覆核','Awaiting review'):t('暫緩結案','Hold open'))
    get('[data-balance-payment]').disabled=!(r.balance>0)
    get('[data-balance-label]').textContent=r.error?t('待核對','Check entries'):r.balance<0?t('溢收','Overpaid'):t('未收','Outstanding')
    get('.settle-message').textContent=(reason==='collect' || reason==='refund'
      ? get('[data-balance-label]').textContent+' '+usd(Math.abs(r.balance))+' · ' : '')+notes[reason]
    get('[data-outstanding]').textContent=r.error?'—':usd(Math.abs(r.balance))
    const ledger=get('.settle-ledger')
    ledger.hidden=!!r.error
    if(r.error){
      ledger.replaceChildren()
      get('[data-timing]').textContent=get('[data-due]').textContent=''
      return
    }
    get('[data-timing]').textContent=(r.shippedLate===null?t('未出貨','Not shipped'):
      r.shippedLate>0?t('晚出貨 '+r.shippedLate+' 天','Dispatched '+r.shippedLate+' days late'):t('準時出貨','Dispatched on time'))+
      ' · '+(!d.signed?t('未簽收','Not signed'):t('已簽收 ','Signed for ')+d.delivered+' / '+b.qty)
    get('[data-due]').textContent=(b.payment==='advance'?t('出貨前付清 · ','Before shipment · '):
      b.payment==='net30'||b.payment==='net90'?t('以簽收為到貨日，到期日 ','Due from signed delivery · '):t('到期日 ','Due date '))+
      (r.due||t('待確認','Pending'))+(r.late||r.advanceShort?t(' · 請核對延遲或訂金差異',' · Check late payment or deposit gap'):'')
    const line=(name,v)=>`<div><small>${name}</small><b>${usd(v)}</b></div>`
    ledger.innerHTML=line(t('原單','Invoice'),b.sales)+line(t('退貨及折讓','Credits'),r.net-b.sales)+
      line(t('應收淨額','Net due'),r.net)+line(t('扣退款後實收','Net receipts'),r.received)+
      line(t('成本差異','Cost variance'),r.delta)+line(t('實收減實付','Cash balance'),r.cash)
    return reason==='ready'?r:null
  }

  host.oninput=e=>{
    const d=state.data, el=e.target
    if(el.hasAttribute('data-proof-match')) d.proof=el.checked
    else if(el.dataset.ledger){
      const [k,prop]=el.dataset.ledger.split('.')
      if(prop)d.receipts[k][prop]=el.value
      else d[k]=el.value
      d.proof=false
      get('[data-proof-match]').checked=false
    }
    update()
  }
  host.onclick=e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    const d=state.data
    state.open=true
    state.adjust=get('.settle-adjust').open
    if(btn.hasAttribute('data-post')){
      const r=update()
      if(!r)return
      if(!review.post({received:r.received/100,spent:r.spent/100,settlement:{
        ...d,refundedOn:r.refund?d.refundedOn:'',caseCode:profile.code,revision:profile.revision,currency:'USD',price:b.price,
        factory:c.sgFactory?.id,channel:profile.channel,due:r.due,terms:b.payment,returnCredit:r.credit/100,netDue:r.net/100
      }})){
        get('.settle-message').textContent=notes.storage
        return
      }
      host.textContent=t('已對帳並保存，詳見訂單回顧。','Reconciled and saved in Deal review.')
      return
    }
    let focus='[data-add-payment]'
    if(btn.hasAttribute('data-close-reset')){
      state.data=initial()
      state.changed=false
      focus='[data-close-reset]'
    }else if(btn.hasAttribute('data-remove'))d.receipts.splice(+btn.dataset.remove,1)
    else {
      const r=reconcileLot(b,d)
      const full=btn.hasAttribute('data-balance-payment')
      if(full&&!(r.balance>0))return
      const on=b.payment==='advance' && d.shipped ? d.shipped : (d.signed||d.shipped||d.planned)
      d.receipts.push({on,usd:full?(r.balance/100).toFixed(2):''})
      focus=`[data-ledger="${d.receipts.length-1}.usd"]`
    }
    d.proof=false
    paint()
    get(focus)?.focus({preventScroll:true})
  }
  paint()
}
