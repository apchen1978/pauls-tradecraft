import { rules, validPair } from './own-checks.js?v=auto'

// Only explicit, rule-specific limits and the last variance belong in this browser.
// Quote inputs, review amounts, sign-off and exception notes stay on the page.
export const standardKey = id => 'trade-station.own-limits.v1.' + id

export function readStandard(id) {
  if (!Object.hasOwn(rules,id)) return {error:'invalid'}
  let raw
  try {
    raw = localStorage.getItem(standardKey(id))
  } catch {
    return {error:'unavailable'}
  }
  if (raw === null) return {raw, pair:null}
  try {
    const {goal,limit,variance} = JSON.parse(raw)
    if (validPair(id,goal,limit)) {
      const gap = Number.isFinite(variance) && Math.abs(variance) <= 1e9 ? variance : null
      return {raw, pair:{goal,limit}, variance:gap}
    }
  } catch {
    // Retain unreadable records until the user explicitly removes them.
  }
  return {raw,error:'invalid'}
}

export function writeStandard(id, previous, pair, variance = null) {
  if (!Object.hasOwn(rules,id) || previous.raw === undefined) return 'unavailable'
  if (pair && (previous.error || !validPair(id,pair.goal,pair.limit))) return 'invalid'
  try {
    const key = standardKey(id)
    if (localStorage.getItem(key) !== previous.raw) return 'stale'
    if (pair) localStorage.setItem(key,JSON.stringify({goal:pair.goal,limit:pair.limit,variance}))
    else localStorage.removeItem(key)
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
