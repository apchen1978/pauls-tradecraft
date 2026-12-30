// Why a company is no longer first: what the sample assumes it needs, beside what you now offer.
// Both halves are read from the route and from the terms on the page, so the sentence cannot drift from either.
// route: one row of a product's comparison, with its gaps. offer: the terms as they stand.
const count=n=>Number(n).toLocaleString('en-US')
const pairs={
  lid:r=>[[{stock:'uses stock lids',lids:'holds loose lids',bottle:'buys complete sets'}[r.method],{stock:'配現貨蓋',lids:'只代管備蓋',bottle:'收整批同色瓶'}[r.method]],['you chose a different production method','選了另一種做法']],
  width:(r,o)=>{const w=r.widths.filter(x=>x!=='both');return [[`needs ${w.join(' or ')} cm`,`要 ${w.join(' 或 ')} 公分`],[`you supply only ${o.width} cm`,`現在只供 ${o.width} 公分`]]},
  moq:(r,o)=>{const [cap,moq,en,zh]=r.kind?[r.cap,o[r.kind],...(r.kind==='fabric'?['m','直米']:['pcs','片'])]:[r.qty,o.moq,...(r.widths?['rolls','卷']:['pcs','件'])]
    return [[`takes at most ${count(cap)} ${en} at first`,`首批最多收 ${count(cap)} ${zh}`],[`your minimum is ${count(moq)}`,`的起訂量是 ${count(moq)} ${zh}`]]},
  form:r=>r.caps.fabric&&!r.caps.finished?[['buys fabric only','只收布料'],['you supply finished curtains only','現在只供成品簾']]:[['buys finished curtains only','只收成品簾'],['you supply fabric only','現在只供布料']],
  spares:r=>r.needs.spares==='with'?[['wants spare parts with the goods','要備品隨貨附上'],['yours do not ship with them','現在沒有隨貨附上']]:[['needs a way to get spare parts','要補得到備品'],['you now offer none','現在沒有備品']],
  fire:()=>[['needs a fire report','要防火報告'],['you have none yet','現在沒有報告']],
  wash:()=>[['needs a wash report','要洗滌報告'],['you have none yet','現在沒有報告']],
  test:()=>[['needs a wheel and handle test','要輪子和拉桿的測試'],['you have none yet','現在沒有測試']],
  size:()=>[['needs carry-on size','要登機尺寸'],['yours is larger','現在的尺寸太大']],
  mix:()=>[['needs mixed colours in one order','要同一單能混色'],['you do not allow that now','現在不能混色']],
  price:(r,o)=>[[`pays at most US$${r.cap}`,`最高出 US$${r.cap}`],[`your price is US$${o.price}`,`的出廠價是 US$${o.price}`]],
  days:(r,o)=>[[`waits at most ${r.days} days`,`最多等 ${r.days} 天`],[`you need ${o.days}`,`的交期要 ${o.days} 天`]],
  audit:()=>[['needs a factory audit','要驗廠報告'],['yours is not confirmed','還沒確認有報告']],
  capacity:r=>[[`orders roughly ${r.containers} containers/yr (above your ${r.maxContainers}-container SME cap)`,`年採購約 ${r.containers} 櫃（超過中小廠 ${r.maxContainers} 櫃承接上限）`],['volume and terms require manual review first','量體與條件須先交負責人覆核']],
  dutyShare:()=>[['has medium price tolerance and fits FOB / 0% seller duty share best','價格容忍度偏中，較適合 FOB 或買方自理關稅'],['your trial absorbs half or more of the duty','現在的試算由賣方分攤一半以上關稅']],
  margin:r=>[[`needs terms above your ${r.minFloorPct}% contribution floor`,`需要維持在 ${r.minFloorPct}% 邊際貢獻率底線以上`],[`your current duty/FX setting leaves ${Number(r.contributionPct).toFixed(2)}%`,`目前的關稅或匯率設定只剩 ${Number(r.contributionPct).toFixed(2)}%`]]
}
// What would have to change on your side for this route to fit again. Read from the same row and gaps.
const back={
  lid:r=>({stock:['offer the stock black lid','改用現貨黑蓋'],lids:['make the extra lids only','改成只多做蓋'],bottle:['make matched sets','改成整瓶同色']})[r.method],
  width:r=>{const w=r.widths.filter(x=>x!=='both');return [`can also supply ${w.join(' or ')} cm`,`也能供 ${w.join(' 或 ')} 公分`]},
  moq:r=>{const [cap,en,zh]=r.kind?[r.cap,...(r.kind==='fabric'?['m','直米']:['pcs','片'])]:[r.qty,...(r.widths?['rolls','卷']:['pcs','件'])];return [`bring the minimum down to ${count(cap)} ${en}`,`把起訂量降到 ${count(cap)} ${zh}`]},
  form:r=>r.caps.fabric&&!r.caps.finished?['also sell fabric','也賣布料']:['also sell finished curtains','也賣做好的窗簾'],
  spares:r=>r.needs.spares==='with'?['ship spare parts with the goods','備品跟貨一起出']:['offer spare parts','能補備品'],
  fire:()=>['have a fire report','有防火報告'],
  wash:()=>['have a wash report','有洗滌報告'],
  test:()=>['have a wheel and handle test','有輪子和拉桿的測試'],
  size:()=>['make a carry-on size','做成登機尺寸'],
  mix:()=>['allow mixed colours','可以混色'],
  price:r=>[`bring the price to US$${r.cap}`,`把出廠價降到 US$${r.cap}`],
  days:r=>[`deliver within ${r.days} days`,`把交期縮到 ${r.days} 天`],
  audit:()=>['have a confirmed factory audit','確認有驗廠報告'],
  capacity:r=>[`verify capacity and payment terms above ${r.maxContainers} containers/yr with management`,`由負責人另核超過 ${r.maxContainers} 櫃的產能與帳期風險`],
  dutyShare:()=>['quote FOB / 0% seller duty share','改報 FOB 或賣方 0% 關稅分攤'],
  margin:()=>['lower seller duty share to 0% or adjust price for FX','調降賣方關稅分攤或依匯率重算報價']
}
const pickKnown=route=>(route?.gaps??[]).filter(k=>pairs[k])
export const needs=(route,offer,zh)=>pickKnown(route).map(k=>pairs[k](route,offer)[0][zh?1:0]).join(zh?'，':' and ')
export const regain=(route,zh)=>pickKnown(route).map(k=>back[k](route)[zh?1:0]).join(zh?'，而且':' and ')
export function unmet(route,offer,zh){
  const both=(route?.gaps??[]).filter(k=>pairs[k]).map(k=>pairs[k](route,offer))
  if(!both.length) return ''
  const side=n=>both.map(p=>p[n][zh?1:0])
  return zh?`這裡假設它${side(0).join('、')}，你${side(1).join('、')}`:`We assume it ${side(0).join(' and ')}; ${side(1).join(' and ')}`
}
