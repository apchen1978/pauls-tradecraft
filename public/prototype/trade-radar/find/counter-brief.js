import {usd} from './triangle-model.js?v=auto'
import {tag,delta,evaluate,combine} from './counter-model.js?v=auto'
import {esc} from '../lesson/desk.js?v=1'

export function report({ticket,market,terms},f,t,book,left,right,a,b,blocked){
 const change=delta(a,b),r=book.rows[right].terms
 const section=(title,lines)=>`<section><h3>${title}</h3>${lines.map(x=>`<p>${x}</p>`).join('')}</section>`
 const metrics=[
   [t('首批支出','Lot spend'),change.spend],
   [t('資金缺口','Funding gap'),change.bank],
   [t('餘貨占款','Surplus stock'),change.tied],
   [t('到貨餘裕','Delivery buffer'),change.slack,true],
   [t('收支差額','Balance'),change.net]
 ]
 const list=gain=>metrics.filter(([,v])=>gain?v>0:v<0).map(([k,v,d])=>k+' · '+(d?Math.abs(v)+t(' 天',' days'):usd(Math.abs(v)))+' '+(d||k===metrics[4][0]?(gain?t('增加','more'):t('減少','less')):(gain?t('減少','less'):t('增加','more'))))
 const body=list(true),cost=list(false)
 const old=book.rows[left].terms
 const unit=n=>'$'+(n/100).toFixed(2)
 const middle=evaluate({ticket,terms},f,combine(r,old))
 if(r.unit>old.unit)cost.push(t('廠價提高 ','Factory price increased by ')+usd(r.unit-old.unit))
 if(r.unit<old.unit)body.push(t('廠價降低 ','Factory price fell by ')+usd(old.unit-r.unit))
 if(r.setup>old.setup)cost.push(t('增加一次性費用 ','Additional fee ')+usd(r.setup-old.setup))
 if(r.deposit>old.deposit)cost.push(t('買方預付提高 ','Buyer advance increased by ')+((r.deposit-old.deposit)/100)+t(' 個百分點',' percentage points'))
 if(r.credit>old.credit)body.push(t('付款延後 ','Later payment by ')+(r.credit-old.credit)+t(' 天',' days'))
 if(r.collection<old.collection)body.push(t('尾款提早 ','Collect earlier by ')+(old.collection-r.collection)+t(' 天',' days'))
 if(r.spec)cost.push(t('要求改規格，需重驗','Spec change requires new evidence'))
 return `<article class="fd-sheet lab-paper">
 <div class="fd-top"><small>TRADE RADAR　 /　 EXECUTIVE REVIEW</small><small>USD　·　${tag(left)} → ${tag(right)}</small></div>
 <h1>${t('主管決策簡報 · 還價比較','Executive counteroffer review')}</h1><h2>${esc(ticket.label)} · ${esc(market||'')} · ${ticket.qty} ${t('件','units')}</h2>
 <div class="fd-rule"><b>${blocked?t('暫緩 · 重談','Hold · renegotiate'):t('待核對 · 續談','Review · keep talking')}</b><span>${t('模擬提案 · 尚未核准','Simulation · No approval')}</span></div>
 <div class="fd-matrix">${[[t('支出','Spend'),b.spend],[t('資金缺口','Funding gap'),b.bank],[t('餘貨占款','Excess'),b.tied],[t('收支差額','Balance'),b.net]].map(([k,v])=>`<div><small>${k}</small><strong>${usd(v)}</strong></div>`).join('')}</div>
 <div class="fd-pair">
 ${section(t('01　取得了什麼','01　What we gained'),body.length?body:[t('無可量化改善','No quantified gain')])}
 ${section(t('02　付出了什麼','02　What we gave up'),cost.length?cost:[t('尚無額外已列成本','No additional listed cost')])}
 </div>
 <h3>${t('03　條件變動','03　Terms compared')}</h3>
 ${[[t('最低量 / 單價','MOQ / price'),q=>q.moq+' × '+unit(q.unit)],[t('新增費用 / 備貨天數','New fees / production days'),q=>usd(q.setup)+' / '+q.make],[t('預付 / 廠款帳期','Advance / credit days'),q=>q.deposit/100+'% / '+q.credit],[t('到貨期限 / 到貨後收款天數','Deadline / collection days'),q=>q.days+' / '+q.collection]].map(([k,fn])=>`<div class="fd-row"><span>${k}</span><b>${fn(old)} → ${fn(r)}</b></div>`).join('')}
 ${[[t('首批支出','Spend'),a.spend,b.spend],[t('資金缺口','Funding gap'),a.bank,b.bank],[t('餘貨占款','Stock'),a.tied,b.tied],[t('扣息差額','After interest'),a.net,b.net]].map(([k,m,n])=>`<div class="fd-row"><span>${k}</span><b>${usd(m)} → ${usd(n)}</b></div>`).join('')}
 <div class="fd-row"><span>${t('交期餘裕（天）','Delivery buffer (days)')}</span><b>${a.slack} → ${b.slack}</b></div>
 <p class="fd-revision">${t('只改工廠條件的資金缺口','Gap after factory changes only')} · ${usd(a.bank)} → ${usd(middle.bank)}　 /　 ${t('再加買方條件','With buyer terms')} → ${usd(b.bank)}</p>
 <section class="fd-verdict"><h3>${t('04　送審前核對','04　Before approval')}</h3>
 <p>${({hotel:t('核對同款水洗報告與驗貨緩衝。','Verify the wash test and inspection window. '),tea:t('分開確認茶葉、包材最低量及分裝批次。','Check tea lots, film minimums and packing records. '),bath:t('若換紗，須重核成分、洗後克重與標籤。','Recheck fibre, washed weight and labelling if yarn changes. '),custom:t('請工廠拆列一次性費用與後續補貨價。','Separate the one-off charge from the reorder price. ')})[ticket.kind]}</p>
 <p>${b.proof!=='pass'?t('規格需再確認。','Recheck specifications. '):''}${t('業務核對交期、額外費用與餘貨歸屬。財務核對資金來源與帳期。','Check timing, fees, stock ownership, financing and payment terms.')}</p>
 <p>${t('主管核准','Decision owner')} __________　 ${t('追蹤日','Follow-up')} __________</p></section>
 <p class="fd-disclose">${t('試報價 ','Quote ')}${usd(Math.round(f.quote*100))} · ${t('自有資金 ','Cash ')}${usd(Math.round(f.cash*100))} · APR ${f.apr}%. ${t('條件為模擬。未計匯率與尾款折讓。差額非淨利，各列不可加總。','Trial figures before FX and balance discounts. Not net profit. Do not add the metrics.')}</p>
 <footer>${t('看懂讓步的代價，才知道這場談判究竟贏了什麼。','A concession is only valuable when you understand what it costs.')}</footer></article>`
}