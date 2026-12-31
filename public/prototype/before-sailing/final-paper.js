import {summary as industrySummary} from '../trade-radar/find/industry-model.js?v=auto'
import {esc} from '../trade-radar/lesson/desk.js?v=1'
import {tag} from '../trade-radar/find/counter-model.js?v=auto'
import {usd} from '../trade-radar/find/triangle-model.js?v=auto'
import {trail} from './final-model.js?v=auto'

export const nt=n=>(n<0?'−':'')+'NT$'+Math.abs(n).toLocaleString('en-US')
export const cash=n=>'US'+usd(n)
export const headline=(s,t)=>({
 hold:t('暫緩，重談條件','Hold · renegotiate'),
 conditional:t('有條件續談','Conditional · keep talking'),
 review:t('送主管審議','Management review'),
 incomplete:t('尚待試算','Incomplete')
})[s]
export const motto=t=>t('好的談判改善交易條件，好的決策看見整盤生意。','A good negotiation improves the terms. A good decision considers the whole business.')
export function scorecard(s,t){
 const names=[t('商業條件','Terms'),t('資金需求','Funding'),t('匯率與貢獻','FX & target'),t('供應交期','Delivery'),t('品質證據','Evidence')]
 const notes={
 fixed:t('未達原硬性期限','Firm cutoff missed'),
 inventory:t('確認餘貨歸屬 ','Assign stock ')+cash(s.m.tied),funding:t('確認額度 ','Check credit ')+cash(s.l.bank),
 loss:t('收款後仍有缺口','Deficit after collection'),
 short:t('未達標 ','Below target ')+nt(s.fx?s.fx.target-s.result.value:0),
 missing:t('待試算','Pending'),
 late:t('晚 '+(-s.m.slack)+' 天',-s.m.slack+' days late'),
 buffer:t('僅餘 '+s.m.slack+' 天','Buffer '+s.m.slack+'d'),
 changed:t('規格已改，重新驗證','Changed · retest'),
 fail:t('不符，暫緩','Mismatch · hold'),
 evidence:t('同款證據待查','Evidence due')
 }
 const good=[t('承購量涵蓋備貨','Lot covered'),t('自有資金足夠','Cash covers peak'),t('達標','Target met'),t('餘 '+s.m.slack+' 天',s.m.slack+' days spare'),t('原案標記符合','Marked checked')]
 return Object.values(s.flags).map((k,i)=>`<div class="fx-check ${k==='ok'?'ok':['fail','changed','loss','late','fixed','short'].includes(k)?'stop':'watch'}"><span>${names[i]}</span><b>${notes[k]||good[i]}</b></div>`).join('')
}
export function paper(packet,book,a,b,t,sample,before){
 const x=packet.ticket
 const left=tag(a.i),right=tag(b.i)
 const row=(key,value)=>`<div class="fx-row"><span>${key}</span><b>${value}</b></div>`
 const change=fn=>a.i===b.i?fn(b):fn(a)+' → '+fn(b)
 const money=n=>'US$'+(n/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
 const bound=s=>!s.result.net?t('無淨曝險','Neutral'):s.result.bound===null?t('無解','No solution'):(s.result.net<0?'≤ ':'≥ ')+s.result.bound.toFixed(4)
 const product={
 hotel:t('先核對同款洗後防水報告及驗貨時間。','Check the wash test and inspection window.'),
 tea:t('查包材最低量、分裝批號與取消責任。','Verify packaging minimums, lot codes and cancellation terms.'),
 bath:t('換紗須重核纖維、洗後克重與標籤。','Recheck fibre, washed weight and label after yarn changes.'),
 custom:t('請工廠分列開機費、補貨價與驗收條件。','Separate setup charges, repeat pricing and inspection terms.')
 }[x.kind]
 const version=book.rows[b.i],prior=version.type==='revision'?book.rows[version.parent]:null
 const revised=prior?({deposit:t('買方預付','Advance'),credit:t('廠款帳期','Supplier credit'),cut:t('尾款讓價','Balance cut')})[version.action]:''
 let group=version
 while(group&&group.type!=='both')group=book.rows[group.parent]
 const detail=s=>version.action==='cut'?s.fx.cut+'%':version.action==='deposit'?s.f.deposit+'%':s.f.credit+'d'
 const last=before?.result?`<p class="fx-last">One More Move　·　${tag(before.i)} → ${right}　 ${revised} ${detail(before)} → ${detail(b)}　 /　 ${t('壓測貢獻','Stress')} ${nt(before.result.value)} → ${nt(b.result.value)}</p>`:''
 const caution=b.issues.some(i=>!['slack','proof'].includes(i))?t('內部條件待核。','Recheck internal limits. '):''
 const noApproval=t('試談假設，未核准','Simulation · No approval')
 return `<article class="final-sheet">
 <div class="fx-line"><small>PAUL’S TRADECRAFT　/　TRADE RADAR</small><small>THE FINAL DECISION　·　${left===right?right:left+' → '+right}</small></div>
 <h1>${t('最終主管決策簡報','Executive decision brief')}</h1>
 <h2>${esc(x.label)}${packet.market?'　 /　'+esc(packet.market):''}　·　${x.qty.toLocaleString('en-US')} ${t('件','units')}</h2>
 <div class="fx-band"><b>${headline(b.status,t)}</b><span>${t('選定方案','Selected')} ${right}　 ·　${noApproval}</span></div>
 <div class="fx-kpis">${[[t('試報總額','Order value'),cash(b.l.sales)],[t('首批支出','Lot spend'),cash(b.l.spend)],[t('資金缺口','Funding gap'),cash(b.l.bank)],[t('壓測貢獻','Stressed value'),nt(b.result.value)]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>
 <div class="fx-spread">
 <section><h3>01　${t('買方與供應條件','Buyer & supplier')}</h3>
 <p>${t('要求','Buyer')} · ${esc(x.spec||t('待核','To check'))}</p>
 <p>${t('工廠','Factory')} ${x.lane} · ${esc(x.offer||t('待核','To check'))}${b.order.spec?t('（原規格，提議變更）',' (change requested)'):''}</p>
 ${row(t('試報價 / 單價上限','Quote / cap'),money(Math.round(b.f.quote*100))+' / '+money(b.deal.terms.price))}
 ${row(t('備貨 / 餘貨占款','Lot / surplus cash'),Math.max(x.qty,b.order.moq)+' / '+cash(b.m.tied))}
 ${row(t('到貨 / 試談期限','Arrival / negotiated due'),'D'+b.m.arrival+' / D'+b.order.days)}</section>
 <section><h3>02　${t('談判歷程','Negotiation trail')}</h3>
 <p class="fx-trail">${trail(book.rows,b.i)}${group?' · '+t('工廠 ','Factory ')+tag(group.parent)+' + '+t('買方 ','Buyer ')+tag(group.partner):''}</p>
 ${row(t('最低量 × 廠價','MOQ × unit'),change(s=>s.order.moq+' × '+usd(s.order.unit)))}
 ${row(t('整批另費（含增額）','All extras incl. fee'),change(s=>usd(s.deal.terms.extra)))}
 ${row(t('買方預付','Buyer advance'),change(s=>s.f.deposit+'%'))}
 ${row(t('尾款讓價','Balance cut'),change(s=>s.fx.cut+'%'))}
 ${row(t('可用餘裕（天）','Usable buffer (days)'),change(s=>s.m.slack))}
 </section>
 <section><h3>03　${t('離港之前 · 資金','Before Sailing · Funding')}</h3>
 ${row(t('自有資金 / 年息','Own cash / APR'),cash(Math.round(b.f.cash*100))+' / '+b.f.apr+'%')}
 ${row(t('工廠訂金 / 帳期','Deposit / credit'),b.f.supplier+'% / '+b.f.credit+'d')}
 ${row(t('付廠款 / 收尾款','Pay / collect'),'D'+b.l.due+' / D'+b.l.collect)}
 ${row(t('最高缺口','Peak gap'),change(s=>cash(s.l.bank)))}
 ${row(t('借款天數 / 利息','Days drawn / interest'),b.l.days+' / '+cash(b.l.interest))}
 ${row(t('已扣息差額','After interest'),change(s=>usd(s.l.sales-s.l.spend-s.l.cut-s.l.interest)))}
 </section>
 <section><h3>04　${t('一碼之後 · 風險','After the Rate Decision · FX')}</h3>
 ${row(t('基準 → 壓測','USD/TWD'),b.fx.base+' → '+b.fx.rate)}
 ${row(t('未鎖應付 / 淨曝險','Open payable / net'),cash(Math.round(b.fx.floating*100))+' / '+cash(b.result.net))}
 ${row(t('壓測貢獻','Stressed value'),change(s=>nt(s.result.value)))}
 ${row(t('目標 / 差距','Target / delta'),nt(b.fx.target)+' / '+nt(b.result.value-b.fx.target))}
 ${row(t('最低售價 / 可讓上限','Floor / max cut'),(b.result.quote===null?'—':cash(b.result.quote))+' / '+(b.result.discount===null?'—':b.result.discount+'%'))}
 ${row(t('匯率界線','FX boundary'),bound(b))}
 </section></div>
 ${last}
 <div class="fx-decision"><h3>05　${t('五項查核','Five checks')}</h3><div class="fx-grade">${scorecard(b,t)}</div></div>
 <section class="fx-owner"><h3>06　${t('決策與交接','Decision & handoff')}</h3>
 <p>${caution}${packet.industry?esc(industrySummary(packet.industry,x,b.l.spend,t,b.m.arrival)):product} ${t('業務核對書面條件，財務確認資金與匯率，再送主管審議。','Sales verifies terms. Finance checks funding and FX before management review.')}</p>
 <p>${t('核准人','Approver')} ____________　　 ${t('下次追蹤','Follow-up')} ____________</p></section>
 <p class="fx-note">${sample?t('含示範輸入','Includes sample inputs'):t('自行試算','User assumptions')} · ${t('美元計價，台幣以 NT$ 標示。交期餘裕不足 3 天標為提醒。未計未列稅費、後續利息及餘貨轉售。貢獻非淨利。','USD unless marked NT$. Buffers under 3 days flagged. Unlisted taxes, later interest and resale excluded. Not net profit.')}</p>
 <footer>${motto(t)}</footer></article>`
}