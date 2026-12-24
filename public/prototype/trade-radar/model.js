import { mock, norm, productMatch, scenarioBuyers } from './providers.js?v=10'
import { deriveAnatomy, anatomyQuestions } from './anatomy.js?v=2'
import { tier } from './guide-copy.js?v=9'

export const weights = Object.freeze({product:30,type:25,market:15,channel:15,contact:10,evidence:5})

export function assess(row,q,config=weights) {
  const match = productMatch(row,q.product)
  const factors = {
    product:match==='direct' ? 1 : match==='related' ? 0.4 : null,
    type:!row.type ? null : !q.type ? undefined : Number(row.type===q.type),
    market:!norm(q.country) ? undefined : Number([...row.country,...row.aliases].some(c=>norm(c)===norm(q.country))),
    channel:row.signal, contact:row.contact ? 1 : null, evidence:Math.min(row.evidence.length/2,1),
  }
  const parts = Object.keys(weights).map(key=>{
    const weight = config[key]
    if (!Number.isFinite(weight) || weight<0) throw new RangeError(key)
    return {key,weight,factor:factors[key],points:weight*(factors[key] ?? 0)}
  }).filter(p=>p.factor!==undefined)
  const total = parts.reduce((a,b)=>a+b.weight,0)
  if (!total) throw new RangeError('No active weights')
  const score = factors.product===null || !row.type ? null :
    Math.round(100*parts.reduce((a,b)=>a+b.points,0)/total)
  const confidence = row.evidence.length>=2 ? 'paired' : row.evidence.length ? 'single' : 'unknown'
  const next = score===null ? 'identify' : match==='related' ? 'checkRange' :
    factors.type===0 ? 'checkRole' : confidence!=='paired' ? 'checkSource' : 'checkBuyer'
  return {...row,parts,total,score,confidence,next,match,query:q,verification:'pending'}
}

export async function resolveLead(id,q,ports=mock,config=weights) {
  const [row,contact,evidence] = await Promise.all([
    ports.enrichment.company(id),ports.contacts.business(id),ports.evidence.sources(id),
  ])
  return assess({...row,contact,evidence},q,config)
}

// Inside one grade, a company whose route passed the supply terms comes before one the terms never tested
// or found a conflict in. Without a trial nothing is marked, so the search order stays as it was.
const grade = r => 'ABC?'.indexOf(tier(r.score))
const untested = r => Number(!!(r.supplyUnmodeled || r.supplyGaps?.length))
export const byFit = (a,b)=>Number(!!b.scenarioPreferred)-Number(!!a.scenarioPreferred) ||
  grade(a)-grade(b) || untested(a)-untested(b) ||
  (b.score ?? -1)-(a.score ?? -1)

// Both screens read the simulator's route result. These are route assumptions,
// not evidence that a company accepts a particular order.
function applySupply(row, scenarios, best) {
  const local = row.id.startsWith('sg')
  // Only the two walkthrough leads belong to the assumed Singapore gift route.
  // Other search results don't inherit that route's lot, price or deadline.
  if(local && row.id!==scenarioBuyers.sg && row.id!=='sg1') {
    return {...row,supplyUnmodeled:best?.id!=='sg'}
  }
  const route = local ? scenarios.find(r=>r.id==='sg') :
    (best?.id==='audit' ? best : scenarios.find(r=>r.id==='ae'))
  const parts = row.parts.map(p=>p.key==='channel' && route.gaps.length ?
    {...p,factor:0,points:0} : p)
  const channelName = !local && best?.id==='audit' ? [route.name[1],route.name[0]] : row.channel
  const score = row.score===null || !route.gaps.length ? row.score :
    Math.min(49,Math.round(100*parts.reduce((sum,p)=>sum+p.points,0)/row.total))
  return {...row,parts,score,channel:channelName,supplyGaps:route.gaps,
    scenarioPreferred:row.id===scenarioBuyers[best?.id]}
}
export async function discover(q,excluded=[],ports=mock,scenarios=null,config=weights) {
  const ids = await ports.search.find(q)
  const rows = await Promise.all(ids.map(id=>resolveLead(id,q,ports,config)))
  const unique = new Map()
  for (const row of rows) {
    const key = norm(row.domain).replace(/^www\./,'') || row.id
    if (!unique.has(key)) unique.set(key,row)
  }
  let candidates = [...unique.values()]
  if(scenarios){
    const best=scenarios.find(r=>!r.gaps.length)
    if(scenarios.every(r=>r.buyer)){
      const hasConflict=scenarios.some(r=>r.gaps.length)
      candidates=candidates.map(row=>{
        const route=scenarios.find(r=>r.buyer===row.id)
        if(!route) return hasConflict?{...row,supplyUnmodeled:true}:row
        const parts=row.parts.map(p=>p.key==='channel' && route.gaps.length?{...p,factor:0,points:0}:p)
        const score=row.score===null || !route.gaps.length ? row.score :
          Math.min(49,Math.round(100*parts.reduce((sum,p)=>sum+p.points,0)/row.total))
        return {...row,parts,score,supplyGaps:route.gaps,scenarioPreferred:row.id===best?.buyer}
      })
    } else {
      if(best && best.id!=='sg'){
        const aeQuery={...q,country:'United Arab Emirates'}
        candidates.push(await resolveLead(scenarioBuyers[best.id],aeQuery,ports,config))
      }
      candidates=candidates.map(r=>applySupply(r,scenarios,best))
    }
  }
  candidates=candidates.filter(r=>!excluded.includes(r.id)).sort(byFit)
  return {rows:candidates.slice(0,q.limit),duplicates:rows.length-unique.size,available:candidates.length}
}

// Deliberately omit scores and recommendations from the research handoff.
export function researchBrief(row) {
  const anatomy = deriveAnatomy(row)
  return {
    demo:true,
    company:row.name,
    market:row.country[0],
    domain:row.domain,
    category:row.query.product,
    sources:row.evidence.map(s=>s.ref),
    verification:row.verification,
    identified:anatomy.identified,
    roleStatus:anatomy.roleStatus,
    takesTitle:anatomy.takesTitle,
    titleStatus:anatomy.titleStatus,
    reexportHub:anatomy.reexportHub,
    anatomy:{
      tradePosition:anatomy.tradePosition,
      takesTitle:anatomy.takesTitle,
      titleStatus:anatomy.titleStatus,
      reexportHub:anatomy.reexportHub,
      demandEngine:anatomy.demandEngine,
      sourcingTags:anatomy.sourcingTags,
      inferredHypotheses:anatomy.inferredHypotheses,
      evidenceLevels:anatomy.evidenceLevels,
    },
    openQuestions:anatomyQuestions(anatomy,false),
  }
}

export function csv(rows) {
  const cell = v => {
    let value = String(v ?? '')
    if (/^\s*[=+@-]/.test(value)) value="'"+value
    return '"'+value.replaceAll('"','""')+'"'
  }
  return '\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n'
}
