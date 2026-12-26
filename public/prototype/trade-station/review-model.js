import { approved, money, setApproval } from './case.js?v=auto'

const facts = ['buyer', 'category', 'imports', 'asia', 'source']
export const buyerIndex = c => c.companies.findIndex(item => item.name === c.choices.company)

// Rebuild against the original localized sample, never against imported HTML or names.
export function snapshot(c, orderId) {
  const edits = Object.fromEntries(Object.entries(c.inputs)
    .filter(([, input]) => input.basis === 'yours')
    .map(([key, input]) => [key, input.v]))
  const { contact, sample, closed } = c.choices
  return { edits, orderId, buyer: buyerIndex(c), contact, sample, closed, approved: approved(c),
    answers: c.companies.map(item => facts.map(key => item[key])) }
}

export function restore(sampleCase, record) {
  const c = structuredClone(sampleCase)
  const { lot, state } = record
  if (!validId(state?.orderId) || !Number.isInteger(state.buyer) || state.buyer < -1 ||
      state.buyer >= c.companies.length || !Array.isArray(state.answers) ||
      state.answers.length !== c.companies.length || !Array.isArray(state.closed)) return null
  for (const [key, v] of Object.entries(state.edits || {})) {
    if (!Object.hasOwn(c.inputs, key) || !Number.isFinite(v) || v < 0 ||
        (key === 'qty' && (!Number.isInteger(v) || v < 1 || v > 1e6))) return null
    c.inputs[key] = { v, basis: 'yours', note: '' }
  }
  for (const key of ['contact', 'sample']) {
    if (state[key] != null && !c[key].ways.some(w => w.id === state[key])) return null
    c.choices[key] = state[key]
  }
  c.choices.route = lot.route
  c.choices.company = c.companies[state.buyer]?.name ?? null
  c.choices.closed = c.open.filter(o => state.closed.includes(o.id)).map(o => o.id)
  c.companies.forEach((item, i) => facts.forEach((key, j) => {
    const answer = state.answers[i]?.[j]
    if (['YES','NO','UNKNOWN','STRONG','WEAK'].includes(answer)) item[key] = answer
  }))
  if (!c.routes.some(r => r.id === lot.route)) return null
  const m = money(c)
  if (JSON.stringify(m.lines) !== JSON.stringify(lot.lines) || m.qty !== lot.qty || c.inputs.price.v !== lot.price || m.cost !== lot.cost || m.sales !== lot.sales) return null
  setApproval(c, state.approved === true)
  return c
}

export const outcomes = ['paid', 'repeat', 'lost', 'declined']
export const reasons = ['unclear', 'price', 'timing', 'terms', 'authority']
export const sold = status => status === 'paid' || status === 'repeat'
export const cents = value => Math.round(value * 100) / 100
const amount = v => Number.isFinite(v) && v >= 0 && v <= 1e9 && cents(v) === v
export const validId = id => typeof id === 'string' && /^[a-f0-9-]{36}$/.test(id)
export function validRecord(r) {
  return !!r && validId(r.id) && outcomes.includes(r.status) &&
    Number.isSafeInteger(r.time) && r.time > 0 && r.time <= 8640000000000000 && Number.isInteger(r.qty) && r.qty > 0 && r.qty <= 1e6 &&
    amount(r.sales) && amount(r.cost) && r.cost > 0 && (sold(r.status)
      ? amount(r.received) && amount(r.spent) && r.reason === null
      : reasons.includes(r.reason) && r.received === null && r.spent === null)
}

export function variance(r) {
  if (!validRecord(r) || !sold(r.status)) return null
  const plan = cents(r.sales - r.cost)
  const actual = cents(r.received - r.spent)
  return { plan, actual, gap: cents(actual - plan), salesChange: cents(r.received - r.sales),
    costChange: cents(r.spent - r.cost) }
}

// Pool comparable settled orders in USD. Do not let a saving erase an overrun.
export function proposal(records) {
  const settled = records.filter(r => sold(r.status))
  const planned = settled.reduce((sum, r) => sum + r.cost, 0)
  const excess = settled.reduce((sum, r) => sum + Math.max(0, cents(r.spent - r.cost)), 0)
  const last = records.at(-1)
  return { rate: planned ? excess / planned : 0, count: settled.length,
    shortReceipts: settled.filter(r => r.received < r.sales).length,
    reason: last && !sold(last.status) ? last.reason : null }
}

export function stress(plan, rule) {
  const reserve = cents(cents(plan.cost) * rule.rate)
  return { reserve, left: cents(cents(plan.sales) - cents(plan.cost) - reserve) }
}

export function validBook(book) {
  if (!book || book.v !== 1 || !Array.isArray(book.rows) || !Array.isArray(book.versions) ||
      !book.rows.every(validRecord) || new Set(book.rows.map(r => r.id)).size !== book.rows.length) return false
  return book.versions.every((v,i) => v && Number.isInteger(v.end) && v.end > 0 &&
    v.end <= book.rows.length && Number.isInteger(v.source) && v.source >= 0 && v.source <= i + 1 && (v.source === 0 || book.versions[v.source - 1]?.end === v.end))
}

export function ruleAt(book, index = book.versions.length - 1) {
  const v = book.versions[index]
  if (!v || !v.source) return null
  return proposal(book.rows.slice(0, book.versions[v.source - 1].end))
}
