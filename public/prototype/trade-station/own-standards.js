import { rules, recommend, thresholdLabel, validPair } from './own-checks.js?v=auto'
import { readStandard, writeStandard, reviewLimits } from './own-standards-model.js?v=auto'

function unitOf(rule,t,delta=false) {
  if (rule.days) return t('天','days')
  return rule.unit || (delta ? t('個百分點','percentage points') : '%')
}

function feedback(rule, variance, t) {
  if (variance === null) return ''
  if (!variance) return t('上次符合預估。','Last order matched the estimate.')
  const gap = Math.abs(variance) + ' ' + unitOf(rule,t,true)
  return variance > 0
    ? t(`上次比預估差 ${gap}。`, `Last order fell short by ${gap}.`)
    : t(`上次比預估好 ${gap}。`, `Last order beat the estimate by ${gap}.`)
}

export function createStandards(t, applyStandard) {
  const dialog = document.createElement('dialog')
  dialog.id = 'owner-standards'
  dialog.setAttribute('aria-labelledby','os-title')
  document.body.append(dialog)
  const get = selector => dialog.querySelector(selector)
  let rows, id, record, base, review, estimate, chosen, priorEdit

  function open(result, settings, requested) {
    estimate = result
    chosen = settings
    rows = recommend(result,settings)
    const active = rows.map(row => row.id)
    const all = Object.keys(rules)
    const saved = all.filter(key => readStandard(key).pair)
    id = requested || active.find(key => saved.includes(key)) || saved[0] || active[0] || 'margin'
    const ids = [...new Set([...active,...saved,...all])]
    dialog.lang = t('zh-Hant','en')
    dialog.innerHTML = `<div class="os-heading">
      <div><small>${t('本機儲存 · 逐項確認','This browser · One check at a time')}</small>
      <h2 id="os-title">${t('我的經營標準','My business limits')}</h2></div>
      <button id="os-close" type="button" aria-label="${t('返回這筆試算','Back to this estimate')}">×</button>
    </div>
    <div class="os-content">
      <label>${t('這次想調整哪一項？','Which check would you like to review?')}
        <select id="os-rule">${ids.map(key=>`<option value="${key}"></option>`).join('')}</select>
      </label>
      <div id="os-editor"></div>
      <p class="os-note">${t('每項只在這個瀏覽器保留一組門檻和上次差距。訂單內容與例外核准留在當頁。','This browser keeps one pair of limits and the last variance per check. Order details and exceptions stay on the original page.')}</p>
      <div class="os-bottom">
        <button type="button" data-os-back>${t('返回試算','Back to estimate')}</button>
      </div>
    </div>`
    get('#os-rule').value = id
    render(requested)
    dialog.showModal()
    dialog.scrollTop = 0
  }

  function render(fromQuote = false, notice = '') {
    record = readStandard(id)
    review = null
    priorEdit = null
    const rule = rules[id]
    const current = rows.find(row => row.id === id)
    base = (fromQuote && current) || record.pair || current || rule
    const unit = unitOf(rule,t)
    const pair = values => thresholdLabel(rule,values,t)
    for (const option of get('#os-rule').options) {
      const key = option.value
      option.textContent = t(...rules[key].title) + (readStandard(key).pair ? t(' · 已存',' · Saved') : '')
    }
    const step = rule.days ? 1 : 0.01
    const signed = ['margin','fx','event'].includes(id)
    const field = (key,label,n) => `<label>${label} (${unit})
      <input type="number" id="os-${key}" step="${step}" required autocomplete="off"
        inputmode="${signed && ['plan','actual'].includes(key) ? 'text' : rule.days ? 'numeric' : 'decimal'}" value="${n}"></label>`
    const planned = current?.value == null ? '' : Number(current.value.toFixed(rule.days ? 0 : 2))
    const amount = planned === '' ? '' : planned + (unit === '%' ? '' : ' ') + unit
    const limitLabel = rule.higher ? t('底線','Floor') : t('上限','Limit')
    const saved = record.pair
    const labels = [t('達標','On target'), t('再核對','Review'), t('待補資料','Check inputs'), t('暫緩','Hold')]
    const preview = saved && current ? recommend(estimate,{...chosen,[id]:saved}).find(row => row.id===id) : null
    let activeText = t('可直接儲存，或用結案數字調整。','Save these limits or adjust them after a review.')
    if (!current) activeText = t('本單尚未算出這一項。先填妥訂單並選取相關特性。','Complete the quote and select the relevant product terms to use this check.')
    else if (saved) activeText = t(`本單 · ${pair(current)}`, `This order · ${pair(current)}`)
    const impact = preview && preview.severity !== current.severity
      ? `${labels[current.severity]} → ${labels[preview.severity]}`
      : preview && t(`仍為「${labels[preview.severity]}」`, `Still: ${labels[preview.severity]}`)
    get('#os-editor').innerHTML = `<div class="os-status" role="status" tabindex="-1">${notice}</div>
      <div class="os-snapshot">
        <small>${saved ? t('已存標準','Saved limits') : t('本次參考','Starting point')}</small>
        <strong>${pair(saved || base)}</strong>
        ${saved && record.variance !== null ? `<p>${feedback(rule,record.variance,t)}</p>` : ''}
        <p>${activeText}</p>
        ${preview ? `<p id="os-impact">${amount || t('這項判斷','This check')} · ${impact}</p>
          <button type="button" id="os-use">${t('將已存標準套用到本單','Apply saved limits to this order')}</button>
          <small>${t('本單例外須重新核准。','Exceptions require fresh approval.')}</small>` : ''}
      </div>
      ${saved ? `<a id="os-next" href="?lang=${t('zh','en')}#my-product" target="_blank" rel="noopener noreferrer">${t('開下一筆訂單','New order')} ↗</a>` : ''}
      <details id="os-review">
        <summary>${t('結案回顧 · 看下一單怎麼調','Review a closed order')}</summary>
        <p>${t('填同一筆已結案訂單的兩個數字。預填值取自本單試算，可改。','Compare the estimate and outcome of one closed order. Edit the estimate if needed.')}</p>
        ${id === 'event' ? `<p>${t('提早 3 天填 3，晚 2 天填 -2。','Enter 3 for three days early, −2 for two days late.')}</p>` : ''}
        <div class="os-pair">${field('plan',t('原先預估','Estimate'),planned)}${field('actual',t('結案實際','Actual'),'')}</div>
        <p id="os-gap" aria-live="polite"></p>
        <button type="button" id="os-suggest" hidden>${t('帶入建議值','Use suggestion')}</button>
      </details>
      <form id="os-form">
        <b>${t('下次要用的門檻','Limits for future orders')}</b>
        <div class="os-pair">${field('goal',t('目標','Target'),base.goal)}${field('limit',limitLabel,base.limit)}</div>
        <p class="os-note">${t('儲存後，本單維持原判斷。下次由你決定是否套用。','Saving keeps this estimate as it is. Choose whether to use the limits next time.')}</p>
        <p role="alert" hidden></p>
        <button id="os-save" type="submit">${saved?t('確認更新已存標準','Confirm update'):t('確認並儲存標準','Confirm and save')}</button>
      </form>
      ${record.raw != null ? `<button type="button" id="os-delete">${t('刪除這項已存標準','Delete these saved limits')}</button>` : ''}`
    if (record.error) {
      get('#os-save').disabled = true
      warn(record.error === 'invalid'
        ? t('這項紀錄無法讀取。請先刪除這項紀錄，再重新儲存。','Unreadable record. Delete this entry before saving it again.')
        : t('瀏覽器無法儲存。仍可回到本單試算。','Storage is unavailable. You can still use the current estimate.'))
    }
  }

  function warn(message) {
    const alert = get('#os-form [role=alert]')
    alert.textContent = message
    alert.hidden = false
    alert.scrollIntoView({block:'nearest'})
  }

  function updateReview() {
    const rule = rules[id]
    const plan = get('#os-plan')
    const actual = get('#os-actual')
    review = reviewLimits(id,base,plan.valueAsNumber,actual.valueAsNumber)
    get('#os-suggest').hidden = !review?.suggested
    if (!review) {
      get('#os-gap').textContent = t('請核對預估與實際值。','Check both values.')
      return
    }
    const {variance,suggested} = review
    let note = t('建議維持原門檻。','Keep the existing limits.')
    if (suggested) {
      const label = thresholdLabel(rule,suggested,t)
      note = rule.higher
        ? t(`按差距多留緩衝，建議 ${label}。`,`Add the gap as a buffer. Suggested: ${label}.`)
        : t(`依差距收緊門檻，建議 ${label}。`,`Tighten the limits by the gap. Suggested: ${label}.`)
    } else if (variance > 0) {
      note = t('差距較大，請自行訂定門檻。','Review the large gap and set the limits yourself.')
    }
    get('#os-gap').textContent = feedback(rule,variance,t) + ' ' + note
  }

  function commit(pair) {
    const error = writeStandard(id,record,pair,review?.variance ?? record.variance)
    if (error === 'stale') return changed()
    if (error) return warn(t('儲存失敗，請確認瀏覽器允許儲存。','Could not save. Check browser storage permissions.'))
    render(false,pair ? t('已儲存，供下次選用。','Saved for future use.') : t('已刪除這項標準。','Saved limits deleted.'))
    get('.os-status').focus()
    dialog.scrollTop = 0
  }

  function changed() {
    render(false,t('其他分頁已更動這項標準。請重新確認。','Another tab changed these limits. Review the latest values.'))
    get('.os-status').focus()
  }

  dialog.onchange = e => {
    if (e.target.id === 'os-rule') {
      id = e.target.value
      render()
    }
  }
  dialog.oninput = e => {
    get('#os-form [role=alert]').hidden = !record.error
    if (e.target.matches('input')) get('.os-status').textContent = ''
    if (e.target.matches('#os-plan,#os-actual')) {
      if (priorEdit) {
        get('#os-goal').value = priorEdit.goal
        get('#os-limit').value = priorEdit.limit
        priorEdit = null
      }
      updateReview()
    } else if (e.target.matches('#os-goal,#os-limit')) priorEdit = null
  }
  dialog.onsubmit = e => {
    e.preventDefault()
    if (get('#os-actual').validity.badInput || (get('#os-actual').value && !review)) return warn(t('請先核對結案數字。','Check the review figures first.'))
    const goal = get('#os-goal').valueAsNumber
    const limit = get('#os-limit').valueAsNumber
    if (!validPair(id,goal,limit)) {
      const maximum = rules[id].max ?? (rules[id].days ? 3650 : 10000)
      if (Math.min(goal,limit) < 0 || Math.max(goal,limit) > maximum) {
        return warn(t(`請填 0 到 ${maximum} 之間的門檻。`,`Enter limits from 0 to ${maximum}.`))
      }
      if (rules[id].min === 100 && limit < 100) return warn(t('底線至少為 100%。','Minimum coverage must be at least 100%.'))
      return warn(rules[id].higher ? t('目標須高於底線。','Target must exceed the floor.') : t('上限須高於目標。','Limit must exceed the target.'))
    }
    commit({goal,limit})
  }
  dialog.onclick = e => {
    const btn = e.target.closest('button')
    if (!btn) return
    if (btn.id === 'os-close' || btn.hasAttribute('data-os-back')) return dialog.close()
    if (btn.id === 'os-suggest' && review?.suggested) {
      priorEdit ??= {goal:get('#os-goal').value, limit:get('#os-limit').value}
      get('#os-goal').value = review.suggested.goal
      get('#os-limit').value = review.suggested.limit
      get('#os-goal').focus()
    }
    if (btn.id === 'os-use') {
      if (readStandard(id).raw !== record.raw) return changed()
      const {goal,limit} = record.pair
      dialog.close()
      applyStandard(id,{goal,limit,choice:'saved'})
    }
    if (btn.id === 'os-delete' && confirm(t('刪除這項標準？目前試算會保留。','Delete this saved check? The current estimate stays in place.'))) commit(null)
  }
  dialog.addEventListener('close', () => {
    dialog.replaceChildren()
    estimate = chosen = rows = base = record = review = priorEdit = null
    refreshCount()
  })

  function refreshCount() {
    const count = Object.keys(rules).filter(key => readStandard(key).pair).length
    const label = document.querySelector('[data-show-standards] span')
    if (label) label.textContent = count ? t(`已存 ${count} →`, `${count} saved →`) : '→'
  }
  window.addEventListener('storage',refreshCount)
  return {open,refreshCount}
}
