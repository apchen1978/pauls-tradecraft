import { stages, reasons, validOutcome, followUp, shortlist, nextProspect, storageKey } from './follow-up.js?v=auto'
import { ruleForm, bindRule, showRule } from './learned-rule.js?v=auto'

function read() {
  try {
    const raw = localStorage.getItem(storageKey)
    const book = JSON.parse(raw ?? '{}')
    return book && typeof book === 'object' && !Array.isArray(book) ? {raw,book} : null
  } catch { return null }
}

export function renderFollowUp(host, {market, rows, t, esc, lead, showStage, steps}) {
  host.hidden = !market || !rows.length
  if (host.hidden) { host.replaceChildren(); showRule(steps,{}); return }
  const labels = {
    contacted:t('Contacted','已開發'), replied:t('Replied','已回覆'), quoted:t('Quoted','已報價'),
    won:t('Won','已成交'), lost:t('Lost','未成交'),
    price:t('Price','價格'), timing:t('Delivery','交期'), authority:t('Buying authority','採購權限'), other:t('Unconfirmed','原因待查'),
    verify:t('Verify first','先查證'), follow:t('Follow up','優先跟進'), repeat:t('Repeat business','續單追蹤'),
    paused:t('On hold','暫緩'), closed:t('Closed','結案')
  }
  const lessons = {
    price:t('Ask the next buyer for a target landed price and volume before quoting.','下次報價前，先問買方目標到岸價和採購量。'),
    timing:t('Ask the next buyer for the latest acceptable arrival date.','下次先問買方最晚可接受的到貨日。'),
    authority:t('Confirm who signs the purchase order before sending a quote.','下次先確認誰能簽採購單，再談報價。'),
    other:t('Ask why the deal stopped before drawing conclusions.','先向買方確認原因，再判斷下次要改什麼。')
  }
  const tasks = {
    contacted:t('Check the contact and ask who buys this product.','核對聯絡窗口，問這項產品由誰採購。'),
    replied:t('Ask who approves the purchase and confirm the quantity.','請回覆者確認採購核准人和預計數量。'),
    quoted:t('Ask when the buyer expects to decide and which terms are still open.','問買方何時決定，還有哪個條件沒談妥。'),
    won:t('Check delivery and payment before asking about replenishment.','先核對交貨與回款，再確認補貨時間。')
  }
  const get = s => host.querySelector(s)
  let store = read()
  const records = () => store?.book[market] ?? {}
  const initial = lead?.id ?? rows[0].id
  host.innerHTML = `<details class="fu-panel"><summary><span><small>${t('Buyer follow-up · Sample data','開發回顧 · 示範資料')}</small>
    <strong>${t('Who should you follow up with next?','下一輪先跟進誰？')}</strong></span>
    <span class="fu-open">${t('Review outcomes','看開發結果')}</span></summary>
    <div class="fu-grid"><div class="fu-edit">
      <label>${t('Buyer in this search','本次名單中的買家')}<select data-buyer>${rows.map(r=>`<option value="${esc(r.id)}">${esc(r.name)}</option>`).join('')}</select></label>
      <p data-source></p>
      <div class="fu-stages">${stages.map(s=>`<button type="button" data-progress="${s}">${labels[s]}</button>`).join('')}</div>
      <label data-reason hidden>${t('Reason the deal stopped','未成交原因')}<select>${reasons.map(s=>`<option value="${s}">${labels[s]}</option>`).join('')}</select></label>
    </div>
    <div class="fu-result" aria-live="polite"></div></div>
    <div class="fu-footer">
      <p>${t('Preview a stage, then review and save. This browser keeps the latest outcome per sample and buyer. A reply or sale leaves buying authority and evidence checks open.','先試選進度，覆核後才保存。這台瀏覽器只留每個示範產品、每家買家的最近結果。收到回覆或成交後，採購權與證據仍須另行核對。')}</p>
      <button type="button" data-forget>${t('Remove record','移除此筆')}</button>
      <button type="button" data-apply>${t('Reviewed · Use next time','已覆核，帶入下一輪')}</button>
    </div><p data-notice role="status"></p>${ruleForm(t)}</details><div class="fu-saved" hidden></div>`
  const buyer = get('[data-buyer]')
  const reason = get('[data-reason] select')
  const current = () => rows.find(r=>r.id===buyer.value)
  let stage
  function draft() { return { stage, reason:stage==='lost'?reason.value:null } }
  function preview() {
    const row = current()
    const group = followUp(row,draft())
    for (const button of host.querySelectorAll('[data-progress]')) {
      button.setAttribute('aria-pressed', String(stage===button.dataset.progress))
    }
    get('[data-reason]').hidden = stage!=='lost'
    get('[data-source]').textContent = row.grade + ' · ' + row.confidence + ' · ' + row.gate.done + '/' + row.gate.total + t(' manual checks',' 項人工查核')
    const task = group==='closed' ? lessons[reason.value] : group==='paused'
      ? t('Recheck the supply route and any hold before further contact.','先確認供貨條件和暫緩原因，再決定是否聯絡。') : tasks[stage]
    get('.fu-result').innerHTML = `<small>${t('Preview','試算')}　/　${labels[stage]}</small>
      <strong>${labels[group]}</strong><p>${task}</p>
      <div>${esc(row.gate.badge)}<br>${esc(row.gate.action)}</div>`
    get('[data-forget]').hidden = !validOutcome(records()[row.id])
    get('[data-apply]').disabled = !store
    get('[data-notice]').textContent = store ? '' : t('Storage unavailable. Preview only.','瀏覽器無法保存，僅供試算。')
  }
  function select() {
    const record = records()[buyer.value]
    stage = validOutcome(record) ? record.stage : 'contacted'
    reason.value = validOutcome(record) && record.reason || 'other'
    preview()
  }
  function list() {
    const prior = records()[lead?.id]
    showStage(validOutcome(prior) ? labels[prior.stage] : null)
    const groups = shortlist(rows,records())
    const box = get('.fu-saved')
    const entries = ['follow','verify','repeat','paused','closed'].flatMap(group=>groups[group].map(row=>{
      const task = group==='closed' ? lessons[row.reason]
        : group==='paused' ? t('Review the hold','先核對暫緩原因')
        : group==='verify' ? row.gate.action : tasks[row.stage]
      return `<button type="button" data-revisit="${esc(row.id)}"><b>${labels[group]}</b>
        <span><strong>${esc(row.name)} · ${labels[row.stage]}</strong><small>${esc(row.grade)} · ${esc(row.confidence)} · ${row.gate.done}/${row.gate.total}</small>${esc(task)}</span><span aria-hidden="true">↗</span></button>`
    }))
    const prospect = nextProspect(rows, records())
    // Only a confirmed reason teaches something about the next company.
    const priorLoss = groups.closed.find(row => row.reason !== 'other')
    const prompt = priorLoss && lessons[priorLoss.reason]
    const research = prospect
      ? `<button type="button" data-prospect="${esc(prospect.id)}">
          <b>${t('Research next','下一家查誰')}</b><span><strong>${esc(prospect.name)}</strong>
          <small>${esc(prospect.grade)} · ${esc(prospect.confidence)} · ${esc(prospect.gate.badge)}</small>
          ${prompt || tasks.contacted}</span><span aria-hidden="true">↗</span></button>`
      : `<p>${t('No new A or B match available. Recheck the existing leads.','目前沒有新的 A、B 級合適對象，先複查手上的名單。')}</p>`
    box.hidden = !entries.length
    box.innerHTML = research + `<b>${t('Reviewed · Current matches','已覆核 · 目前名單')}</b>
      <p>${t('Within a follow-up group, check quotes before replies, then new contacts. Keep the original fit order for ties.','同一跟進組先看已報價，再看已回覆、已開發。同進度沿用原適配順序。')}</p>` + entries.join('')
  }
  function save(remove) {
    try {
      if (!store || localStorage.getItem(storageKey)!==store.raw) throw Error()
      const next = {...records()}
      if (remove) delete next[buyer.value]
      else next[buyer.value]=draft()
      const book = {...store.book,[market]:next}
      const raw = JSON.stringify(book)
      localStorage.setItem(storageKey,raw)
      store = {raw,book}
    } catch {
      get('[data-notice]').textContent=t('Save failed or another tab changed the records. Reload to review.','儲存失敗或其他分頁已更新，請重新載入核對。')
      return
    }
    select()
    list()
    get('[data-notice]').textContent=remove?t('Record removed.','已移除此筆。'):t('Saved for the next search.','已帶入下一輪篩選。')
  }
  buyer.value = initial
  buyer.onchange = select
  reason.onchange = preview
  host.onclick = event=>{
    const button=event.target.closest('button')
    if (!button || button.closest('.fu-rule')) return
    if (button.dataset.progress) { stage=button.dataset.progress; preview() }
    if (button.hasAttribute('data-apply')) save(false)
    if (button.hasAttribute('data-forget')) save(true)
    const target = button.dataset.revisit || button.dataset.prospect
    if (target) {
      buyer.value=target
      get('details').open=true
      select()
      buyer.focus({preventScroll:true})
      host.scrollIntoView({block:'start'})
    }
  }
  select()
  list()
  bindRule(get('.fu-rule'), { market, t, steps })
}
