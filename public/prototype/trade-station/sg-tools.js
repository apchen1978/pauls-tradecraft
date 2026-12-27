import {money, days} from './case.js?v=auto'
import {SG} from './sg-order.js?v=auto'

const origin = 'https://apchen1978.github.io'
const paths = {desk:'commercial-decision-desk',profit:'trade-profit-navigator-demo'}
const terms = {
  pending:['付款待確認','Payment pending'],
  advance:['訂金 30%，出貨前付清尾款','30% advance, balance before shipment'],
  net30:['到貨後 30 天付清','Full payment 30 days after arrival'],
  net90:['到貨後 90 天付清','Full payment 90 days after arrival']
}
const label = (key,zh)=>terms[key][zh?0:1]
const amount = n => (n<0?'−':'')+'US$'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})

export function preview(c,qty,price,payment) {
  if (!Number.isSafeInteger(qty) || qty<1 || qty>1e6 || !Number.isFinite(price) ||
      price<=0 || price>1e7 || Math.abs(price*100-Math.round(price*100))>1e-6 ||
      !Object.hasOwn(terms,payment)) return null
  const resized = c.sgFactory && qty!==c.inputs.qty.v
  const base = resized ? {...c,inputs:{...c.inputs,goods:c.sgFactory.previous}} : c
  const lot=money(base,{qty,price})
  const timing=days(c)
  if (resized) timing.total+=c.sgFactory.previousDays-c.sgFactory.days
  const shipDays=timing.total-c.inputs.seaDays.v
  return {qty,price,payment,moq:c.product.moq,cost:lot.cost,sales:lot.sales,
    goods:lot.lines[0][1],shipDays,arrivalDays:timing.total}
}

export function toolsPanel(c,zh,results) {
  const t=(cn,en)=>zh?cn:en
  const pay=c.sgPayment ?? 'pending'
  const profit=results.profit
  const deskNotes = {
    minimum:t('先確認工廠最低訂量。','Check the factory minimum.'),
    price:t('先重談價格或數量。','Revisit price or quantity.'),
    terms:t('請買方書面確認付款時程。','Request a written payment schedule.'),
    deposit:t('請財務核對訂金與尾款。','Verify the deposit and balance.'),
    credit:t('請財務核對授信與收款保障。','Verify credit and payment security.')
  }
  const tip=profit?.balance<0?t('先重談價格或付款條件。','Review price or payment before committing.'):''
  return `<section id="sg-tools">
    <p>${t('付款試算','Payment scenario')} · <b>${label(pay,zh)}</b></p>
    <div class="sg-choices">
      <button type="button" data-tool="desk"><small>${t('商務決策工作台','Commercial Decision Desk')} ↗</small>
        <strong>${t('這筆能接嗎？','Can we accept this order?')}</strong>
        ${results.desk?t('暫緩接單。','Hold. ')+deskNotes[results.desk.reason]:t('看接單前還缺什麼。','See what needs checking.')}</button>
      <button type="button" data-tool="profit"><small>${t('貿易利潤導航','Trade Profit Navigator')} ↗</small>
        <strong>${t('收款晚了，還剩多少？','What if payment comes later?')}</strong>
        ${profit?.funding!=null ? t('資金成本 ','Funding ')+amount(profit.funding)+t(' · 扣除後 ',' · After funding ')+amount(profit.balance)+' '+tip :
          t('比較訂金、30 天和 90 天。','Compare a deposit with 30 or 90 days.')}</button>
    </div>
    <details><summary>${t('第一次用？看怎麼試','First time? See how it works')}</summary>
    <p>${t('先在工作台試改付款方式，帶回後再打開利潤導航。比較晚收款要多墊多少錢。改條件後，請重新試算另一頁並覆核原有查核項目。','Try payment terms in the desk, apply them here, then open the navigator to compare funding costs. Recheck the other tool and prior checks whenever terms change.')}</p></details>
  </section>`
}

