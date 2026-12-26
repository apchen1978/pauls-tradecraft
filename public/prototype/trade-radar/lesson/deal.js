// One deal, carried from page to page. It lives in this browser only and is saved when the visitor presses a button.
// Everything read back is cleaned again: the store can hold anything.
const KEY='radar-deal',TEXT={product:60,market:40,special:120,client:60,from:40,to:40},NUMS=['goods','freight','insurance','profit'],SIX=['fit','volume','power','pay','reorder','reach']
const text=(s,n)=>typeof s==='string'?s.replace(/[\u0000-\u001f\u007f【】]/g,' ').replace(/\s+/g,' ').trim().slice(0,n):''
export function clean(raw){
  const r=raw&&typeof raw==='object'?raw:{},d={known:{},six:{},friend:['yes','no','unknown'].includes(r.friend)?r.friend:''}
  for(const [k,n] of Object.entries(TEXT)) d[k]=text(r[k],n)
  for(const k of NUMS){const v=r.known?.[k];if(typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=1e8) d.known[k]=v}
  for(const k of SIX){const x=r.six?.[k];if([1,3,5].includes(x?.v)) d.six[k]={v:x.v,by:x.by==='known'?'known':'guess'}}
  return d
}
export const load=()=>{try{return clean(JSON.parse(localStorage.getItem(KEY)))}catch{return clean()}}
export const has=d=>!!(d.product||d.market||d.client||dependent(d))
export const identity=['product','market','client']
// Only the first client code can be added without reviewing a card that already has answers or quotes.
export function changesDeal(current,next){
  const before=clean(current),after=clean(next)
  if(!has(before)) return false
  if(!before.client) before.client=after.client
  return identity.some(k=>before[k]!==after[k])
}
export const dependent=d=>!!(d.from||d.to||d.friend||d.special||Object.keys(d.known).length||Object.keys(d.six).length)
// Compare the whole cleaned snapshot. A repeat order may have identical names.
export const isCurrent=original=>!!original&&JSON.stringify(clean(original))===JSON.stringify(load())
export function replaceDeal(d,original){
  if(!isCurrent(original)) return false
  try{localStorage.setItem(KEY,JSON.stringify(clean(d)));return true}catch{return false}
}
export function save(part,original){
  const current=load(), merged=clean({...current,...part})
  if(!isCurrent(original)) return false
  if(changesDeal(current,merged)) return false
  return replaceDeal(merged,original)
}
export function forget(original){
  if(!isCurrent(original)) return false
  try{localStorage.removeItem(KEY);return true}catch{return false}
}
