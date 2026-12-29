import {acts,quote,comparison,terms,floor} from './model.js?v=auto'
export const usd=n=>(n<0?'−':'')+'US$'+Math.abs(n).toLocaleString('en-US',{maximumFractionDigits:2,minimumFractionDigits:Number.isInteger(n)?0:2})
export const gates=t=>({
  credit:t('買方徵信與額度','Buyer credit and limit'),
  cover:t('90 天帳期的保險或銀行保障','Insurance or bank support for 90 days'),
  pricing:t('融資成本與費用已計入報價','Financing costs and fees in the quote'),
  promo:t('首批限定、促銷憑證與終端銷售回報','First lot only, promotion records and sell-through data'),
  service:t('服務分工、分攤與付款日','Service duties, share and due date')
})
export function decision(i,a,t){
 const x=a[i],c=x.choice
 if(i<2){
  const fx=i===0?32:x.fx
  const m=quote(a[0].choice,fx)
  const note=i===0
    ?t('請確認進口人、計稅依據、買方回補憑證及日期。未入帳的回補仍是試算。','Confirm the importer, valuation, evidence and reimbursement date. Recovery is assumed.')
    :t('以台幣成本 NT$235,200 換算，尚未計避險與融資費。','Local costs are NT$235,200. Hedging and finance charges are excluded.')
  const action=i===0?'':c==='grant'
    ?t('長帳期和鎖價會同時拉長曝險。','Long credit and a price lock extend exposure together.')
    :c==='protect'?t('三成訂金為 US$4,200，尾款 US$9,800，關稅回補另計。','At 30% down, US$4,200 is due upfront and US$9,800 remains. Duty reimbursement is separate.')
    :t('原價已承諾，改價要買方重新同意。','A committed quote needs buyer agreement to change.')
  return {
    label:t('預估訂單貢獻率','Estimated contribution rate'),
    value:m.rate.toFixed(2)+'%',warn:m.buffer<0,
    text:[action,note].filter(Boolean).join(' '),
    rows:[[t('賣方負擔稅額','Seller duty cost'),usd(m.duty)],[t('假設回補','Assumed reimbursement'),usd(m.refund)],
      [t('預估訂單貢獻','Order contribution'),usd(m.contribution)],
      [t('距示範底線','Headroom vs floor'),usd(m.buffer)]]
  }
 }
 if(i===2){
  const m=comparison(c)
  return {label:t('以 500 組比較價格與直接成本','Price and direct cost · 500 sets'),
    value:c==='sku'?t('新款待核價','Requote the new SKU'):m.gap>0?t('還差 ','Gap ')+usd(m.gap):t('多省 ','Surplus ')+usd(-m.gap),
    text:c==='all'?t('單看成本已夠，但棘輪與套筒組合都變了。核對性能與保固再報價。','Savings cover the cut, but the ratchet and sockets change. Check performance and warranty first.'):
      t('先看逐件清單及交易條件。沒有新成本前，不能沿用首單的貢獻率。','Compare the bill of materials and terms first. The old contribution rate cannot be assumed.'),
    rows:[[t('每組價差','Price gap per set'),usd(2)],[t('原款每組省下','Saving on current set'),usd(m.saving)]]}
 }
 if(i===3){
  return {label:t('已確認的訂單','Confirmed order'),value:t('經銷商 1,000 組','1,000 distributor sets'),
   text:c==='reserve'?t('你可能為預估量擠掉已簽訂單。先查排產與取消費。','The forecast could displace a firm order. Verify slots and cancellation cost.'):
   c==='partner'?t('經銷商可以轉做當地服務。分工、費率和資料回報還要談。','The distributor could provide local services. Agree on duties, fees and reporting.'):
   t('試單訂金不涵蓋後續兩櫃。分別列明數量、取消責任和訂金。','The pilot deposit does not cover future containers. Specify separate volumes, cancellation terms and deposits.'),
   rows:[[t('大賣場試單意向','Proposed pilot'),t('500 組','500 sets')],[t('另要求預留','Extra capacity requested'),t('2 櫃，未簽','2 containers, unsigned')]]}
 }
 const m=terms(x),checks=gates(t)
 const hold=m.missing.map(k=>checks[k])
 return {label:t('出貨到尾款到期','Shipment to due date'),
  value:t(m.due+' 天',m.due+' days'),warn:hold.length>0,
  text:(c==='walk'?t('你選擇離席，以下只供重談。','You declined. For renegotiation only. '):c==='accept'?t('你選擇接受，仍須核准。','You chose to accept, subject to approval. '):t('你選擇反提案。','Counterproposal. '))+
   (hold.length?t('待核對：','Check: ')+hold.join(t('、',', ')):t('可送負責人覆核，尚未核准。','Ready for human review. No approval yet.')),
  rows:[[t('新款提案總額','Proposed order'),usd(m.sales)],[t('首批促銷提案 2%','Launch allowance 2%'),usd(m.launch)],[t('我方分攤服務費','Our service share'),usd(m.fee)],[t('試算利息','Interest estimate'),usd(m.interest)]]}
}

