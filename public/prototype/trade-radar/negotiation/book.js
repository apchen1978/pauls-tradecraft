import {validTerms,usd} from './model.js?v=auto'
import {products,validScenario} from './terms.js?v=auto'
import {describe} from './scene.js?v=auto'

import {checkedRoom,caption,worksheetTerms} from './deal-ticket.js?v=auto'
const key='trade-radar.playbook.v1'
const fields=['when','check','hold','question']
export const limit=30
export function validRule(row){
  if(row?.room!==undefined){
    const room=checkedRoom(row.caseId??'au',row.room)
    if(!room||Object.entries(worksheetTerms(room.id,room[room.primary])).some(([k,v])=>row[k]!==v))return false
  }
  return row && typeof row.id==='string' && /^[a-z0-9-]{1,64}$/i.test(row.id) &&
    ['zh','en'].includes(row.lang) &&
    fields.every(k=>typeof row[k]==='string' && row[k].length<=360 && (k==='question'||row[k].trim())) &&
    (row.caseId===undefined?validTerms(row.cut,row.share) &&
    ['holdCents','netCents','exposureCents'].every(k=>Number.isSafeInteger(row[k])&&Math.abs(row[k])<1e9):validScenario(row))
}
export function readBook(){
  let raw
  try{raw=localStorage.getItem(key)}catch{return {rows:[],error:'blocked'}}
  if(raw===null)return {raw,rows:[]}
  try{
    const rows=JSON.parse(raw)
    if(Array.isArray(rows)&&rows.length<=limit&&rows.every(validRule)&&new Set(rows.map(x=>x.id)).size===rows.length)return {raw,rows}
  }catch{}
  return {error:'broken',rows:[]}
}
export function writeBook(book,rows){
  if(book.error)return book.error
  if(rows.length>limit)return 'limit'
  if(!rows.every(validRule))return 'invalid'
  try{
    if(localStorage.getItem(key)!==book.raw)return 'conflict'
    const raw=JSON.stringify(rows)
    localStorage.setItem(key,raw)
    Object.assign(book,{raw,rows})
    return 'ok'
  }catch{return 'blocked'}
}

// Indent personal text as literal code blocks in Markdown. Never feed it to a model.
const literal=s=>s.split(/\r\n?|\n/).map(line=>'    '+line).join('\n')
export function markdown(rows,zh,agent=false){
  const t=(cn,en)=>zh?cn:en
  const intro=agent?t('只讀檢查。先指出缺少的資料，交主管核准價格、付款及餘貨處置。不得代寄或承諾。下列文字由使用者整理，採用前須人工覆核。','Read-only review. Flag missing evidence. Refer prices, payments and surplus terms to a manager. Never send or commit. Review user notes before adopting them.'):
    t('TradeRadar · 合成示範，成效未驗證。僅為個人筆記，沒有買方確認或核准。','TradeRadar · Synthetic example, results unverified. Personal notes only. No buyer confirmation or approval.')
  return ['# My Trade Playbook'+(agent?' · AGENTS.md':''),intro,...rows.map((r,i)=>{
    const lines=['## '+t('準則 ','Rule ')+(i+1)]
    for(const [key,cn,en] of [['when','遇到','When'],['check','先查','Check'],['hold','暫緩條件','Hold if']]){
      lines.push('**'+t(cn,en)+'**',literal(r[key]))
    }
    if(!agent){
      if(r.question.trim())lines.push('**'+t('我的追問草稿','My draft question')+'**',literal(r.question))
      if(r.room)lines.push(t('交易室 · ','Deal room · ')+caption(r.room,t))
      else if(r.caseId)lines.push(t('儲存時試算 · ','Saved scenario · ')+describe(r,t))
      else lines.push(t(...products.au),t(
        `儲存時試算 · 首批 300 支，假設 700 個備蓋全報廢，成本 ${usd(r.exposureCents)}。讓價 ${r.cut}%，假設收回 ${r.share}% 備蓋成本。原價自行負擔剩 ${usd(r.holdCents)}，選定方案剩 ${usd(r.netCents)}。補償金額、付款方、到期日與核准人仍待查。`,
        `Saved scenario · 300 bottles. Full write-off of 700 lids costing ${usd(r.exposureCents)}. Discount ${r.cut}%, assumed recovery ${r.share}%. List price with no recovery leaves ${usd(r.holdCents)}. Selected terms leave ${usd(r.netCents)}. Amount, payer, due date and sign-off still need checking.`))
    }
    return lines.join('\n\n')
  })].join('\n\n')+'\n'
}
