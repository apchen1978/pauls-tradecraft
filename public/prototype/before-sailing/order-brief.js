import {summary as industrySummary} from '../trade-radar/find/industry-model.js?v=auto'
import {deadlineBreach,effectiveDeadline} from '../trade-radar/find/decision-model.js?v=auto'
import {esc} from '../trade-radar/lesson/desk.js?v=auto'
import {usd,calc,decimal,fieldNames} from '../trade-radar/find/triangle-model.js?v=auto'

export function brief({ticket:x,terms:c,market,industry},{f,fx,result:r},t,{demo,edited,previous,alternative}){
 const {l}=r,orig=x.base,arrival=calc(x.qty,{...c,days:effectiveDeadline(industry?.decision,c.days)})
 const nt=n=>(n<0?'−':'')+'NT$'+Math.abs(n).toLocaleString('en-US')
 const proof=x.proof==='pass'?t('本案標記符合','Marked as matching'):x.proof==='fail'?t('規格不符','Specification mismatch'):t('同款證據待核','Evidence pending')
 const flags=[]
 if(x.proof!=='pass')flags.push(proof)
 if(arrival.slack<=0)flags.push(arrival.slack<0?t('到貨晚 '+(-arrival.slack)+' 天',-arrival.slack+' days late'):t('交期零緩衝','Zero delivery buffer'))
 if(arrival.tied)flags.push(t('餘貨占款 ','Surplus stock ')+usd(arrival.tied))
 if(l.residual)flags.push(t('末筆收款後仍不足 ','Residual deficit ')+usd(l.residual))
 if(l.bank)flags.push(t('融資額度待核','Funding limit unverified'))
 if(r.value<fx.target)flags.push(t('低於目標 ','Below target by ')+nt(fx.target-r.value))
 const hold=deadlineBreach(industry?.decision,arrival.arrival)||x.proof==='fail'||r.value<fx.target||l.residual>0||arrival.slack<0
 const heading=hold?t('暫緩，重談條件','Hold · renegotiate'):flags.length?t('有條件續談','Conditional · keep talking'):t('送主管審議','Refer for review')
 const ask={
   hotel:t('索取同款洗後防水報告，另留驗貨時間。','Obtain a wash test on this model and allow time for inspection.'),
   tea:t('核對分裝批號、印刷包材餘量與取消責任。','Check packing lots, unused film and cancellation liability.'),
   bath:t('比對標籤成分、紗線來源和洗後克重。','Verify the label, yarn source and washed weight.'),
   custom:t('以同一版規格和驗收標準核對工廠書面報價。','Match the written quote to the current specification and acceptance criteria.')
 }[x.kind]
 const cell=(k,v)=>`<div><small>${k}</small><strong>${v}</strong></div>`
 const line=(k,v)=>`<div class="fd-row"><span>${k}</span><b>${v}</b></div>`
 const revision=previous?({deposit:t('買方預付','Buyer advance'),credit:t('工廠帳期','Supplier credit'),cut:t('尾款讓價','Balance discount')})[previous.key]:''
 const mark=previous?.key==='credit'?t(' 天','d'):'%'
 return `<div class="fd-top fd-actions">${t('一頁摘要 · 列印請選 A4、關閉瀏覽器頁首頁尾。','One page · Print A4 without browser headers and footers.')}<button id="fd-print" class="fd-go">${t('列印 / 存成 PDF','Print / Save PDF')}</button></div>
 <article class="fd-sheet">
 <div class="fd-top"><small>PAUL’S TRADECRAFT　 /　 TRADE RADAR</small><small>06　/　06</small></div>
 <h1>${t('主管決策簡報','Executive Decision Brief')}</h1>
 <h2>${esc(x.label)}　/　${esc(market)}</h2>
 <div class="fd-rule"><b>${heading}</b><span>${t('模擬提案 · 未核准','Simulation · Not approved')}</span></div>
 <div class="fd-matrix">${cell(t('試報金額','Sales at quote'),usd(l.sales))}${cell(t('整批支出','Full lot spend'),usd(l.spend))}${cell(t('最高資金缺口','Peak gap'),usd(l.bank))}${cell(t('壓測貢獻','Stress contribution'),nt(r.value))}</div>
 <div class="fd-pair">
 <section><h3>01　${t('買方與供應能力','Buyer & supplier')}</h3>
 <p>${t('買方要求','Buyer')} · ${esc(x.spec)}</p><p>${t('工廠','Factory')} ${x.lane} · ${esc(x.offer)}</p>
 ${line(t('承購量 / 備貨量','Order / lot'),x.qty+' / '+Math.max(x.qty,c.moq))}
 ${line(t('規格狀態','Spec review'),proof)}
 ${line(t('到貨日 / 餘裕（天）','Arrival / buffer (days)'),'D'+arrival.arrival+' / '+arrival.slack)}
 ${line(t('餘貨占款（已含）','Excess stock incl.'),usd(arrival.tied))}
 </section>
 <section><h3>02　${t('談判結果','Negotiated scenario')}　${x.lane} → C</h3>
 ${['price','unit','moq','extra','make','transit','days'].map(k=>line(t(...fieldNames[k]),decimal(k,orig[k])+' → '+decimal(k,c[k]))).join('')}
 </section>
 <section><h3>03　${t('離港之前 · 資金','Before Sailing · Funding')}</h3>
 ${line(t('試報價 / 自有資金','Quote / cash'),'US$'+f.quote.toFixed(2)+' / '+usd(Math.round(f.cash*100)))}
 ${line(t('預收 / 工廠訂金','Advances in / out'),f.deposit+'% / '+f.supplier+'%')}
 ${line(t('付廠尾款','Factory balance'),'D'+l.due+' · '+usd(l.payable))}
 ${line(t('收買方尾款','Net receipt'),'D'+l.collect+' · '+usd(l.open-l.cut))}
 ${line(t('峰值墊款','Peak need'),usd(l.peak))}
 ${line(t('年利率 / 借款天數','APR / days'),f.apr+'% / '+l.days)}
 ${line(t('利息（簡單日息）','Interest · ACT/365'),usd(l.interest))}
 </section>
 <section><h3>04　${t('一碼之後 · 貢獻','After the Rate Decision')}</h3>
 ${line(t('基準 → 壓測匯率','USD/TWD'),fx.base+' → '+fx.rate)}
 ${line(t('未鎖匯應付 / 尾款讓價','Open payable / cut'),usd(Math.round(fx.floating*100))+' / '+fx.cut+'%')}
 ${line(t('淨美元曝險','Net exposure'),usd(r.net))}
 ${line(t('基準貢獻 → 壓測','Base → stress'),nt(r.funded)+' → '+nt(r.value))}
 ${line(t('目標 / 最低單價','Target / price floor'),nt(fx.target)+' / '+(r.quote===null?t('超上限','Above cap'):usd(r.quote)))}
 ${line(t('可讓上限 / 匯率界線','Max cut / FX limit'),(r.discount===null?'—':r.discount+'%')+' / '+(r.bound===null?'—':(r.net<0?'≤':'≥')+r.bound.toFixed(4)))}
 </section>
 </div>
 ${previous?`<p class="fd-revision">${t('回談試算','Trial revision')} · ${revision} ${esc(previous.from)}${mark} → ${previous.to}${mark} · ${t('資金缺口','Funding gap')} ${usd(previous.bank)} → ${usd(l.bank)}${previous.value!=null?' · '+nt(previous.value)+' → '+nt(r.value):''}</p>`:''}
 ${alternative?`<p class="fd-revision">${esc(alternative)}</p>`:''}
 <section class="fd-verdict"><h3>05　${t('待決事項','Decision required')}</h3>
 <b>${flags.join(' · ')||t('條件仍須書面核對。','Written checks still required.')}</b>
 <p>${t('業務','Sales')} · ${ask} ${t('財務核對額度與匯率，主管決定是否承接。','Finance checks funding and FX. Management decides whether to proceed.')}</p>
 <p>${t('核准人','Approver')} ____________　 ${t('下次追蹤','Follow-up')} ____________</p></section>
 ${industry?`<p class="ii-trace">${esc(industrySummary(industry,x,l.spend,t,arrival.arrival))}</p>`:''}
 <p class="fd-disclose">${demo?t('含示範假設','Includes sample inputs'):t('使用者試算','User assumptions')}${edited?t(' · 已調整',' · Edited'):''} · ${t('規格沿用原案。美元計價，台幣以 NT$ 標示。未列稅費、後續利息及餘貨轉售不計。貢獻非淨利。','Spec status carried over. USD unless marked NT$. Excludes unlisted taxes, later interest and resale. Contribution is not net profit.')}</p>
 <footer>${t('找到買家只是開始。判斷哪一筆生意值得投入資金，才是真正的功夫。','Finding a buyer is only the beginning. Knowing which deal deserves your capital is the real craft.')}</footer>
 </article>`
}