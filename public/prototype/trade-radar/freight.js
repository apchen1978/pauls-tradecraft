// The homepage opens the second request. The full day walkthrough keeps its original starting point.
export const sampleTerms = { cost: 15, freight: 90, count: 6, budget: 50 }

export function freightCase(host, zh, state, lead) {
  const t = (cn, en) => zh ? cn : en
  const { cost, count, budget, freight } = sampleTerms
  const money = n => 'US$' + n
  const quantities = [count, 2, 1]
  const options = quantities.map(n =>
    `<button type="button" data-qty="${n}" aria-pressed="${n === state.qty}">${n}${t(' 款', n === 1 ? ' sample' : ' samples')}</button>`
  ).join('')
  host.innerHTML = `
    <article class="request" aria-labelledby="rq-title">
      <aside class="rq-product">
        <div class="rq-brand">TRADE<span>RADAR</span>　 /　 ${t('寄樣審核','SAMPLE REVIEW')}</div>
        <img src="backpack-800.webp?v=5" width="800" height="800" alt="${t('白馬徽章的琥珀色商務背包','Amber business backpack with a white horse emblem')}">
        <div class="rq-item"><b>${t('商務旅行背包','Travel backpack')}</b>
        <span>${t('企業禮贈品 · 每款','Per sample')} ${money(cost)}</span></div>
      </aside>
      <div class="rq-body">
        <div class="rq-route"><span>09:17 AM　 /　 ${t('新加坡','SINGAPORE')}</span><span>${t('模擬來信','SIMULATED EMAIL')}</span></div>
        <h1 id="rq-title">${t('客戶願意付運費了。<br>六款樣品，要全寄嗎？','They’ll pay for shipping.<br>Send all six samples?')}</h1>
        <blockquote>${t('「國際運費走我們的帳號。六款都能今天寄出嗎？」','“Please use our courier account. Can you send all six today?”')}</blockquote>
        <div class="rq-controls"><b>${t('試算寄樣數量','Try a quantity')}</b><div role="group" aria-label="${t('樣品款數','Number of samples')}">${options}</div></div>
        <div class="rq-ledger" aria-live="polite"></div>
        <div class="rq-facts"><span>${t('運費','Freight')} ${money(freight)} · ${t('假設買方到付','Buyer pays (assumed)')}</span><b>${t('採購權待核','Authority unknown')}</b></div>
        <div class="rq-opinion">
          <div><b>${t('AI 建議','AI advice')}</b><span>${t('先提供電子型錄，請買方選出最有機會上架的一款。','Send the catalogue first. Ask the buyer to shortlist one style.')}</span></div>
          <div><b>${t('主管覆核','Manager')}</b><span class="rq-review"></span></div>
        </div>
        <button class="rq-cta" type="button" aria-expanded="${state.open}" aria-controls="rq-instruction">${t('把判斷交給下一位同事','Prepare the team handoff')} <span aria-hidden="true">↓</span></button>
      </div>
    </article>
    <div id="rq-instruction" ${state.open ? '' : 'hidden'}>
      <b>${t('團隊交接單 · 尚未寄出','Team handoff · Nothing sent')}</b>
      <p></p>
      <button type="button" class="rq-copy">${t('複製交接單','Copy handoff')}</button>
      <span role="status"></span>
      <a href="/ai-lab/?lang=${zh?'zh':'en'}#company-context-kit">${t('用自己的公司規則試做','Build your own company rules')} ↗</a>
    </div>
    <div class="rq-disclosure">${t('合成示範 · 預寫對話 · 成效未驗證。寄件須人工核准。','Scripted demo with synthetic data. Outcomes unverified. All shipments need human approval.')}</div>
    <details class="rq-note rq-evidence" ${state.evidence ? 'open' : ''}>
      <summary><span>${lead.name.toUpperCase()}　/　${t('新加坡','SG')}</span><b>${t('AI 查到了什麼，還缺什麼？','What did the AI find?')}</b></summary>
      <p>${t('型錄與同業名錄','Catalogue and directory')} · ${lead.observation[zh?1:0]}</p>
      <p>${t('來信只提到運費到付。對方能否直接採購、誰有批樣權、何時選品，還要分別確認。','The email offers to pay freight. Verify direct purchasing authority, who signs off samples and when the review takes place.')}</p>
    </details>
    <details class="rq-note rq-field" ${state.note ? 'open' : ''}>
      <summary><span>${t('查證筆記','FIELD NOTES')}　/　01</span><b>${t('兩個網站，為什麼只算一份證據？','Two websites. How many independent sources?')}</b></summary>
      <p>${t('我們用合成名單測試 TradeRadar。同一家公司有企業官網和零售網站，兩站都提到進口業務。舊版允許研究員把它們勾成兩份獨立佐證，讓這家公司通過雙來源門檻。','We tested TradeRadar with a synthetic company whose corporate and retail sites both described its imports. The old review screen let us count both sites as independent, clearing a two-source requirement.')}</p>
      <p>${t('覆核時，我們改問「誰發布這段話？」現在同一集團只計一次，轉載不另計。若要找第二份證據，可以查原廠名錄，再核對它證明的是經銷關係，還是採購權。','We changed the question to “Who published this?” Related sites now count once and reprints add nothing. A manufacturer’s directory can corroborate distribution. Check separately who can approve a supplier.')}</p>
      <p>${t('仍須人查證 · 網站歸屬要靠人核對。即使兩份來源都成立，買方是否想下單仍未知。','Human review is still needed to identify the publishers. Even two independent sources leave buying intent open.')}</p>
    </details>
    <div class="day-links">
      <button data-day="brief">${t('回看原始索樣信與寄樣規則','Review the original request and policy')}</button>
      <button data-day="reset">${t('從市場開發開始','Start with market selection')}</button>
      <button data-case="desk">${t('進 TradeRadar 工作台','Open TradeRadar')} →</button>
    </div>`
  const ledger = host.querySelector('.rq-ledger')
  const instruction = host.querySelector('#rq-instruction')
  const text = instruction.querySelector('p')
  const status = instruction.querySelector('[role=status]')
  const buttons = host.querySelectorAll('[data-qty]')
  function update(n) {
    state.qty = n
    const amount = n * cost
    const excess = amount - budget
    buttons.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.qty) === n)))
    const outcome = excess > 0 ? t('超額，須送審','Over limit') : t('額度餘額','Remaining')
    ledger.innerHTML = `<div><span>${t('樣品','Cost')} · ${n} × $${cost}</span><strong>${money(amount)}</strong></div>
      <div><span>${t('每案額度','Policy limit')}</span><strong>${money(budget)}</strong></div>
      <div class="${excess > 0?'over':'within'}"><span>${outcome}</span><strong>${excess > 0?'+':''}${money(Math.abs(excess))}</strong></div>`
    host.querySelector('.rq-review').textContent = excess > 0
      ? t('運費有人付，樣品費仍由我們負擔。先查誰能批樣、哪天選品，再決定是否破例。','We still pay for the samples. Check who approves them and when before considering an exception.')
      : t('費用在額度內，採購權仍待核。先確認誰能批樣、哪天選品，再送主管核准。','Within budget. We still need the approver’s name and review date before signing off.')
    text.textContent = t(
      `新加坡｜買方索取六款背包，表示願付運費。試算 ${n} 款需 ${money(amount)}，${excess > 0?'超額 '+money(excess)+'，須送主管審核':'在示範額度內，仍待核准'}。先提供電子型錄，確認到付安排、直接採購權、批樣人與選品日，再向主管提報。核准前不寄件、不承諾交期。`,
      `Singapore | The buyer requested six backpacks and offered to pay freight. Sample cost for ${n}: ${money(amount)}. ${excess > 0?money(excess)+' over the limit. Escalate.':'Within the limit. Approval pending.'} Offer the catalogue first. Confirm freight billing, direct buying authority, the sample approver and review date. Get manager approval before shipping or promising dates.`)
    status.textContent = ''
  }
  update(state.qty)
  buttons.forEach(b => { b.onclick = () => update(Number(b.dataset.qty)) })
  host.querySelector('.rq-evidence').ontoggle = e => { state.evidence = e.target.open }
  host.querySelector('.rq-field').ontoggle = e => { state.note = e.target.open }
  host.querySelector('.rq-cta').onclick = e => {
    state.open = !state.open
    instruction.hidden = !state.open
    e.currentTarget.setAttribute('aria-expanded',String(state.open))
    if(state.open) instruction.scrollIntoView({block:'nearest'})
  }
  instruction.querySelector('button').onclick = async () => {
    try {
      await navigator.clipboard.writeText(text.textContent)
      status.textContent = t('已複製，未送出','Copied. Nothing sent.')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(text)
      window.getSelection().removeAllRanges()
      window.getSelection().addRange(range)
      status.textContent = t('請手動複製已選取的內容','Copy the selected text manually.')
    }
  }
}
