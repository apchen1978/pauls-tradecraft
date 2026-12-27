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
  audit:()=>[['needs a factory audit','要驗廠報告'],['yours is not confirmed','還沒確認有報告']]
}
export function unmet(route,offer,zh){
  const both=(route?.gaps??[]).filter(k=>pairs[k]).map(k=>pairs[k](route,offer))
  if(!both.length) return ''
  const side=n=>both.map(p=>p[n][zh?1:0])
  return zh?`這裡假設它${side(0).join('、')}，你${side(1).join('、')}`:`We assume it ${side(0).join(' and ')}; ${side(1).join(' and ')}`
}
