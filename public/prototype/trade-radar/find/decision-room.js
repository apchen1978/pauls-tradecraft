import {esc} from '../lesson/desk.js?v=auto'
import {usd} from './industry-model.js?v=auto'
import {evaluateBoard,timeRule,reasons} from './decision-model.js?v=auto'

const names=t=>({A:t('原報價 A','Quote A'),B:t('原報價 B','Quote B'),C:t('加急','Express'),D:t('新提案','Requote')})
const field=(key,title,g)=>`<label>${title}<input inputmode="decimal" data-dr="${key}" maxlength="12" value="${esc(g[key])}" placeholder="—"></label>`
function graph(r,t){
 const end=Math.max(1,r.limit,r.base.d.days,...r.listed.map(row=>row.arrival))
 const point=d=>Math.max(0,Math.min(100,d*100/end))
 return `<div class="dr-chart"><div><b>${t('到貨日 × 首批支出','Arrival × lot spend')}</b><em>${t('最晚','Limit')} D${r.limit}</em></div>
 ${r.listed.map(o=>`<div class="dr-row ${o.eligible?'':'out'}"><b>${o.id}</b><svg viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="4" height="4" width="100" fill="#e6ede9"/><rect y="4" height="4" width="${point(o.arrival)}" fill="currentColor"/><path d="M${point(r.limit)} 0v12" stroke="#b45e32" stroke-width="1"/></svg><span>D${o.arrival}</span><strong>${usd(o.total)}</strong></div>`).join('')}
 </div>`
}
function objections(r,t){
 const {picked:p,routes,alt,other}=r
 if(!p)return t('三方暫緩。先向買方核對最晚到場日，再向兩廠索取書面排程。','Pause. Agree the latest arrival with the buyer and request both schedules.')
 const rival=Object.values(routes).filter(o=>o.id!==p.id&&o.eligible).sort((a,b)=>a.arrival-b.arrival||a.total-b.total)[0]
 if(!rival)return t('目前沒有第二個可行方案。請採購先補一份有日期的備援報價。','No eligible fallback. Ask purchasing for another dated offer.')
 const days=p.arrival-rival.arrival,cost=rival.total-p.total
 if(days>0&&cost>0)return t('品管追問財務：選 '+p.id+' 省 '+usd(cost)+'，卻比 '+rival.id+' 少 '+days+' 天。若要補印或重驗，省下的錢夠嗎？','Quality to finance · '+p.id+' saves '+usd(cost)+' but gives up '+days+'d versus '+rival.id+'. Would that cover a rework or retest?')
 if(days<0&&cost<0)return t('財務追問採購：選 '+p.id+' 比 '+rival.id+' 早 '+(-days)+' 天，多付 '+usd(-cost)+' 能避開哪筆損失？','Finance to purchasing · '+p.id+' arrives '+(-days)+'d earlier than '+rival.id+'. What loss would the '+usd(-cost)+' premium prevent?')
 if(days>=0&&cost<=0)return t('財務追問採購：'+rival.id+' 既不更慢也不更貴。選 '+p.id+' 的品質或供應依據是什麼？','Finance to purchasing · '+rival.id+' costs no more and arrives no later. What evidence favours '+p.id+'?')
 return t('採購追問品管：若選 '+p.id+'，哪一份同款驗收紀錄能讓我們放心？先拿文件，再回覆買方。','Purchasing to quality · Which acceptance record would support '+p.id+'? Check the evidence before replying.')
}
const fallback=(s,t)=>({
 pack:t('請 A 廠試做共用隔板，重報裝箱數、破損責任與運費。','Ask A to trial shared dividers. Requote packing, freight and replacement terms.'),
 assembly:t('改請當地團隊分區組裝，先取得含清運及二訪的整批報價。','Price a regional installation team, including waste removal and return visits.'),
 batch:t('共用空杯，分批貼標。先核對各香型投料底量，不自行合併批量。','Pool jars and label later. Confirm each minimum before changing run sizes.'),
 cost:t('詢問在地完工，分開取得材料、加工、運送與驗收的書面報價。','Explore local finishing. Request itemised production, freight and inspection terms.')
})[s.mode]

