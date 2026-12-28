import { money, next } from './case.js?v=auto'
import { samples, routes } from './lot.js?v=auto'
import { buyerIndex, cents, outcomes, reasons, ruleAt, sold, stress, validBook, validRecord, variance, proposal } from './review-model.js?v=auto'

const empty = () => ({ v: 1, rows: [], versions: [] })
const amount = n => (n < 0 ? '−' : '') + 'US$' + Math.abs(cents(n)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const number = n => n.toLocaleString('en-US', { maximumFractionDigits: 2 })
const percent = n => number(n * 100) + '%'
const escape = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')

export const reviewKey = (c,id) => 'trade-station.review.v1/' + [id,c.choices.route,buyerIndex(c)].join('/')

export function readBook(key) {
  try {
    const raw = localStorage.getItem(key)
    const book = raw ? JSON.parse(raw) : empty()
    return validBook(book) ? { raw, book } : null
  } catch { return null }
}

export function renderReview(host, { c, id, zh, orderId, fx, startNext, reconcile = false }) {
  const product = samples.find(row => row[0] === id)
  if (!product) return
  const plan = money(c)
  if (![plan.sales, plan.cost].every(n => Number.isFinite(n) && n >= 0 && n <= 1e9) || cents(plan.cost) <= 0) return
  const t = (cn, en) => zh ? cn : en
  const buyer = buyerIndex(c)
  const scope = [id, c.choices.route, buyer].join('/')
  const key = reviewKey(c,id)
  let stored = readBook(key)
  let book = stored?.book ?? empty()
  const saved = () => book.rows.find(row => row.id === orderId)
  const reasonText = {
    unclear: t('先問買方這次卡在哪裡，記下原話。', 'Ask the buyer what held up the order and record their words.'),
    price: t('先問買方的目標到岸價和數量，再談折扣。', 'Ask for target landed cost and quantity before offering a discount.'),
    timing: t('先問最晚到貨日，再請工廠確認檔期。', 'Get the latest arrival date and confirm the production slot.'),
    terms: t('請買方書面確認預付比例和尾款到期日。', 'Ask the buyer to confirm the advance and balance due date in writing.'),
    authority: t('寄樣前，先問誰批樣、誰能簽採購單。', 'Before sampling, ask who approves samples and signs the purchase order.')
  }
  const statusNames = [t('成交','Sold'),t('再下單','Repeat order'),t('流失','Lost'),t('主動放棄','Declined')]
  const reasonNames = [t('原因待確認','Unconfirmed'),t('價格','Price'),t('交期','Delivery'),t('付款條件','Payment terms'),t('採購權限','Buying authority')]
  const common = t('僅套用於同一示範產品、方案與買方選擇','Only for this sample product, route and buyer selection')
  const context = [product[zh ? 1 : 2], routes.get(c.choices.route)?.[zh ? 0 : 1], buyer < 0 ? t('未指定買方','No buyer selected') : c.choices.company].map(escape).join(' · ')
  const title = saved() ? t('這筆已結案，下次怎麼報？','Order saved. What should change next time?') :
    t('成本多 10%，這筆還有賺嗎？','If costs rise 10%, do you still make money?')
  const openLabel = saved() ? t('查看結案','View outcome') : t('試算一次','Try it')
  host.innerHTML = `<section class="review" aria-label="${t('訂單回顧','Deal review')}">
    <button type="button" class="review-start" aria-controls="review-body" aria-expanded="false">
      <span><small>${t('訂單回顧 · 示範資料','Deal review · Sample data')}</small>
      <strong>${title}</strong></span>
      <span class="review-action">${openLabel} ↗</span>
    </button>
    <div class="review-applied" hidden></div>
    <div id="review-body" hidden>
      <p class="review-context">${context} · ${number(plan.qty)} ${t('件','units')}</p>
      <div class="review-columns">
        <div class="review-inputs">
          <h2>${t('這筆生意的結果','Order outcome')}</h2>
          <div class="review-options">${outcomes.map((s,i)=>`<button type="button" data-outcome="${s}">${statusNames[i]}</button>`).join('')}</div>
          <div id="review-amounts">
            <div class="review-fields">
              <label>${t('實收（美元）','Received (USD)')}<input id="review-sales" type="number" min="0" max="1000000000" step=".01" value="${cents(plan.sales)}"></label>
              <label>${t('實付成本（美元）','Actual cost (USD)')}<input id="review-cost" type="number" min="0" max="1000000000" step=".01" value="${cents(plan.cost*1.1)}"></label>
            </div>
            <button type="button" id="review-shock">${t('成本 +10%','Cost +10%')}</button>
            <button type="button" id="review-reset">${t('還原預估','Reset to plan')}</button>
            <p id="review-basis"></p>
          </div>
          <label id="review-reason-wrap" hidden>${t('這筆卡在哪裡？','What held up the order?')}
            <select id="review-reason">${reasons.map((s,i)=>`<option value="${s}">${reasonNames[i]}</option>`).join('')}</select>
          </label>
        </div>
        <div class="review-totals" role="status"></div>
      </div>
      <div id="review-advice"></div>
      <p id="review-message" role="status"></p>
      <details class="review-history"><summary></summary><div></div></details>
      <p class="review-fine">${common} · ${t('規則試算，成效未驗證。只存在這台瀏覽器，不含在上方案件檔。正式報價、寄樣與接單都要另行核准。','Illustrative calculations, outcomes unverified. Browser only, separate from the case file. Quotes, samples and orders need separate approval.')}</p>
    </div>
  </section>`
  const root = host.firstElementChild
  const get = selector => root.querySelector(selector)
  const start = get('.review-start')
  const body = get('#review-body')
  const sales = get('#review-sales')
  const cost = get('#review-cost')
  const reason = get('#review-reason')
  const message = get('#review-message')
  let status = saved()?.status ?? 'paid'
  const existing = saved()
  if (existing && sold(status)) {
    sales.value = existing.received
    cost.value = existing.spent
  } else if (existing) reason.value = existing.reason
  const basis = () => status === 'repeat' ? money(c, { repeat: true }) : plan
  const draft = () => ({
    id: orderId, time: Date.now(), qty: plan.qty, sales: cents(plan.sales), cost: cents(basis().cost), status,
    received: sold(status) ? sales.valueAsNumber : null, spent: sold(status) ? cost.valueAsNumber : null,
    reason: sold(status) ? null : reason.value
  })
  const action = (name, label) => `<button type="button" data-review-action="${name}">${label}</button>`
  const advice = (rule, m) => {
    const test = stress(m, rule)
    const lines = []
    if (rule.reason) lines.push(reasonText[rule.reason])
    if (rule.rate > 0) lines.push(t(
      `依 ${rule.count} 筆示範結算，多留 ${percent(rule.rate)} 成本（${amount(test.reserve)}）。原估 ${amount(m.sales-m.cost)}，預留後剩 ${amount(test.left)}。`,
      `Using ${rule.count} settled sample ${rule.count===1?'order':'orders'}, allow ${percent(rule.rate)} extra cost (${amount(test.reserve)}). Estimated contribution moves from ${amount(m.sales-m.cost)} to ${amount(test.left)}.`))
    if (rule.shortReceipts) lines.push(t(
      `有 ${rule.shortReceipts} 筆實收低於預估。先跟財務核對折讓、扣款和未收款。`,
      `Receipts fell short on ${rule.shortReceipts} ${rule.shortReceipts === 1 ? 'order' : 'orders'}. Ask finance to reconcile discounts, deductions and unpaid balances.`))
    if (test.left < 0 && rule.rate > 0) lines.push(t('先重談價格或成本，暫緩承諾。','Revisit price or cost before committing.'))
    if (!lines.length) lines.push(t('目前沒有超支。下次報價前再向工廠核對成本。','No overruns recorded. Recheck costs with the factory before quoting.'))
    return lines.join(' ')
  }

  function receiptHistory(row) {
    const s=row.settlement
    if (!reconcile || s?.currency!=='USD' || !Array.isArray(s.receipts)) return ''
    const entries=s.receipts.map(r=>escape(r?.on)+' · '+amount(+r?.usd)).join(' / ')
    return `<br>${t('簽收','Signed')} ${escape(s.signed)} · ${t('到期','Due')} ${escape(s.due)}
      <br>${t('退貨','Returns')} ${number(+s.returned)} · ${t('折讓','Allowance')} ${amount(+s.allowance)}
      <br>${t('銀行入帳','Bank receipts')} · ${entries}
      ${+s.refund>0 ? '<br>'+t('退款','Refund')+' '+escape(s.refundedOn)+' · '+amount(+s.refund) : ''}`
  }

  function history() {
    const current = ruleAt(book)
    const applied = get('.review-applied')
    applied.replaceChildren()
    applied.hidden = !current
    delete applied.dataset.warning
    if (current) applied.textContent = t('報價前提醒','Before you quote') + ' · v' + book.versions.length + ' — ' + advice(current, plan)
    if (current && stress(plan, current).left < 0 && plan.left >= 0) {
      applied.dataset.warning = 'true'
      if (next(c).key === 'done') applied.textContent += t(' 這是下次報價的提醒，已核准的本批仍按原條件。',' This reminder concerns the next quote. Current approvals keep their original scope.')
    }
    const quoteNote = document.querySelector('[data-at="deal"] .review-quote')
    if (quoteNote) {
      quoteNote.hidden = !current
      quoteNote.textContent = applied.textContent
      quoteNote.dataset.warning = applied.dataset.warning ?? 'false'
    }
    if (fx) {
      applied.hidden = false
      applied.innerHTML = `<b>${t('帶回原訂單','Order restored')}</b> · ${fx.profit == null ? t('匯率試算已改用其他金額或資料不完整，未帶入。','The sales amount changed or inputs were incomplete. No FX estimate applied.') : t('匯率','FX')+' '+number(fx.fx)+' · '+t('情境貢獻','Scenario contribution')+' NT$'+number(fx.profit)+' · '+t('另列參考，不計入美元結算。','Separate from USD settlement.')}` + (current ? '<br>'+applied.textContent : '')
    }
    get('.review-history summary').textContent = t('過往結案與版本','Order and rule history')+' · '+book.rows.length
    get('.review-history div').innerHTML = book.rows.map((row,i)=>{
      const result = variance(row)
      const compare = current && result ? stress(row,current) : null
      return `<p>#${i+1} · ${new Date(row.time).toISOString().slice(0,10)} · ${statusNames[outcomes.indexOf(row.status)]} · ${number(row.qty)} ${t('件','units')}<br>${result ? t('預估','Plan')+' '+amount(result.plan)+' → '+t('結算','Actual')+' '+amount(result.actual) : reasonNames[reasons.indexOf(row.reason)]}
        ${receiptHistory(row)}
        ${compare ? '<br>'+t('按現行版本回算','At current settings')+' '+amount(compare.left) : ''}</p>`
    }).reverse().join('') + book.versions.map((version,i)=> {
      const rule = ruleAt(book,i)
      return `<p>v${i+1} · ${rule ? t('成本預留','Cost buffer')+' '+percent(rule.rate)+' · #1–'+version.end+(rule.reason?' · '+reasonNames[reasons.indexOf(rule.reason)]:'') : t('原設定','Original settings')}
        ${i<book.versions.length-1?action('restore-'+i,t('恢復此版','Restore')):''}</p>`
    }).reverse().join('') + (current ? action('original',t('停用提醒','Turn off reminder')) : '') +
    (book.rows.length ? action('export',t('匯出回顧紀錄','Export review history')) : t('尚未保存結案。','No orders saved yet.'))
  }

  function update() {
    const row = saved() ?? draft()
    const locked = !!saved()
    const paid = sold(status)
    for (const b of root.querySelectorAll('[data-outcome]')) {
      b.setAttribute('aria-pressed',String(status===b.dataset.outcome))
      b.disabled = locked
    }
    sales.disabled = cost.disabled = reason.disabled = locked
    get('#review-shock').hidden = get('#review-reset').hidden = locked
    get('#review-shock').setAttribute('aria-pressed', String(cost.valueAsNumber === cents(basis().cost * 1.1)))
    get('#review-basis').textContent = (status === 'repeat' ? t('續單免一次性費用。','Repeat orders skip setup costs. ') : '') +
      t('原估成本 ','Planned cost ') + amount(row.cost) + (locked ? '' :
        t('。可改填同一批貨實際收到和付出的金額。','. Edit the amounts to match this lot.'))
    get('#review-amounts').hidden = !paid
    get('#review-reason-wrap').hidden = paid
    const totals = get('.review-totals')
    const adviceBox = get('#review-advice')
    if (!validRecord(row) || (paid && !locked && (!sales.validity.valid || !cost.validity.valid))) {
      totals.textContent = t('請填入完整金額，最多兩位小數。','Enter both amounts to two decimal places.')
      adviceBox.replaceChildren()
      return
    }
    const diff = variance(row)
    if (locked) {
      get('.review-start strong').textContent = t('這筆已結案，下次怎麼報？','Order saved. What should change next time?')
      get('.review-context').textContent = context + ' · ' + number(row.qty) + t(' 件',' units')
      message.textContent = t('已保存當時的預估與結算，修改報價不會改寫這份紀錄。','This record keeps its original estimate and outcome, even if the quote changes.')
    }
    const result = diff ? (diff.gap===0 ? t('與預估相同','On plan') : (diff.gap<0?t('少了 ','Short by '):t('多了 ','Ahead by '))+amount(Math.abs(diff.gap))) : t('不列入已收款訂單','Excluded from settled orders')
    const scale = diff && Math.max(1, Math.abs(diff.plan), Math.abs(diff.actual))
    const bar = value => {
      const width = Math.abs(value) / scale * 100
      return `<svg class="review-bar" viewBox="0 0 200 8" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 4H200" stroke="#ffffff26" stroke-width="6"/>
        <rect x="${value < 0 ? 100 - width : 100}" y="1" width="${width}" height="6" rx="2" fill="${value < 0 ? '#ffab91' : '#eac889'}"/>
        <path d="M100 0V8" stroke="#fff" stroke-width="1"/></svg>`
    }
    totals.innerHTML = diff ? `<div class="review-figures">
      <div>${t('原估剩下','Expected to keep')}<strong>${amount(diff.plan)}</strong>${bar(diff.plan)}</div>
      <div>${t('結算剩下','Actually kept')}<strong>${amount(diff.actual)}</strong>${bar(diff.actual)}</div>
      </div><strong class="review-gap" data-loss="${diff.gap<0}">${result}</strong>
      <p>${t('收入變動','Revenue change')} ${amount(diff.salesChange)} · ${t('成本變動','Cost change')} ${amount(diff.costChange)}</p>
      <p>${diff.actual<0?t('這批虧損。下一筆先核對底價。','Loss on this lot. Check the price floor next time.'):t('只扣已列成本，尚未涵蓋所有費用。','Includes listed costs only.')}</p>` :
      `<strong>${result}</strong><p>${reasonText[row.reason]}</p>`
    const rows = locked ? book.rows : [...book.rows,row]
    const suggested = proposal(rows)
    const last = book.versions.at(-1)
    const adopted = locked && last?.end===rows.length && last.source>0
    adviceBox.innerHTML = `<div><small>${t('下一筆報價前','Before the next quote')}</small>
      <h3>${adopted?t('已採用這項提醒','Reminder adopted'):t('建議這樣做','Suggested check')}</h3>
      <p>${advice(suggested, row)}</p>
      ${suggested.count ? '<small>'+t('預留比例＝各筆超支額合計 ÷ 已收款訂單預估成本合計。節省不抵超支。僅供壓力試算。','Buffer = total overruns divided by total estimated cost on settled orders. Savings do not offset overruns. For scenario testing only.')+'</small>' : ''}</div>
      <div class="review-actions">${!locked ? action('save',t('保存這筆示範結案','Save this sample outcome')) :
        (adopted?'':action('adopt',t('我已覆核，採用提醒','I’ve reviewed it. Use this reminder'))) + action('next',t('試算下一筆 →','Try the next order →'))}</div>`
    if (locked) {
      sales.value = row.received ?? ''
      cost.value = row.spent ?? ''
    }
    if (reconcile && paid && !locked) {
      const save = adviceBox.querySelector('[data-review-action="save"]')
      save.textContent=t('先到交貨與收款對帳','Reconcile delivery and payments first')
      save.dataset.reviewAction='reconcile'
    }
    if (!stored && !locked && !(reconcile && paid)) {
      adviceBox.querySelector('[data-review-action="save"]').disabled = true
      message.textContent = t('瀏覽器無法讀取紀錄，本次只能試算。','History unavailable. Preview only.')
    }
  }

  function commit(change) {
    try {
      if (!stored || localStorage.getItem(key)!==stored.raw) throw Error()
      const next=structuredClone(book)
      change(next)
      if (!validBook(next)) throw Error()
      const raw=JSON.stringify(next)
      localStorage.setItem(key,raw)
      stored={raw,book:next}
      book=next
      message.textContent=t('已保存在這個瀏覽器。','Saved in this browser.')
      if (reconcile && saved()) document.querySelector('#sg-lessons, #order-lessons')?.replaceChildren()
      history()
      update()
    } catch {
      message.textContent=t('無法保存或其他分頁已更新，請重新開啟案件再核對。','Unable to save or another tab has updated this case. Reopen and check the record.')
    }
  }
  start.onclick=()=>{
    body.hidden=!body.hidden
    start.setAttribute('aria-expanded',String(!body.hidden))
    get('.review-action').textContent = body.hidden ? (saved() ? t('查看結案','View outcome') : openLabel) + ' ↗' : t('收起 ↑','Close ↑')
    if(!body.hidden) {
      update()
      start.scrollIntoView({block:'start'})
    }
  }
  body.oninput=update
  body.onclick=e=>{
    const button=e.target.closest('button')
    if(!button)return
    const cmd=button.dataset.reviewAction
    if (button.dataset.outcome) {
      const estimate = cents(basis().cost)
      const wasTrial = cost.valueAsNumber === cents(basis().cost * 1.1)
      status = button.dataset.outcome
      if (wasTrial || cost.valueAsNumber === estimate) cost.value = cents(basis().cost * (wasTrial ? 1.1 : 1))
      update()
    }
    if (button.id === 'review-shock') {
      const on = button.getAttribute('aria-pressed') === 'true'
      cost.value = cents(basis().cost * (on ? 1 : 1.1))
      update()
    }
    if (button.id === 'review-reset') {
      cost.value = cents(basis().cost)
      sales.value = cents(plan.sales)
      update()
    }
    if(cmd==='reconcile') {
      const section=document.querySelector('#sg-close .settle, #order-close .settle')
      if(section) {
        section.open=true
        section.querySelector('summary').focus()
        section.scrollIntoView({block:'start'})
      }
    }
    if(cmd==='save' && !(reconcile && sold(status))) {
      commit(next=>next.rows.push(draft()))
      if(reconcile && saved()) document.querySelector('#sg-close, #order-close').textContent=t('已保存未成交紀錄。','Non-sale outcome saved.')
    }
    if(cmd==='adopt'||cmd==='original'||cmd?.startsWith('restore-')){
      const version=cmd==='adopt'?{source:book.versions.length+1,end:book.rows.length}:
        cmd==='original'?{source:0,end:book.rows.length}:book.versions[Number(cmd.slice(8))]
      commit(next=>next.versions.push(version))
    }
    if(cmd==='next')startNext()
    if(cmd==='export'){
      const link=document.createElement('a')
      link.href=URL.createObjectURL(new Blob([JSON.stringify({scope,...book},null,2)],{type:'application/json'}))
      link.download='review-'+id+'.json'
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),1000)
    }
  }
  history()
  return {
    saved:!!existing,
    post(values) {
      if (!reconcile || saved()) return false
      status='paid'
      commit(next=>next.rows.push({...draft(), ...values}))
      if (!saved()) return false
      if (body.hidden) start.click()
      return true
    }
  }
}
