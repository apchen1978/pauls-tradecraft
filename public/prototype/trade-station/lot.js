// Only built-in sample files can issue a draft. No company or visitor text crosses the boundary.
export const samples = [
  ['jp-pet-bowl','水碗 → 日本','Bowls → Japan'], ['de-curtain','窗簾 → 德國','Curtains → Germany'],
  ['ae-wallpaper','壁紙 → 阿聯','Wallpaper → UAE'], ['us-carryon','登機箱 → 美國','Carry-ons → US'],
  ['sg-backpack','背包 → 新加坡','Backpacks → Singapore'], ['uk-umbrella','摺疊傘 → 英國','Umbrellas → UK'],
  ['au-flask','保溫瓶 → 澳洲','Bottles → Australia'], ['us-tools','MIT 五金工具 → 美國','Taiwan-made Tools → US']
]
export const routes = new Map([
  ['plain',['現成款，不印商標','Existing design, no logo']],
  ['label',['現成款，加買方商標','Existing design, buyer’s logo']],
  ['new',['重新設計一款','A new design']]
])
export const costs = {
  goods:['貨款','Goods'], packing:['包裝','Packing'], setup:['一次性費用','One-off costs'],
  freight:['海運','Sea freight'], papers:['文件和報關','Papers and customs'], test:['檢驗','Testing']
}
const key = 'trade-station.lot.v1'
const within = (n,min,max) => Number.isFinite(n) && n>=min && n<=max
const cents = n => Math.abs(n*100-Math.round(n*100))<1e-6
export function validLot(x,now=Date.now()){
  if(!x || Object.keys(x).sort().join()!=='at,cost,id,lines,price,qty,route,sales,v' || x.v!==1 ||
    !Number.isSafeInteger(x.at) || !within(now-x.at,0,600000) ||
    !samples.some(([id])=>id===x.id) || !routes.has(x.route) ||
    !Number.isInteger(x.qty) || !within(x.qty,1,1000000) ||
    !within(x.price,.01,10000000) || !cents(x.price) ||
    !within(x.sales,1,10000000) || x.sales!==x.qty*x.price ||
    !within(x.cost,.01,100000000) || !Array.isArray(x.lines) ||
    x.lines.length!==Object.keys(costs).length) return false
  return x.lines.every((line,i)=>Array.isArray(line) && line.length===2 &&
    line[0]===Object.keys(costs)[i] && within(line[1],0,100000000)) &&
    x.lines.reduce((sum,line)=>sum+line[1],0)===x.cost
}

// Bind this navigation to these exact bytes. This detects edits to storage,
// not a hostile script controlling both pages. No order data in the URL.
async function fingerprint(raw){
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))
  return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')
}
export async function sendLot(lot,lang){
  if(!validLot(lot)) throw Error('Invalid lot')
  const raw=JSON.stringify(lot)
  const hash=await fingerprint(raw)
  sessionStorage.setItem(key,raw)
  location.assign('/prototype/after-rate-decision/?lang='+lang+'#lot-'+hash)
}
export async function takeLot(hash){
  try{
    const raw=sessionStorage.getItem(key)
    sessionStorage.removeItem(key)
    if(!raw || raw.length>1200 || hash!=='#lot-'+await fingerprint(raw)) return null
    const lot=JSON.parse(raw)
    return validLot(lot)?lot:null
  }catch{return null}
}
// Only built-in demonstrations use this one-time return path. Keep the station's
// state separate from the lot reviewed on the rate page. No figures in the URL.
const returnKey = 'trade-station.return.v1'

export async function rememberStation(lot, state) {
  if (!validLot(lot)) throw Error('Invalid sample')
  const digest = await fingerprint(JSON.stringify({ lot, state }))
  sessionStorage.setItem(returnKey, JSON.stringify({ lot, state, digest }))
}

export function returnToStation(lot, lang, result) {
  const pending = JSON.parse(sessionStorage.getItem(returnKey))
  if (!validLot(lot) || !pending || JSON.stringify(pending.lot) !== JSON.stringify(lot)) return false
  const token = crypto.randomUUID()
  if (pending.token) return false
  sessionStorage.setItem(returnKey, JSON.stringify({ ...pending, token, result }))
  location.assign('../trade-station/?lang=' + lang + '&case=' + lot.id + '&stop=make#resume-' + token)
  return true
}

export async function takeReturn(hash, id) {
  if (!hash.startsWith('#resume-')) return null
  try {
    const record = JSON.parse(sessionStorage.getItem(returnKey))
    if (!record?.token || hash !== '#resume-' + record.token || record.lot?.id !== id) return null
    sessionStorage.removeItem(returnKey)
    const { lot, state, digest } = record
    if (!validLot(lot) || digest !== await fingerprint(JSON.stringify({ lot, state }))) return null
    return record
  } catch {
    return null
  }
}