export function discussion(s,o,t){
 const g=s.board
 return `<div class="dr">
 <div class="dr-policy">
 <label><input type="checkbox" data-dr="hard" ${g.hard?'checked':''}>${t('到貨日不可延後','Firm deadline')}</label>
 ${field('buffer',t('預留驗收天數','Inspection days'),g)}
 <label><input type="checkbox" data-dr="proof" ${g.proof?'checked':''}>${t('必要文件未齊，停止交接','Required evidence missing · hold')}</label>
 </div>
 <div id="dr-voices" aria-live="polite"></div>
 <section class="dr-alt"><small>STRATEGY　/　03</small><h3>Find Another Way</h3>
 <p>${t('一次只改一家工廠，保留原始 A／B。留白代表待報價。','Test changes to one supplier. A and B stay intact. Blanks await a quote.')}</p>
 <div class="dr-line"><b>${t('替代方案以哪家為基準？','Base supplier for alternatives')}</b><select data-dr="lane" aria-label="A / B">${['A','B'].map(k=>`<option ${k===g.lane?'selected':''}>${k}</option>`).join('')}</select></div>
 <div class="ii-cols"><section><h3>C　${t('用多少錢買回幾天？','The value of time')}</h3>
 <div id="dr-time"></div><div class="dr-fields">${field('rush',t('加急費 USD','Extra USD'),g)}${field('save',t('運輸縮短天數','Days saved'),g)}</div>
 <div class="dr-buttons">${[0,50,-50].map(n=>`<button data-shift="${n}">${n===0?t('同價','Tie'):n>0?t('多付 $50','+$50'):t('少付 $50','−$50')}</button>`).join('')}</div>
 <p>${t('加急費另計一次。到場時效須取得承運商確認。','Rush fee counted once. Confirm delivery to the destination with the carrier.')}</p></section>
 <section><h3>D　${t('換個做法，重新詢價','Restructure the offer')}</h3>
 <p>${esc(o.alternative||fallback(s,t))}</p>
 <div class="dr-fields">${field('unit',t('新單價 USD','New unit USD'),g)}${field('fee',t('新整批另費 USD','Revised extras USD'),g)}${field('days',t('新備貨天數','Production days'),g)}</div>
 <p>${t('保留基準廠起訂量、運期與組裝假設。分批交貨須另核每批到貨日，不能用首批代表全單。','MOQ, transit and assembly stay fixed. Split deliveries require separate checks for each batch.')}</p></section></div>
 <details class="dr-ideas"><summary>${t('另一條路：先交一部分，行得通嗎？','Another route · Would a split delivery work?')}</summary>
 <p>${t('先請買方寫明第一批最低量與兩個驗收日，再分別取得快遞和常規運費。若整單必須同時到場，排除此案。分批案只供詢問，不能套用全單到貨日。','Get the minimum first delivery, two acceptance dates and separate freight quotes. Reject a split if everything must arrive together. Do not use first arrival for the full order.')}</p></details>
 <div id="dr-options"></div>
 <label>${t('選案理由','Decision rationale')}<select data-dr="reason">${Object.entries(reasons(t)).map(([k,v])=>`<option value="${k}" ${k===(g.reason||'auto')?'selected':''}>${v}</option>`).join('')}</select></label>
 <button id="dr-print">${t('列印決策會議摘要','Print decision memo')}</button>
 </section></div>`
}
export function refreshBoard(el,s,o,t){
 const g=s.board,r=evaluateBoard(s.mode,s.values,g)
 const put=(id,html)=>el.querySelector('#dr-'+id).innerHTML=html
 const ok=!!r?.picked?.eligible&&!s.block
 el.querySelector('#dr-print').disabled=!r
 if(!r){
   put('voices',t('先補完整報價及 驗收緩衝（0–365 天，不超過到貨期限）。','Complete both offers and enter 0–365 inspection days within the deadline.'))
   put('time','');put('options','');return
 }
 const {cheap,base,limit,budget,alt,routes,picked,best}=r
 const early=routes.A.arrival<=routes.B.arrival?'A':'B'
 const gain=routes.C?routes[r.other].total-routes.C.total:null
 const cost=usd(Math.abs(base.delta))
 const status=!ok?t('暫緩交接','On hold'):picked.slack<0?t('須重談日期','Reopen timing'):t('可試談，未核准','Practice only')
 const risk=routes[cheap].slack<0
 const rooms=[
 [t('採購主管','Procurement'),t('交期與供應','Supply'),
  t('我會先問 '+early+'，預計 D'+routes[early].arrival+' 到。','I would start with '+early+', due D'+routes[early].arrival+'. ')+(risk?t('最低成本案趕不上設定的期限。','The lowest quote misses the cutoff.'):t('先鎖定實際到貨日。','Confirm the delivery slot.'))],
 [t('財務主管','Finance'),t('成本與現金','Cost'),
  (base.delta?t('先別只看交期。'+cheap+' 原本省 '+cost+'。','Check the cost too. '+cheap+' saves '+cost+'. '):t('兩廠同價。','A and B are tied. '))+(gain===null?timeRule(r,g,t):t('加急後 C 比 '+r.other+(gain===0?' 同價。':gain>0?' 少付 '+usd(gain)+'。':' 多付 '+usd(-gain)+'。'),'With express, C '+(gain===0?'ties '+r.other:gain>0?'saves '+usd(gain)+' vs '+r.other:'costs '+usd(-gain)+' more than '+r.other)+'.'))],
 [t('品管主管','Quality'),t('驗收與放行','Acceptance'),
  g.proof?t('我不同意放行。先補必要文件。','Hold release until the required documents arrive.'):picked?t('即使成本合適，'+picked.id+' 在預留 '+g.buffer+' 天驗收後，'+(picked.slack<0?'仍晚 '+(-picked.slack):'只剩 '+picked.slack)+' 天。','Even if cost works, '+picked.id+' has '+picked.slack+'d of slack after allowing '+g.buffer+'d for inspection.'):t('目前沒有可採用的排程。請先重談條件。','Reopen terms. No workable schedule selected.')]
 ]
 put('voices',`<div class="dr-summary"><div class="dr-head"><small>DECISION ROOM　/　${t('條件模擬','SIMULATION')}</small><h3>${status}${picked?'　·　'+picked.id:''}</h3>
 <p>${t('原最低成本案 ','Lowest base cost ')}${base.delta?cheap:'A = B'} · ${t('原到貨期限','Due')} D${base.d.days} · ${g.hard?t('硬性','Firm'):t('可協商','Flexible')}</p>
 <b>${t('優先查證 ','Check first ')}${best?.id||'—'} · ${t('先看限制，再比支出，同價選較早到。','Apply constraints, then cost, then earlier delivery.')}</b></div>${graph(r,t)}</div>
 <div class="dr-line"><h3>${t('三位主管，三種立場','Three voices at the table')}</h3><small>${t('同一情境模擬，非三份獨立意見','ONE SIMULATION · NOT INDEPENDENT REVIEWS')}</small></div>
 <div class="dr-roles">${rooms.map(([name,topic,text],i)=>`<section><div class="dr-person"><i class="dr-face dr-face-${i}" aria-hidden="true"></i><div><small>${topic}</small><h3>${name}</h3></div></div>
 <p>${text}</p><div>${esc(o[['procurement','finance','quality'][i]])}</div></section>`).join('')}</div>
 <div class="dr-cross"><b>${t('第二輪 · 交叉質疑','ROUND TWO · CHALLENGE')}</b><span>${esc(objections(r,t))}</span></div>
 <p class="dr-source">${s.imported&&!o.manual?t('追問來自貼回的 AI 研究，仍待核實。','Questions from imported AI research · not verified.'):t('模擬對話依本次數字重算。想補充反對意見，可在下方交給自己的 AI。','Scripted dialogue follows the figures. Ask your AI for a second opinion below.')}</p>`)
 put('time',esc(timeRule(r,g,t)))
 for(const b of el.querySelectorAll('[data-shift]'))b.disabled=budget+100*Number(b.dataset.shift)<0
 put('options',`<div class="dr-grid">${Object.entries(names(t)).map(([k,name])=>{
   const row=routes[k]
   return `<button data-route="${k}" aria-pressed="${picked?.id===k}" ${row?'':'disabled'}><b>${k} · ${name}</b>
   <strong>${row?usd(row.total):'—'}</strong><span>${row?'D'+row.arrival+' · '+(row.slack<0?t('晚 ','Late ')+(-row.slack)+'d':t('餘 ','Spare ')+row.slack+'d'):t('待補有效數字','Complete inputs')}</span></button>`
 }).join('')}</div><p>${t('選一案帶回對應工廠。C、D 為會議假設，會取代該廠試算欄位，並保留原始總額以供對照。','Choose a route. C and D are scenarios replacing the selected supplier’s trial terms. Original totals stay available for review.')}</p>`)
}

