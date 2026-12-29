import {caseEvidence} from './own-evidence.js?v=auto'
// Suggested settings for this exercise. The owner can change them per quote.
export const rules = {
  colors: { title:['額外生產比例','Extra production'], goal:0, limit:10 },
  quality: { title:['尺寸偏差','Size deviation'], goal:1, limit:2, unit:'cm' },
  custom: { title:['剩餘零件占用','Unused parts'], goal:0, limit:300, unit:'USD', max:100000000 },
  fx: { title:['匯率試算貢獻率','Margin at test rate'], goal:18, limit:15, higher:true, max:100 },
  event: { title:['到貨緩衝','Delivery buffer'], goal:7, limit:0, higher:true, days:true },
  parts: { title:['零件備齊率','Parts coverage'], goal:105, limit:100, higher:true, min:100 },
  print: { title:['訂量占起訂量','Order vs minimum'], goal:120, limit:100, higher:true, min:100 },
  batch: { title:['預留資金占原單成本','Reserve vs goods cost'], goal:0, limit:10 },
  warranty: { title:['售後費用占營收','Service cost / sales'], goal:1, limit:2 },
  credit: { title:['墊款天數','Days financed'], goal:30, limit:60, days:true },
  margin: { title:['訂單貢獻率','Order contribution'], goal:18, limit:15, higher:true, max:100 }
}

export function thresholdLabel(rule, {goal,limit}, t) {
  const boundary = rule.higher ? t('底線','Floor') : t('上限','Limit')
  const unit = rule.days ? t(' 天',' days') : rule.unit ? ' ' + rule.unit : '%'
  return `${t('目標','Target')} ${goal}${unit} · ${boundary} ${limit}${unit}`
}

export function pendingCheck(id, settings, t) {
  if (id === 'size') return t('先算用料，公差與量法請買方簽認。','Estimate materials and agree tolerances with the buyer.')
  if (id === 'fx' && !settings?.fx) return t('請填報價匯率。試算曝險時，請再填試算匯率與台幣成本占比。','Enter the quote rate. For exposure, also enter the test rate and TWD cost share.')
  const key = id === 'freight' ? 'margin' : id
  const rule = rules[key]
  return `${t(...rule.title)} · ${thresholdLabel(rule,settings?.[key] ?? rule,t)}`
}

export function validPair(id, goal, limit) {
  const rule = rules[id]
  if (!rule) return false
  const scale = rule.days ? 1 : 100
  const valid = n => Number.isFinite(n) && n >= (rule.min ?? 0)
    && n <= (rule.max ?? (rule.days ? 3650 : 10000))
    && Math.round(n * scale) / scale === n
  return valid(goal) && valid(limit) && (rule.higher ? goal > limit : goal < limit)
}

export function recommend(result, settings = {}) {
  if (result.error) return []
  const { extra, measures, rate, sales } = result
  const rows = []
  function add(id, value) {
    const rule = rules[id]
    const { goal, limit } = settings[id] ?? (id === 'fx' ? settings.margin : null) ?? rule
    let severity = 0
    if (id === 'quality' && extra.quality.outside) severity = 3
    else if (id === 'fx' && extra.fxTest.contribution <= 0) severity = 3
    else if (id === 'margin' && result.now <= 0) severity = 3
    else if (value === null) severity = 2
    else if (rule.higher ? value < limit : value > limit) severity = 3
    else if (rule.higher ? value < goal : value > goal) severity = 1
    rows.push({id, value, goal, limit, severity})
  }
  if (extra.quality) add('quality', Math.abs(extra.quality.deviation))
  if (extra.buffer !== undefined) add('event', extra.buffer)
  if (extra.parts !== undefined) add('parts', measures.available / extra.parts * 100)
  if (extra.short !== undefined) add('print', measures.ordered / measures.minimum * 100)
  if (extra.colors) add('colors', extra.colors.excess * 100 / measures.ordered)
  if (extra.custom) add('custom', extra.custom.tied / 100)
  if (extra.fxTest) add('fx', extra.fxTest.margin)
  if (extra.tied !== undefined) add('batch', measures.goodsCost ? extra.tied / measures.goodsCost * 100 : null)
  if (measures.service !== undefined) add('warranty', measures.service / sales * 100)
  if (measures.days !== undefined) add('credit', measures.days)
  add('margin', rate)
  return rows.sort((a,b) => b.severity - a.severity)
}

