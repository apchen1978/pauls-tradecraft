// Illustrative trial lots and EXW ceilings, shared by the walkthrough and scenario ranking.
export const routes = [
  {id:'sg', market:['新加坡','Singapore'], name:['禮贈品直採','Gift distributor'], qty:100, cap:7, days:21,
    fact:['確認對方能否向海外工廠下小單。本地印刷的起訂量不能證明工廠訂量。','Check whether the distributor buys small lots overseas. A local printing minimum does not establish a factory order size.']},
  {id:'ae',market:['阿聯','UAE'],name:['目錄外採購','Custom sourcing'],qty:500,cap:8,days:30,
    fact:['先確認採購團隊能否引進目錄以外的現有版型，以及誰負責批樣。','Check if buyers can add a design outside their catalogue and who signs off samples.']},
  {id:'audit',market:['阿聯','UAE'],name:['驗廠通路','Audited supply'],qty:500,cap:9,days:35,
    fact:['此範例假設買方要求稽核。仍須核對報告日期、結果與工廠範圍。','This scenario assumes an audit requirement. Verify the report date, rating and factory scope.']}
]
export const audits=['BSCI','SMETA 4-pillar','SA8000','WRAP']
export const defaults={moq:100,price:6.5,days:18,audit:'unknown'}
export function compare(offer,briefs){
  const valid=(v,max,scale=1)=>Number.isFinite(v)&&v>0&&v<=max&&Math.abs(v*scale-Math.round(v*scale))<1e-7
  if(!valid(offer.moq,1000000)||!valid(offer.price,100000,100)||!valid(offer.days,365)||
    briefs.some(b=>!valid(b.cap,100000,100)||!valid(b.days,365))) return null
  // Prefer the smallest feasible order. Break ties with the less restrictive route.
  return briefs.map(b=>{
    const gaps=[]
    if(offer.moq>b.qty)gaps.push('moq')
    if(offer.price>b.cap)gaps.push('price')
    if(offer.days>b.days)gaps.push('days')
    if(b.id==='audit'&&!audits.includes(offer.audit))gaps.push('audit')
    return {...b,gaps}
  }).sort((a,b)=>Number(!!a.gaps.length)-Number(!!b.gaps.length)||a.qty-b.qty||Number(a.id==='audit')-Number(b.id==='audit'))
}