function routesLine(r,g,t){
 const c=r.routes.C,d=r.routes.D
 return [c?'C · '+t('加急費 ','Express ')+usd(Math.round(g.rush*100))+t('，縮短 ',' · saved ')+g.save+'d':'',d?'D · '+t('單價 ','Unit ')+usd(Math.round(g.unit*100))+t('，另費 ',' · extras ')+usd(d.outside):''].filter(Boolean).join('　/　')
}
export function printMemo(el,s,o,t){
 const r=evaluateBoard(s.mode,s.values,s.board)
 if(!r)return
 const g=s.board,p=r.picked
 const paper=document.createElement('article')
 paper.id='dr-memo'
 const status=s.block||!p?.eligible?t('暫緩','Hold'):p.slack<0?t('重談交期','Reopen delivery'):t('有條件試談','Conditional rehearsal')
 paper.innerHTML=`<div class="dr-cap"><small>PAUL’S TRADECRAFT　 /　 TRADE RADAR</small><h1>The Decision Room</h1>
 <p>${esc(s.product)} · ${esc(s.market)} · ${r.base.d.qty} ${t('件','units')}</p><b>${status}　 /　 ${p?.id||'—'}　 ·　 ${reasons(t)[g.reason||'auto']}</b></div>
 <h3>01　${t('首批支出與到貨','Lot spend & delivery')}</h3>
 <p>${t('到貨期限','Due')} D${r.base.d.days}　 ·　${t('預留驗收','Inspection')} ${g.buffer}d　 ·　${g.hard?t('硬性期限','Firm'):t('期限可議','Flexible')}　 ·　${timeRule(r,g,t)}</p>
 <table><thead><tr>${[t('方案','Route'),t('備貨','Units'),t('支出','Cost'),t('到貨','ETA'),t('餘裕','Slack'),t('條件','Status')].map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>
 ${Object.keys(names(t)).map(k=>{const v=r.routes[k];return `<tr><td>${k}　${names(t)[k]}${k==='C'||k==='D'?' / '+r.alt:''}</td>${v?`<td>${v.units}</td><td>${usd(v.total)}</td><td>D${v.arrival}</td><td>${v.slack}d</td><td>${s.block||!v.eligible?t('暫緩','Hold'):v.slack<0?t('重談','Reopen'):t('待核','Open')}</td>`:`<td colspan="5">${t('待詢價','Awaiting quote')}</td>`}</tr>`}).join('')}</tbody></table>
 <p>${routesLine(r,g,t)}</p>
 <h3>02　${t('三方意見 · 同一情境模擬','Three perspectives · One simulation')}</h3>
 ${[...el.querySelectorAll('.dr-person')].map(a=>`<p><b>${esc(a.querySelector('h3').textContent)}</b>　${esc(a.nextElementSibling.textContent)}</p>`).join('')}
 <p class="dr-objection">${esc(objections(r,t))}</p>
 <h3>03　${t('改判依據與責任','Evidence & ownership')}</h3>
 <p>${esc(o.risk)} · ${esc(o.evidence)}</p><p>${esc(o.question)}</p>
 <p>${g.proof?t('缺必要文件。','Required evidence missing. '):''}${t('採購確認到場日，財務複核另費，品管確認樣品後送主管審議。','Purchasing checks arrival, finance reviews fees and QA checks samples before review.')}</p>
 <p>${t('核准人','Approver')} ___________　　 ${t('追蹤日','Follow-up')} ___________</p>
 <footer>${t('示範試算 · 未核准。未列稅費、融資與匯率風險另核。','Simulation · Not approved. Check taxes, funding and FX separately.')}<br>${t('最好的交易方案，可能是你還沒有想到的那一個。',"The best deal may be the one you haven't thought of yet.")}</footer>`
 document.getElementById('dr-memo')?.remove()
 document.body.append(paper)
 window.addEventListener('afterprint',()=>paper.remove(),{once:true})
 window.print()
}