function advice(row, result, t) {
  const {id, severity} = row
  const {extra} = result
  switch (id) {
    case 'quality':
      if (extra.quality.outside) return t('超出買方公差。先停下，核對量法並重新打樣。','Outside buyer tolerance. Hold the quote, check the method and resample.')
      return severity ? t('請品管複測，核對內部目標與買方公差。','Ask QC to remeasure and check both limits.') : t('請買方書面簽認樣品，再送核准。','Get written sample acceptance before approval.')
    case 'colors':
      return extra.colors.excess ? t(`多做 ${extra.colors.excess} 件。先談減色或請買方承購餘量。`, `${extra.colors.excess} extra units. Reduce colours or agree who buys the surplus.`) : t('請買方簽認配色與各色數量。','Confirm colour quantities in writing.')
    case 'custom':
      return extra.custom.unused ? t(`多備 ${extra.custom.unused} 個零件。請買方確認承購期限與保管費。`, `${extra.custom.unused} spare parts. Agree a purchase deadline and storage costs.`) : t('請採購確認採購量和到料日。','Confirm quantity and arrival date with purchasing.')
    case 'fx':
      return t('請財務確認台幣成本占比與匯率，再決定鎖價期限。','Confirm TWD costs and the exchange rate with finance before fixing a price.')
    case 'event':
      return extra.buffer < 0
        ? t(`預計晚 ${-extra.buffer} 天。請工廠重排或向買方改約到貨日。`, `${-extra.buffer} days late. Reschedule production or agree a later delivery.`)
        : t('請工廠和貨代確認生產、運送天數。','Confirm production and transit times with the factory and forwarder.')
    case 'parts':
      return extra.missing ? t(`還缺 ${extra.missing} 個零件。請採購確認補料日。`, `Short by ${extra.missing} parts. Ask purchasing when they can arrive.`)
        : t('請採購核對可用庫存，含預留貨的用量。','Verify available stock including parts for reserves.')
    case 'print':
      return extra.short ? t(`距起訂量差 ${extra.short}。先談併單或小量加價。`, `Short by ${extra.short}. Discuss pooling orders or a small-lot fee.`)
        : t('只計同規格的書面訂單，向工廠確認起訂量。','Count written orders to the same specification. Verify the minimum.')
    case 'batch':
      return row.value === null ? t('請先確認原單製造成本。','Confirm the cost of the original goods.')
        : t('請買方書面確認承購期限與剩貨處理。','Agree in writing who takes the balance and by when.')
    case 'warranty':
      return t('按已列售後費估算。先談責任上限，逐筆扣款須雙方同意。','Based on listed service costs. Cap liability and agree each deduction in writing.')
    case 'credit':
      return t('向財務確認信用額度與付款保障。','Check credit limits and payment protection with finance.')
    case 'margin':
      if (result.now <= 0) return t('已無餘額。先重談價格或降低成本。','No contribution left. Review price or cost first.')
      return severity ? t('先重談價格、折扣或費用分攤。','Review price, discount or cost sharing.')
        : t('請確認運費、關稅和資金成本都已列入。','Confirm freight, duty and financing are included.')
  }
}

export function canReviewException(row, result) {
  if (!row || row.severity !== 3) return false
  const {extra} = result
  switch (row.id) {
    case 'quality': return !extra.quality.outside
    case 'event': return extra.buffer >= 0
    case 'parts': return extra.missing === 0
    case 'print': return extra.short === 0
    case 'margin': return result.now > 0
    case 'fx': return extra.fxTest.contribution > 0
    case 'batch':
    case 'colors':
    case 'custom':
    case 'credit':
    case 'warranty': return true
    default: return false
  }
}

function exceptionPanel(row, result, adopted, recorded, t) {
  if (row.severity !== 3) return ''
  if (!canReviewException(row,result)) {
    return `<p class="oq-stop">${t('先補足條件再重算，這項不能直接放行。','Resolve this issue and recalculate before proceeding.')}</p>`
  }
  if (!adopted) return `<p class="oq-stop">${t('先選定門檻，再由負責人決定是否例外。','Choose the limits before reviewing an exception.')}</p>`
  if (recorded) return `<div class="oq-review">
    <b>${t('已記錄本次例外（演練）','Exception recorded for this estimate (demo)')}</b>
    <p data-reason></p>
    <button type="button" data-revoke="${row.id}">${t('撤銷例外','Revoke exception')}</button>
  </div>`
  return `<details class="oq-review">
    <summary>${t('負責人例外核准（演練）','Owner exception (demo)')}</summary>
    <form data-exception="${row.id}">
      <label>${t('這次為什麼可以例外？','Why make an exception this time?')}
        <input name="reason" type="text" required pattern=".*\\S.*" maxlength="160" autocomplete="off">
      </label>
      <p>${t('只適用這筆試算。改條件就要重審，正式報價另須簽核。','Only for this estimate. Changes require a fresh review. A formal quote still needs sign-off.')}</p>
      <button type="submit">${t('確認本次例外','Confirm this exception')}</button>
    </form>
  </details>`
}

