import { mock, norm, productMatch } from './providers.js'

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

export async function resolveLead(id,q,ports=mock) {
  const [row,contact,evidence] = await Promise.all([
    ports.enrichment.company(id),ports.contacts.business(id),ports.evidence.sources(id),
  ])
  return assess({...row,contact,evidence},q)
}

export const byFit = (a,b)=>(b.score ?? -1)-(a.score ?? -1)
export async function discover(q,excluded=[],ports=mock) {
  const ids = await ports.search.find(q)
  const rows = await Promise.all(ids.map(id=>resolveLead(id,q,ports)))
  const unique = new Map()
  for (const row of rows) {
    const key = norm(row.domain).replace(/^www\./,'') || row.id
    if (!unique.has(key)) unique.set(key,row)
  }
  const candidates = [...unique.values()].filter(r=>!excluded.includes(r.id)).sort(byFit)
  return {rows:candidates.slice(0,q.limit),duplicates:rows.length-unique.size,available:candidates.length}
}

// Deliberately omit scores and recommendations from the research handoff.
export function researchBrief(row) {
  return {demo:true,company:row.name,market:row.country[0],domain:row.domain,
    category:row.query.product,sources:row.evidence.map(s=>s.ref),verification:row.verification}
}

export function csv(rows) {
  const cell = v => {
    let value = String(v ?? '')
    if (/^\s*[=+@-]/.test(value)) value="'"+value
    return '"'+value.replaceAll('"','""')+'"'
  }
  return '\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n'
}
