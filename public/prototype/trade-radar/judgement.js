import {independent as confirmations} from './provenance.js'
import {sourceHostKey} from './live-blueprint.js?v=12'

export const decisionLabel=(g,t)=>t(['未指定','優先追問','補證據','暫緩'],['Not set','Ask first','Research','Hold'])[g.priority||0]

// The manager sets the agenda. Passing the research gate remains a separate decision.
export function actionQueue(rows){
  const priority=r=>r.g.priority===1?0:r.g.priority===3?4:r.g.priority===2?2:r.rank===0?1:3
  return [...rows].sort((a,b)=>priority(a)-priority(b))
}

export function selectSources(g,rule){
  const reviewed=g.sources.filter(s=>s.checked)
  if(!reviewed.length)return g.sources.slice(0,1)
  const independent=confirmations(g)
  const ordered=rule.gate==='two'?[...independent,...reviewed]:reviewed
  const seen=new Set()
  return ordered.filter(s=>{
    const domain=sourceHostKey(s.url)
    if(seen.has(domain))return false
    seen.add(domain)
    return true
  }).slice(0,rule.gate==='two'?2:1)
}

export function evidenceLabel(s,t){
  if(!s.checked)return t('待核線索 · 尚未查閱','Unverified · not reviewed')
  return s.independent?t('已人工核對 · 獨立來源','Reviewed · independent'):t('已人工核對','Reviewed')
}
