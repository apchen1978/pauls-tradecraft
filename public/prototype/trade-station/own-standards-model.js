import { rules, validPair } from './own-checks.js?v=auto'

// Keep the unscoped key for pre-existing company limits. Never store product or
// market text, order amounts, raw measurements, or exception notes.
export const standardKey = (id,scope='company') =>
  'trade-station.own-limits.v1.' + id + (scope === 'company' ? '' : '.' + scope)

const normalize = text => (text || '').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase()
async function token(parts) {
  const bytes = new TextEncoder().encode(JSON.stringify(parts))
  const digest = await crypto.subtle.digest('SHA-256',bytes)
  return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')
}

export async function scopesFor({product,market,family}) {
  const name = normalize(product)
  const destination = normalize(market)
  const group = normalize(family)
  const scopes = []
  if (name && destination) scopes.push('exact.' + await token([name,destination]))
  if (group || name) scopes.push('family.' + await token(group ? ['group',group] : ['product',name]))
  scopes.push('company')
  return scopes
}

function validRevision(id,entry,index) {
  return entry && validPair(id,entry.goal,entry.limit)
    && (entry.variance === null || Number.isFinite(entry.variance) && Math.abs(entry.variance) <= 2e9)
    && (entry.order === null || Number.isInteger(entry.order) && entry.order > 0 && entry.order <= index+1)
    && (!entry.order || entry.variance !== null)
    && (entry.restore === null || Number.isInteger(entry.restore) && entry.restore > 0 && entry.restore <= index)
    && Number.isSafeInteger(entry.time) && entry.time >= 0 && entry.time <= 8640000000000000
    && (!entry.base || validPair(id,entry.base.goal,entry.base.limit))
}

export function readStandard(id,scope='company') {
  const key = standardKey(id,scope)
  const blank = {key,scope,raw:null,versions:[],pair:null,variance:null}
  if (!Object.hasOwn(rules,id)) return {...blank,error:'invalid'}
  try {
    blank.raw = localStorage.getItem(key)
  } catch {
    return {...blank,error:'unavailable'}
  }
  if (blank.raw === null) return blank
  try {
    const {goal,limit,variance,versions} = JSON.parse(blank.raw)
    const history = versions ?? [{goal,limit,variance:variance ?? null,order:variance == null ? null : 1,restore:null,time:0}]
    if (Array.isArray(history) && history.length && history.every((entry,i)=>validRevision(id,entry,i))) {
      const last = history.at(-1)
      return {...blank, versions:history, pair:{goal:last.goal,limit:last.limit}, variance:last.variance}
    }
  } catch {
    // Preserve unreadable data until explicit deletion.
  }
  return {...blank,error:'invalid'}
}

export function matchingStandard(id,scopes) {
  for (const scope of scopes) {
    const record = readStandard(id,scope)
    if (record.pair || record.error) return record
  }
  return null
}

// A correction supersedes the earlier measurement, keeping the original basis.
// A rollback creates a new revision without creating another closed order.
export function ordersOf(record) {
  const orders = new Map()
  for (const version of record.versions) {
    if (version.order) orders.set(version.order,version)
  }
  return orders
}

export function duplicateOrder(record,variance) {
  return record.versions.findLast(entry => entry.order && entry.variance === variance)
}

export function writeStandard(id, previous, pair, variance = null, options = {}) {
  const {key, raw, scope, versions} = previous
  if (!Object.hasOwn(rules,id) || key !== standardKey(id,scope) || previous.error==='unavailable') return 'unavailable'
  if (pair && (previous.error || !validPair(id,pair.goal,pair.limit))) return 'invalid'
  try {
    if (localStorage.getItem(key) !== raw) return 'stale'
    if (!pair) {
      localStorage.removeItem(key)
      return null
    }
    const prior = options.restore && versions[options.restore-1]
    if (options.restore && (!prior || prior.goal!==pair.goal || prior.limit!==pair.limit)) return 'invalid'
    const correction = options.order && ordersOf(previous).get(options.order)
    if (options.order && (!correction || variance === null)) return 'invalid'
    const review = variance !== null && !prior
    if (review && !correction && !options.distinct && duplicateOrder(previous,variance)) return 'duplicate'
    const entry = {
      goal:pair.goal,limit:pair.limit,
      variance:prior ? prior.variance : variance ?? previous.variance,
      order:review ? options.order || versions.length+1 : null,
      restore:options.restore || null, time:Date.now()
    }
    const base = correction?.base || options.base
    if (review && base) entry.base = {goal:base.goal,limit:base.limit}
    if (!validRevision(id,entry,versions.length)) return 'invalid'
    localStorage.setItem(key,JSON.stringify({versions:[...versions,entry]}))
    return null
  } catch {
    return 'unavailable'
  }
}

// Use the shortfall as a proposed buffer, in the same units as the check.
// A good outcome never relaxes a limit. Keep a valid interval at the lower bound.
export function reviewLimits(id, pair, planned, actual) {
  const rule = rules[id]
  if (!Object.hasOwn(rules,id) || !pair || !validPair(id,pair.goal,pair.limit)) return null
  const scale = rule.days ? 1 : 100
  const min = ['margin','fx','event'].includes(id) ? -1e9 : 0
  const max = ['margin','fx'].includes(id) ? 100 : 1e9
  const valid = n => Number.isFinite(n) && n >= min && n <= max && Math.round(n*scale)/scale === n
  if (!valid(planned) || !valid(actual)) return null
  const difference = Math.round(actual*scale) - Math.round(planned*scale)
  const variance = (rule.higher ? -difference : difference) / scale
  if (variance <= 0) return {variance, suggested:null}
  const shift = rule.higher ? variance : -variance
  const adjust = n => Math.max(0,Math.round((n+shift)*scale)/scale)
  const goal = adjust(pair.goal)
  const limit = adjust(pair.limit)
  return {variance, suggested:validPair(id,goal,limit) ? {goal,limit} : null}
}
