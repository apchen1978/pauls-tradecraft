import { rules, recommend, thresholdLabel, validPair } from './own-checks.js?v=auto'
import { readStandard, writeStandard, reviewLimits, scopesFor, matchingStandard, duplicateOrder, ordersOf } from './own-standards-model.js?v=auto'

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

  let context, scope, scopes, generation = 0
  let matches = []

  function scopeName(key) {
    if (key.startsWith('exact.')) return t('相同產品與市場','Same product and market')
    if (key.startsWith('family.')) return context.family
      ? t('同類產品','Same category') : t('同類產品（依品名）','Same category (by name)')
    return t('公司通用','Company-wide')
  }

  function previewMatches() {
    const {result, settings, host} = context
    const current = recommend(result,settings)
    matches = []
    for (const row of current) {
      const entry = matchingStandard(row.id,scopes)
      if (!entry?.pair || (row.goal === entry.pair.goal && row.limit === entry.pair.limit)) continue
      const proposed = recommend(result,{...settings,[row.id]:entry.pair}).find(r=>r.id===row.id)
      matches.push({id:row.id, entry, proposed})
    }
    matches.sort((a,b)=>b.proposed.severity-a.proposed.severity)
    host.replaceChildren()
    const match = matches.find(item=>!context.ignored.has(item.id))
    host.hidden = !match
    if (!match) return
    const {entry,proposed} = match
    const rule = rules[match.id]
    const status = [t('達標','On target'),t('再核對','Review'),t('待補資料','Check inputs'),t('暫緩','Hold')]
    host.dataset.level = proposed.severity
    host.innerHTML = `<b>${scopeName(entry.scope)} · ${t(...rule.title)}</b>
      <p>${thresholdLabel(rule,entry.pair,t)} · ${t('套用後','If applied')} → ${status[proposed.severity]}</p>
      <button type="button" data-apply-match>${t('套用我的標準','Apply my limits')}</button>
      <button type="button" data-skip-match>${t('本次先略過','Skip for now')}</button>`
    host.querySelector('[data-apply-match]').onclick = () => {
      const latest = matchingStandard(match.id,scopes)
      if (latest?.raw !== entry.raw || latest.scope !== entry.scope) {
        refreshCount()
        return
      }
      applyStandard(match.id,{...entry.pair,choice:'saved'})
    }
    host.querySelector('[data-skip-match]').onclick = () => {
      context.ignored.add(match.id)
      previewMatches()
      const target = host.querySelector('button') || document.querySelector('[data-show-standards]')
      target.focus({preventScroll:true})
    }
  }

  async function sync(values, result, host) {
    const revision = ++generation
    host.hidden = true
    host.replaceChildren()
    const identity = {product:values.product,market:values.market,family:values.family?.trim()}
    const ready = scopesFor(identity).catch(()=>['company'])
    context = {result,settings:values.standards ?? {},host,ready,family:identity.family,ignored:new Set()}
    scopes = null
    const resolved = await ready
    if (revision !== generation) return
    scopes = resolved
    refreshCount()
  }

  async function open(requested) {
    const previous = context
    await previous.ready
    if (context !== previous || dialog.open) return
    const {result,settings} = context
    estimate = result
    chosen = settings
    rows = recommend(result,settings)
    const active = rows.map(row => row.id)
    const all = Object.keys(rules)
    const saved = all.filter(key => matchingStandard(key,scopes)?.pair)
    id = requested || matches[0]?.id || active.find(key => saved.includes(key)) || saved[0] || active[0] || 'margin'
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
      <label class="os-scope">${t('適用範圍','Applies to')}
        <select id="os-scope">${scopes.map(key=>`<option value="${key}">${scopeName(key)}</option>`).join('')}</select>
      </label>
      <div id="os-editor"></div>
      <p class="os-note">${t('這個瀏覽器保留範圍識別碼、門檻版本和結案落差。例外須逐單核准。','This browser keeps scope identifiers, limit versions and review gaps. Exceptions need fresh approval.')}</p>
      <div class="os-bottom">
        <button type="button" data-os-back>${t('返回試算','Back to estimate')}</button>
      </div>
    </div>`
    get('#os-rule').value = id
    selectScope()
    render(requested)
    dialog.showModal()
    dialog.scrollTop = 0
  }

  function selectScope() {
    scope = matchingStandard(id,scopes)?.scope || scopes.find(key=>key.startsWith('family.')) || 'company'
    get('#os-scope').value = scope
  }

  function historyHtml(pair) {
    if (!record.versions.length) return ''
    const history = record.versions.map((entry,index) => {
      const current = index === record.versions.length - 1
      const date = entry.time ? new Date(entry.time).toLocaleDateString(t('zh-TW','en-GB')) : t('舊版','Legacy')
      let source = t('手動設定','Manual')
      if (entry.order) source = t(`結案 #${entry.order}`,`Review #${entry.order}`)
      if (entry.restore) source = t(`還原第 ${entry.restore} 版`,`Restored v${entry.restore}`)
      return `<li><div><small>v${index+1} · ${date} · ${source}</small><b>${pair(entry)}</b>${entry.order ? `<small>${feedback(rules[id],entry.variance,t)}</small>` : ''}</div>
        ${current ? t('目前','Current') : `<button type="button" data-restore="${index+1}">${t('還原','Restore')}</button>`}</li>`
    })
    return `<details id="os-history"><summary>${t('版本紀錄','Version history')} · ${history.length}</summary>
      <ol>${history.reverse().join('')}</ol></details>`
  }

  function render(fromQuote = false, notice = '') {
    record = readStandard(id,scope)
    review = null
    priorEdit = null
    const rule = rules[id]
    const current = rows.find(row => row.id === id)
    base = (fromQuote && current) || record.pair || current || rule
    const unit = unitOf(rule,t)
    const pair = values => thresholdLabel(rule,values,t)
    for (const option of get('#os-rule').options) {
      const key = option.value
      option.textContent = t(...rules[key].title) + (matchingStandard(key,scopes)?.pair ? t(' · 已存',' · Saved') : '')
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
    const orders = [...ordersOf(record).values()].reverse()
    const labels = [t('達標','On target'), t('再核對','Review'), t('待補資料','Check inputs'), t('暫緩','Hold')]
    const preview = saved && current ? recommend(estimate,{...chosen,[id]:saved}).find(row => row.id===id) : null
    let activeText = t('可直接儲存，或用結案數字調整。','Save these limits or adjust them after a review.')
    if (!current) activeText = t('本單尚未算出這一項。先填妥訂單並選取相關特性。','Complete the quote and select the relevant product terms to use this check.')
    else if (saved) activeText = t(`本單 · ${pair(current)}`, `This order · ${pair(current)}`)
    const impact = preview && preview.severity !== current.severity
      ? `${labels[current.severity]} → ${labels[preview.severity]}`
      : preview && t(`仍為「${labels[preview.severity]}」`, `Still: ${labels[preview.severity]}`)
    for (const option of get('#os-scope').options) {
      option.textContent = scopeName(option.value) + (readStandard(id,option.value).pair ? t(' · 已存',' · Saved') : '')
    }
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
        ${id==='margin'?`<a class="mg-case" href="../five-points/?lang=${t('zh','en')}" target="_blank" rel="noopener noreferrer">${t('先查原因 · 少賺的五個百分點','Trace the shortfall · Five percentage points')} ↗</a>`:''}
        <p>${t('填同一筆已結案訂單的兩個數字。預填值取自本單試算，可改。','Compare the estimate and outcome of one closed order. Edit the estimate if needed.')}</p>
        ${id === 'event' ? `<p>${t('提早 3 天填 3，晚 2 天填 -2。','Enter 3 for three days early, −2 for two days late.')}</p>` : ''}
        ${orders.length ? `<label>${t('新增或更正','Review type')}
          <select id="os-order"><option value="">${t('新增結案','New closeout')}</option>
          ${orders.map(o=>`<option value="${o.order}">${t('更正結案','Correct review')} #${o.order} · ${feedback(rule,o.variance,t)}</option>`).join('')}</select>
        </label>` : ''}
        <div class="os-pair">${field('plan',t('原先預估','Estimate'),planned)}${field('actual',t('結案實際','Actual'),'')}</div>
        <div id="os-duplicate" hidden>
          <p role="alert"></p>
          <button type="button" id="os-correct"></button>
          <button type="button" id="os-distinct">${t('確認是另一單','Separate order')}</button>
        </div>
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
      ${historyHtml(pair)}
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

  function reviewOrder() {
    return Number(get('#os-order')?.value) || null
  }

  function reviewBase() {
    const correction = ordersOf(record).get(reviewOrder())
    return correction?.base || base
  }

  function resetProposal() {
    if (!priorEdit) return
    get('#os-goal').value = priorEdit.goal
    get('#os-limit').value = priorEdit.limit
    priorEdit = null
  }

  function updateReview(distinct = false) {
    const rule = rules[id]
    const plan = get('#os-plan')
    const actual = get('#os-actual')
    review = reviewLimits(id,reviewBase(),plan.valueAsNumber,actual.valueAsNumber)
    const duplicate = review && !reviewOrder() && !distinct && duplicateOrder(record,review.variance)
    const alert = get('#os-duplicate')
    alert.hidden = !duplicate
    get('#os-save').disabled = !!duplicate || !!record.error
    get('#os-suggest').hidden = !!duplicate || !review?.suggested
    if (duplicate) {
      alert.querySelector('p').textContent = t(
        `結案 #${duplicate.order} 有相同落差。是同一筆嗎？`,
        `Review #${duplicate.order} has the same gap. Is this the same order?`)
      get('#os-correct').textContent = t(`更正結案 #${duplicate.order}`,`Correct review #${duplicate.order}`)
      get('#os-correct').dataset.order = duplicate.order
      get('#os-gap').textContent = ''
      if (dialog.open) alert.scrollIntoView({block:'nearest',behavior:'instant'})
      return
    }
    if (review) review.distinct = distinct
    if (!review) {
      get('#os-gap').textContent = t('請核對預估與實際值。','Check both values.')
      return
    }
    const {variance,suggested} = review
    const correction = ordersOf(record).get(reviewOrder())
    let note = t('建議維持原門檻。','Keep the existing limits.')
    if (correction && !correction.base) {
      review.suggested = null
      get('#os-suggest').hidden = true
      note = t('舊紀錄缺少原始門檻，請手動核對。','The original baseline is unavailable. Review the limits manually.')
    }
    else if (suggested) {
      const label = thresholdLabel(rule,suggested,t)
      note = rule.higher
        ? t(`按差距多留緩衝，建議 ${label}。`,`Add the gap as a buffer. Suggested: ${label}.`)
        : t(`依差距收緊門檻，建議 ${label}。`,`Tighten the limits by the gap. Suggested: ${label}.`)
    } else if (variance > 0) {
      note = t('差距較大，請自行訂定門檻。','Review the large gap and set the limits yourself.')
    }
    const basis = correction?.base ? t('依原結案前的門檻重算。','Recalculated from the original baseline. ') : ''
    get('#os-gap').textContent = basis + feedback(rule,variance,t) + ' ' + note
  }

  function commit(pair, restore = null) {
    const options = {order:reviewOrder(), base:reviewBase(), distinct:review?.distinct}
    const error = writeStandard(id,record,pair,restore ? null : review?.variance,restore ? {restore} : options)
    if (error === 'duplicate') return updateReview()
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
    if (e.target.id === 'os-order') {
      resetProposal()
      updateReview()
    } else if (e.target.id === 'os-rule') {
      id = e.target.value
      selectScope()
      render()
    } else if (e.target.id === 'os-scope') {
      scope = e.target.value
      render()
    }
  }
  dialog.oninput = e => {
    get('#os-form [role=alert]').hidden = !record.error
    if (e.target.matches('input')) get('.os-status').textContent = ''
    if (e.target.matches('#os-plan,#os-actual')) {
      resetProposal()
      updateReview()
    } else if (e.target.matches('#os-goal,#os-limit')) priorEdit = null
  }
  dialog.onsubmit = e => {
    e.preventDefault()
    if (get('#os-actual').validity.badInput || (get('#os-actual').value && !review)) return warn(t('請先核對結案數字。','Check the review figures first.'))
    if (reviewOrder() && !review) return warn(t('請填更正後的結案數字。','Enter the corrected outcome.'))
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
    if (!review && record.pair?.goal === goal && record.pair.limit === limit) {
      return warn(t('這組門檻已儲存。','These limits are already saved.'))
    }
    const original = ordersOf(record).get(reviewOrder())
    if (original && original.variance === review.variance && record.pair.goal === goal && record.pair.limit === limit) {
      return warn(t('這筆結案已記錄，門檻維持原值。','Already recorded. The limits are unchanged.'))
    }
    commit({goal,limit})
  }
  dialog.onclick = e => {
    const btn = e.target.closest('button')
    if (!btn) return
    if (btn.id === 'os-close' || btn.hasAttribute('data-os-back')) return dialog.close()
    if (btn.id === 'os-correct') {
      get('#os-order').value = btn.dataset.order
      resetProposal()
      updateReview()
      get('#os-actual').focus()
      return
    }
    if (btn.id === 'os-distinct') {
      updateReview(true)
      get('#os-actual').focus()
      return
    }
    if (btn.dataset.restore) {
      const version = Number(btn.dataset.restore)
      const entry = record.versions[version-1]
      if (entry && confirm(t(`還原第 ${version} 版？會保留所有版本，本單維持原判斷。`,`Restore version ${version}? History and the current quote are kept.`))) {
        commit({goal:entry.goal,limit:entry.limit},version)
      }
      return
    }
    if (btn.id === 'os-suggest' && review?.suggested) {
      priorEdit ??= {goal:get('#os-goal').value, limit:get('#os-limit').value}
      get('#os-goal').value = review.suggested.goal
      get('#os-limit').value = review.suggested.limit
      get('#os-goal').focus()
    }
    if (btn.id === 'os-use') {
      if (readStandard(id,scope).raw !== record.raw) return changed()
      const {goal,limit} = record.pair
      dialog.close()
      applyStandard(id,{goal,limit,choice:'saved'})
    }
    if (btn.id === 'os-delete' && confirm(t('刪除此範圍的這項標準和所有版本？目前試算會保留。','Delete all versions for this check and scope? The current estimate stays in place.'))) commit(null)
  }
  dialog.addEventListener('close', () => {
    dialog.replaceChildren()
    estimate = chosen = rows = base = record = review = priorEdit = null
    refreshCount()
  })

  function refreshCount() {
    if (!scopes) return
    previewMatches()
    const count = Object.keys(rules).filter(key => matchingStandard(key,scopes)?.pair).length
    const label = document.querySelector('[data-show-standards] span')
    if (label) label.textContent = count ? t(`已存 ${count} →`, `${count} saved →`) : '→'
  }
  window.addEventListener('storage',refreshCount)
  return {open,sync}
}
