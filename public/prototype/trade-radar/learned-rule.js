// What the last round taught, in the visitor's own words, one rule per sample
// product. It stands beside the first question and never touches the ranking:
// a rule reminds a person, the desk keeps its sums.
export const ruleKey = 'trade-radar.learned-rule.v1'
export const limit = 160
const fields = ['when','check','hold']

export function validRule(rule) {
  return !!rule && typeof rule === 'object' && fields.every(k => typeof rule[k] === 'string' && rule[k].length <= limit) &&
    !!rule.check.trim()
}

export function readRules() {
  try {
    const raw = localStorage.getItem(ruleKey)
    const book = JSON.parse(raw ?? '{}')
    return book && typeof book === 'object' && !Array.isArray(book) ? { raw, book } : null
  } catch { return null }
}

// Another tab may have saved since this one read. Never overwrite it unseen.
export function writeRule(store, market, rule) {
  try {
    if (!store || localStorage.getItem(ruleKey) !== store.raw) return null
    const book = { ...store.book }
    if (rule) book[market] = rule
    else delete book[market]
    const raw = JSON.stringify(book)
    localStorage.setItem(ruleKey, raw)
    return { raw, book }
  } catch { return null }
}

// The line on the answer card, right under the first question.
export function showRule(steps, { market, t, edit }) {
  steps.querySelector('.ans-rule')?.remove()
  const rule = market && readRules()?.book[market]
  const ask = steps.querySelector('.ans-ask')
  if (!ask || !validRule(rule)) return
  const box = document.createElement('div')
  box.className = 'ans-rule'
  box.innerHTML = `<dt>${t('Your rule from last round','你上一輪學到的規則')}<button type="button">${t('Edit','修改')}</button></dt><dd></dd>`
  const line = (label, text) => {
    if (!text.trim()) return
    const p = document.createElement('p'), b = document.createElement('b')
    b.textContent = label
    p.append(b, ' ' + text.trim())
    box.querySelector('dd').append(p)
  }
  line(t('When','遇到'), rule.when)
  line(t('Check first','先查'), rule.check)
  line(t('Stop if','停下來'), rule.hold)
  box.querySelector('button').onclick = edit
  ask.after(box)
}

export function ruleForm(t) {
  const field = (name, label, hint) => `<label>${label}<textarea name="${name}" rows="2" maxlength="${limit}" placeholder="${hint}"></textarea></label>`
  return `<form class="fu-rule" novalidate><h3>${t('Turn this round into one rule','把這一輪寫成一條規則')}</h3>
    <p>${t('It goes back to step one and appears beside your first question. The ranking stays the same.','它會回到第一步，出現在第一句問話旁邊。名單排序不變。')}</p>
    <div>${field('when',t('When does it apply?','遇到什麼情況？'),t('Example: rolls meet on one wall','例：同一面牆要用很多卷'))}
    ${field('check',t('What to check first?','先查什麼？'),t('Example: ask about dye lots and the accepted shade','例：問批號和可接受的色差'))}
    ${field('hold',t('When to stop, and who decides?','出現什麼就停，由誰決定？'),t('Example: the mill changes lot, ask the manager','例：工廠要換缸，請主管決定'))}</div>
    <div class="fu-footer"><p>${t('Saved in this browser only. Leave out customer names and price limits.','只存在這個瀏覽器。請勿填客戶名稱或底價。')}</p>
      <button type="button" data-rule-clear>${t('Remove rule','移除規則')}</button>
      <button type="submit">${t('Take it back to step one','帶回第一步')}</button></div>
    <p data-rule-notice role="status"></p></form>`
}

// The panel is rebuilt whenever a term changes. Words not saved yet survive it.
const drafts = new Map()

export function bindRule(form, { market, t, steps }) {
  let store = readRules()
  const notice = form.querySelector('[data-rule-notice]'), clear = form.querySelector('[data-rule-clear]')
  const fill = () => {
    const rule = store?.book[market], ok = validRule(rule)
    for (const k of fields) form.elements[k].value = drafts.get(market)?.[k] ?? (ok ? rule[k] : '')
    clear.hidden = !ok
  }
  const edit = () => {
    form.closest('details').open = true
    form.scrollIntoView({ block:'center' })
    form.elements.check.focus({ preventScroll:true })
  }
  const show = () => showRule(steps, { market, t, edit })
  function save(rule, done) {
    const next = writeRule(store, market, rule)
    if (!next) {
      notice.textContent = t('Not saved. Another tab changed it, or storage is blocked. Reload to check.','沒有存到。可能是其他分頁改過，或瀏覽器不允許儲存，請重新載入核對。')
      return false
    }
    store = next
    drafts.delete(market)
    fill(); show()
    notice.textContent = done
    return true
  }
  const values = () => Object.fromEntries(fields.map(k => [k, form.elements[k].value]))
  form.oninput = () => { drafts.set(market, values()); notice.textContent = '' }
  form.onsubmit = event => {
    event.preventDefault()
    const rule = Object.fromEntries(Object.entries(values()).map(([k, v]) => [k, v.trim()]))
    if (!rule.check) {
      notice.textContent = t('Write at least what to check first.','至少寫下「先查什麼」。')
      form.elements.check.focus()
      return
    }
    if (!save(rule, t('Saved beside the first question.','已放到第一句問話旁邊。'))) return
    const box = steps.querySelector('.ans-rule')
    box?.scrollIntoView({ block:'center' })
    box?.querySelector('button').focus({ preventScroll:true })
  }
  clear.onclick = () => save(null, t('Rule removed.','規則已移除。'))
  fill(); show()
}