export function dutyChart(a,t){
 const names=t(['全部各半','只分加徵','無回補'],['All duty split','Extra duty split','No refund'])
 const quotes=Object.fromEntries(acts[0].choices.map(key=>[key,quote(key)]))
 const difference=usd(quotes.all.contribution-quotes.extra.contribution)
 const x=floor/20*100
 return `<div class="plot"><b>${t('同一句五五分，能守住底線嗎？','Which split clears the floor?')}</b>
 <p>${t('虛線為示範底線','Dashed line · illustrative floor')} ${floor}%</p>
 ${acts[0].choices.map((k,n)=>{
 const rate=quotes[k].rate
 return `<div class="barrow" data-active="${a[0].choice===k}">
 <span>${names[n]}</span>
 <svg viewBox="0 0 100 18" preserveAspectRatio="none" aria-hidden="true">
 <rect y="3" width="${rate/20*100}" height="12" fill="${rate>=floor?'#17675e':'#ab5436'}"/>
 <line x1="${x}" x2="${x}" y1="0" y2="18" vector-effect="non-scaling-stroke" stroke="#152d3f" stroke-width="1.8" stroke-dasharray="3 2"/></svg>
 <strong>${rate.toFixed(2)}%</strong></div>`
 }).join('')}
 <p class="split-impact">${t(`同一批貨，B 比 A 少留 ${difference}。本例由賣方先付進口稅，再向買方收回約定金額。`,`B leaves ${difference} less than A on this order. The seller pays import duty first, then collects the agreed amount from the buyer.`)}</p>
 <p>${t('示範稅基 US$13,250，基本稅 9% 加徵 15%。不是報關稅率。','Assumed base US$13,250. 9% plus 15% for illustration only.')}</p></div>`
}
export function timeline(x,t){
 const m=terms(x)
 const y=80 // Event rows, not a proportional time scale.
 const points=[[16,0,t('出貨，訂金已收','Ship, deposit received'),usd(m.deposit)],
 [y,x.lag,t('到倉驗收，付服務費','Acceptance, service fee'),usd(-m.fee)],
 [144,m.due,t('尾款到期，待收','Balance due, not received'),usd(m.balance)]]
 return `<div class="plot"><b>${t('錢在哪一天進出？','When does cash move?')}</b>
 <div class="timeline"><svg viewBox="0 0 16 160" preserveAspectRatio="none" aria-hidden="true">
 <path d="M8 16V144" stroke="#8e9e9c" stroke-width="2"/>
 ${points.map(([cy],n)=>`<circle cx="8" cy="${cy}" r="5" fill="${n===1?'#ab5436':'#17675e'}"/>`).join('')}</svg>
 <ol>${points.map(([,day,label,amt])=>`<li><b>${t('第 '+day+' 天','Day '+day)}</b><span>${label}</span><strong>${amt}</strong></li>`).join('')}</ol></div>
 <p>${t('示意圖按事件排列。假設到倉當天驗收，促銷請款日未定。','Events not to scale. Assume acceptance on arrival. Promotion billing date open.')}</p></div>`
}
