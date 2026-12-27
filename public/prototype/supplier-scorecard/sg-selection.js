import { decide, gateStatus } from './model.js?v=auto'
import { profiles, suppliers } from './content.js?v=auto'
import { applyHistory, reviewFlags } from './performance.js?v=auto'

export const scenarios = profiles
export const performanceKey = 'supplier-scorecard.performance.v1'

export function selection(profileId, records) {
  const profile = profiles.find(p=>p.id===profileId)
  if (!profile) return null
  const decision = applyHistory(decide(profile,suppliers), records)
  const options = decision.ranking.map(row=>{
    const supplier = suppliers.find(s=>s.id===row.id)
    const flags = reviewFlags(records,row.id)
    const held = flags?.length || records.pendingClosure?.[row.id] === true
    const status = gateStatus(supplier).eligibility !== 'eligible' ? 'gate'
      : held ? 'hold' : decision.primary?.id === row.id ? 'lead' : 'other'
    return {id:row.id, name:supplier.type, status, low:Math.round(row.low), high:Math.round(row.high)}
  })
  return { options, lead:options.find(o=>o.status==='lead')?.id }
}

export function currentSelection(profile) {
  try {
    return selection(profile, JSON.parse(localStorage.getItem(performanceKey) || '{}'))
  } catch { return null }
}

export function validOffer(offer) {
  return !!offer && ['A','B'].includes(offer.id) && profiles.some(p=>p.id===offer.profile) &&
    Number.isFinite(offer.unit) && offer.unit>0 && offer.unit<=1e6 &&
    Math.abs(offer.unit*100-Math.round(offer.unit*100))<1e-6 &&
    Number.isInteger(offer.days) && offer.days>=1 && offer.days<=365
}