export function openTool(tool,c,zh,apply) {
  if (!Object.hasOwn(paths,tool)) return
  const t=(cn,en)=>zh?cn:en
  const payment=c.sgPayment ?? 'pending'
  const dialog=document.createElement('dialog')
  dialog.id='sg-editor'
  dialog.setAttribute('aria-labelledby','sg-editor-title')
  const title=tool==='desk'?t('商務決策工作台','Commercial Decision Desk'):t('貿易利潤導航','Trade Profit Navigator')
  dialog.innerHTML=`<header><div><small>${SG.code} · v${SG.revision} · ${t('新加坡背包示範','Singapore backpack sample')}</small>
    <h2 id="sg-editor-title">${title}</h2></div><button type="button" data-close-tool aria-label="${t('取消','Cancel')}">×</button></header>
    <div class="sg-form">
      <p>${t('帶入','Current')} · ${c.inputs.qty.v} × ${amount(c.inputs.price.v)} · ${label(payment,zh)}</p>
      <div class="sg-inputs">
        <label>${t('數量（件）','Units')}<input required id="sg-qty" type="number" min="1" max="1000000" value="${c.inputs.qty.v}"></label>
        <label>${t('單價（美元）','Unit price (USD)')}<input required id="sg-price" type="number" min=".01" max="10000000" step=".01" value="${Number.isInteger(c.inputs.price.v*100)?c.inputs.price.v.toFixed(2):c.inputs.price.v}"></label>
      </div>
      <label>${t('試談付款方式','Proposed payment terms')}<select id="sg-pay">${Object.keys(terms).map(k=>`<option value="${k}" ${k===payment?'selected':''}>${label(k,zh)}</option>`).join('')}</select></label>
      <p role="status"></p>
      <iframe title="${title}" sandbox="allow-scripts allow-same-origin" referrerpolicy="no-referrer"></iframe>
      ${tool==='profit'?`<p>${t('示範年利率 8%。假設下單付工廠三成貨款，出貨日付清其餘成本。只計已列成本和墊款利息。','Example at 8% annually. Pay 30% of goods cost at order and all remaining costs at shipment. Includes listed costs and funding only.')}</p>`:''}
      <p>${t('帶回後仍須人工核准。變更條件會重開待辦，清除本次核樣與舊試算。','Manager review is required. Changing terms reopens checks and clears sample approval and previous estimates.')}</p>
      <button type="button" data-return disabled>${t('套用並帶回案件總覽','Apply and return to overview')} →</button>
    </div>`
  document.body.append(dialog)
  const get=s=>dialog.querySelector(s)
  const frame=get('iframe'), save=get('[data-return]'), message=get('[role=status]')
  let seq=0, pending, result, timer, loaded=false
  function refresh() {
    clearTimeout(timer)
    seq++
    save.disabled=true
    result=null
    pending=preview(c,get('#sg-qty').valueAsNumber,get('#sg-price').valueAsNumber,get('#sg-pay').value)
    frame.style.visibility='hidden'
    if (!pending) {
      message.textContent=t('請填正整數數量和正單價，單價最多兩位小數。','Enter whole units and a positive price with up to two decimals.')
      return
    }
    message.textContent=t('試算中…','Calculating…')
    if (loaded) frame.contentWindow.postMessage({...pending,type:'sg.v1.preview',tool,en:!zh,seq},origin)
    timer=setTimeout(()=>{message.textContent=t('工具尚未連上，請關閉後再試。','Tool unavailable. Close and try again.')},12000)
  }
  function receive(event) {
    const data=event.data
    if (!dialog.open || event.origin!==origin || event.source!==frame.contentWindow ||
        !pending || data?.type!=='sg.v1.result' || data.seq!==seq || data.tool!==tool) return
    const v=data.value
    if (tool==='desk' ? v?.decision!=='HOLD_FOR_EVIDENCE' || !['minimum','price','terms','deposit','credit'].includes(v.reason) :
      pending.payment==='pending' ? v?.funding!==null || v?.balance!==null :
      !Number.isFinite(v?.funding) || v.funding<0 || !Number.isFinite(v.balance) ||
      Math.abs(pending.sales-pending.cost-v.funding-v.balance)>.011) return
    clearTimeout(timer)
    result=tool==='desk'?{decision:v.decision,reason:v.reason}:{funding:v.funding,balance:v.balance}
    message.textContent=''
    frame.style.visibility='visible'
    frame.height=String(Math.max(175,Math.min(400,Number(data.height)||230)))
    save.disabled=false
  }
  dialog.onclose=()=>{
    clearTimeout(timer)
    window.removeEventListener('message',receive)
    dialog.remove()
  }
  get('[data-close-tool]').onclick=()=>dialog.close()
  dialog.oninput=refresh
  window.addEventListener('message',receive)
  frame.onload=()=>{loaded=true;refresh()}
  save.onclick=()=>{
    if (!result || !pending) return
    if (pending.qty!==get('#sg-qty').valueAsNumber || pending.price!==get('#sg-price').valueAsNumber ||
        pending.payment!==get('#sg-pay').value) return refresh()
    dialog.close()
    apply(pending,result)
  }
  dialog.showModal()
  refresh()
  frame.src=origin+'/'+paths[tool]+'/sg.html?lang='+(zh?'zh':'en')
}