export function showChecks(container, result, settings, t, exceptions = {}) {
  const rows = recommend(result, settings)
  if (!rows.length) {
    container.replaceChildren()
    return
  }
  const number = value => value.toLocaleString('en-US', {maximumFractionDigits: 2})
  const labels = [t('達標','On target'),t('再核對','Review'),t('待確認','Check cost'),t('暫緩','Hold')]
  function item(row) {
    const {id, value, goal, limit, severity} = row
    const rule = rules[id]
    const chosen = settings[id]
    const choice = chosen?.choice ?? 'suggested'
    const state = {suggested:t('建議','Suggested'), adopted:t('已採用','Adopted'), changed:t('已修改','Custom'), saved:t('我的標準','My limits')}[choice]
    const unit = rule.days ? t('天','days') : rule.unit ?? '%'
    const boundary = rule.higher ? t('底線','Floor') : t('上限','Limit')
    const format = n => rule.unit === 'USD' ? 'US$'+number(n) : number(n) + (rule.unit ? ' '+unit : rule.days ? t(' 天', n === 1 ? ' day' : ' days') : '%')
    let actual = value === null ? '—' : format(value)
    if (value !== null && severity === 1 && Number(value.toFixed(2)) === goal) {
      actual = (rule.higher ? '&lt;' : '&gt;') + format(goal)
    }
    if (value !== null && severity === 3 && (rule.higher ? value < limit : value > limit) && Number(value.toFixed(2)) === limit) {
      actual = (rule.higher ? '&lt;' : '&gt;') + format(limit)
    }
    if (id === 'quality') actual += t(` · 買方 ±${result.extra.quality.tolerance} cm`, ` · Buyer ±${result.extra.quality.tolerance} cm`)
    const field = (name, label, n) => `<label>${label} (${unit})
      <input name="${name}" required type="number" inputmode="${rule.days ? 'numeric' : 'decimal'}" min="${rule.min ?? 0}" max="${rule.max ?? (rule.days ? 3650 : 10000)}" step="${rule.days ? 1 : 0.01}" value="${n}"></label>`
    return `<details data-check="${id}" data-level="${severity}" data-choice="${choice}">
      <summary><span class="oq-state">${exceptions[id] ? t('例外演練','Exception') : labels[severity]}</span>
        <span>${t(...rule.title)} <b>${actual}</b>
          <small>${state} · ${id === 'quality' ? t('內部 ','Internal ') : ''}${thresholdLabel(rule,row,t)}</small></span></summary>
      <div class="oq-detail">
        ${row === first ? '' : `<p>${advice(row,result,t)}</p>`}
        ${caseEvidence(id,t)}
        <form data-standard="${id}">
          ${field('goal',t('目標','Target'),goal)}
          ${field('limit',boundary,limit)}
          <button type="submit">${chosen ? t('更新門檻','Update limits') : t('採用門檻','Adopt limits')}</button>
          <span role="alert" hidden>${rule.higher ? t('目標須高於底線。','Target must exceed the floor.') : t('上限須高於目標。','Limit must exceed the target.')}</span>
        </form>
        ${chosen ? `<div class="oq-keep">
          <button type="button" data-save-for-next="${id}">${t('留給下一單','For next order')}</button>
          <button type="button" data-default="${id}">${t('本單撤回','Withdraw here')}</button>
        </div>` : ''}
        ${exceptionPanel(row, result, chosen, exceptions[id], t)}
      </div>
    </details>`
  }
  const holds = rows.filter(row => row.severity === 3)
  const pending = holds.filter(row => !exceptions[row.id])
  const recorded = holds.length - pending.length
  const hold = pending.length
  const notes = []
  if (recorded) notes.push(t(`已記錄 ${recorded} 項例外（演練），正式報價仍須簽核。`, `Demo exceptions: ${recorded}. Formal sign-off is still required.`))
  if (result.extra.quality?.outside) notes.push(t('買方公差超限，調整內部門檻仍須暫緩。','Outside buyer tolerance. Internal limits cannot release the hold.'))
  if (result.extra.area !== undefined) notes.push(t('尺寸另請買方簽認公差和量法。','Confirm tolerances and measurement with the buyer.'))
  if (result.extra.twd !== undefined && !result.extra.fxTest) notes.push(t('台幣金額為換算值，鎖價前另核對成本幣別。','TWD is a conversion. Check the cost currency before fixing a price.'))
  let status = t('報價前請負責人確認','Owner review before quoting')
  if (hold) status = t(`暫緩報價 · ${hold} 項待處理`, `Hold quote · ${hold} to resolve`)
  else if (rows.some(row => row.severity === 2)) status = t('先補成本，再送核准','Confirm costs before sign-off')
  rows.sort((a,b) => Number(!!exceptions[a.id]) - Number(!!exceptions[b.id]))
  const first = rows[0]
  const rest = rows.slice(3)
  container.innerHTML = `<div class="oq-decision">${status}</div>
    <p class="oq-action">${advice(first,result,t)}</p>
    <p class="oq-help">${t('點開看案例與反例。建議值先試算，例外須人工核准。','Open a check for a case and counterexample. Limits are suggestions. Exceptions need approval.')}</p>
    ${rows.slice(0,3).map(item).join('')}
    ${rest.length ? `<details class="oq-more"><summary>${t(`另有 ${rest.length} 項`,`${rest.length} more checks`)}</summary>${rest.map(item).join('')}</details>` : ''}
    ${notes.length ? `<p class="oq-help">${notes.join(' ')}</p>` : ''}`
  for (const note of container.querySelectorAll('[data-reason]')) {
    note.textContent = exceptions[note.closest('[data-check]').dataset.check]
  }
}
