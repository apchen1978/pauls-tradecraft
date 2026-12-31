import {counterLab} from './counter-lab.js?v=auto'
import {alternatives} from './challenge-model.js?v=auto'
import {usd} from './triangle-model.js?v=auto'
import {esc} from '../lesson/desk.js?v=1'

const text={
 base:['原條件','Original terms'],advance:['提高買方預付','Raise the advance'],
 lot:['只做承購量','Match the lot'],premium:['單價換起訂量','Trade price for MOQ'],
 credit:['延後付工廠尾款','Request supplier credit']
}
const ask={
 advance:['先問預付需要哪些驗貨或退款保障。','What inspection or refund protection would justify an advance?'],
 lot:['原價能否拆批生產？別只把餘貨改放工廠。','Can we split production at the same price without committing to unused stock?'],
 premium:['請工廠按實際數量重報，列清換線費與補貨價。','Request a short-run quote with setup fees and repeat pricing.'],
 credit:['財務是否接受收款後一天付清？晚收款仍有風險。','Will finance allow settlement a day after collection? Late receipts remain a risk.']
}
export function openChallenge({packet,t,values,choose,select,choice,price,store={}}){
 const {ticket,terms}=packet
 const el=document.createElement('dialog')
 el.className='r63 challenge63'
 el.setAttribute('aria-labelledby','challenge-title')
 document.body.append(el)
 const find=s=>el.querySelector(s)
 const own=!values
 const field=(k,label,v)=>`<label>${label}<input inputmode="decimal" maxlength="14" data-test-term="${k}" value="${esc(v??store.inputs?.[k]??'')}" placeholder="${t('待填','Unknown')}"></label>`
 const excess=Math.max(0,terms.moq-ticket.qty)
 const label=k=>t(...text[k])
 el.innerHTML=`<header><div><small>TRADE RADAR　/　${ticket.lane} ${own?'':'→ C'}　·　USD</small><button id="ch-close">${t('關閉','Close')} ×</button></div>
 <h2 id="challenge-title">Challenge the Deal</h2>
 <p>${excess?t('多做 '+excess+' 件，值得換這個單價嗎？','Is a lower price worth '+excess+' extra units?'):t('一定要向買家多收訂金嗎？','Is a larger advance the only way?')}</p>
 <div class="ch-summary">${esc(ticket.label)}　 /　 ${t('承購','Firm')} ${ticket.qty}　·　MOQ ${terms.moq}　·　${usd(terms.unit)}</div></header>
 <div class="ch-content">
 ${own?`<p>${t('先填四項。快速比較假設先收預付、出貨付清工廠與另費、到貨收尾款。','Enter four inputs. Assume advance first, supplier and extras on dispatch, collection on arrival.')}</p>
 <div class="ch-fields">${field('quote',t('試報價，上限 ','Quote up to ')+usd(terms.price))}${field('cash',t('可用資金','Own cash'))}${field('deposit',t('預付 %','Advance %'))}${field('apr',t('借款年利率 %','APR %'))}</div>`:
 `<p>${t('沿用《離港之前》的付款日與報價。只改表列條件，先看美元資金壓力。','Using your funding calendar and quote. Only the stated terms change.')}</p>`}
 ${excess?`<div class="ch-premium">${field('premium',t('改做 '+ticket.qty+' 件，工廠改報多少？','Revised factory price for '+ticket.qty+' units'),price)}
 <span>${t('自行輸入假設單價，留白就不列此方案。','Enter a trial price or leave this option out.')}</span></div>`:''}
 <section id="ch-body" aria-live="polite"></section>
 <p class="ch-note">${t('模擬比較，未取得對方同意。差額已扣估計利息，不含匯率、尾款折讓、未列稅費或餘貨轉售。','Illustration only. Balance includes estimated interest, before FX, balance discount, unlisted tax or resale.')}</p>
 </div>`
 const percent=n=>n===null?t('無解','Not feasible'):n+'%'
 let picked=choice||''
 function update(){
   const raw=Object.fromEntries([...el.querySelectorAll('input')].map(e=>[e.dataset.testTerm,e.value]))
   const result=alternatives(packet,values||{...raw,supplier:0,credit:0,collection:0},raw.premium)
   const wrap=find('#ch-body')
   if(!result){wrap.textContent=t('請確認單價、資金、預付與利率。未知不可當成 0。','Check the quote, cash, advance and rate. A blank is unknown.');return}
   const {base,rows,breakEven}=result
   const chosen=rows.find(row=>row.code===picked)
   const detail=r=>r.code==='credit'?t('出貨後 ','After dispatch · ')+r.credit+t(' 天','d'):
     r.code==='advance'?percent(r.deposit):usd(r.unit)+' × '+Math.max(r.moq,ticket.qty)
   const card=r=>`<button class="ch-row" data-option="${r.code}" aria-pressed="${r.code===picked}" ${r===base?'disabled':''}>
     <span><b>${label(r.code)}</b><small>${detail(r)}</small></span>
     <span>${usd(r.bank)}</span><span>${percent(r.min)}</span><span>${usd(r.contribution)}</span></button>`
   wrap.innerHTML=`${own&&store.book?'<button id="ch-history">'+t('查看已存版本','View saved versions')+'</button>':''}<div class="ch-row headings"><span>${t('選一條路','Select a route')}</span><span>${t('缺口','Gap')}</span><span>${t('免借預付','Min. adv.')}</span><span>${t('收支差額','Balance')}</span></div>
     ${[base,...rows].map(card).join('')}
     ${excess?`<p class="ch-learn">${t('若只做承購量，廠價每件到 ','For the exact lot, up to ')}<b>${usd(breakEven)}</b>${t('，整批貨款仍不高於原案。另費不變，未計日後補貨。',' per unit keeps goods spend within the original lot. Extras unchanged, reorders excluded.')}</p>`:''}
     ${chosen?`<div class="ch-insight"><small>${label(chosen.code)}</small><h3>${t('資金缺口 ','Funding gap ')}${usd(base.bank)} → ${usd(chosen.bank)}</h3>
     ${base.spend!==chosen.spend?`<p>${t('首批支出 ','Lot spend ')}${usd(base.spend)} → ${usd(chosen.spend)}　·　${base.spend>=chosen.spend?t('減少 ','Less '):t('增加 ','More ')}${usd(Math.abs(base.spend-chosen.spend))}</p>`:''}
     <p>${t('餘貨占款 ','Stock ')}${usd(base.tied)} → ${usd(chosen.tied)}　·　${t('利息 ','Interest ')}${usd(chosen.interest)}</p>
     <p>${t(...ask[chosen.code])}</p>

     <button id="ch-lab">${picked==='advance'?t('帶到買家桌','To buyer table'):t('帶到工廠桌','To factory table')} ↗</button>
     ${select?`<button id="ch-save">${t('列入主管簡報 · 不改原案','Note in brief · Keep base terms')}</button>`:''}
     ${choose&&['advance','credit'].includes(picked)?`<button id="ch-negotiate">${t('準備回談','Prepare to negotiate')} →</button>`:''}
     </div>`:`<p>${rows.length?t('點一個替代條件，看看哪一方要讓步。','Choose a route to see who needs to move.'):t('數量與付款時點已無上述缺口可調。先查規格與交期。','No additional lot or payment lever here. Check spec and delivery.')}</p>`}`
   if(find('#ch-history'))find('#ch-history').onclick=()=>{
     const original=alternatives(packet,{...store.inputs,supplier:0,credit:0,collection:0})
     if(!original)return
     el.close();counterLab({packet,values:original.input,t,store})
   }
   if(find('#ch-lab'))find('#ch-lab').onclick=()=>{
     if(own){
       const inputs=Object.fromEntries(['quote','cash','deposit','apr'].map(k=>[k,String(result.input[k])]))
       if(store.book&&Object.keys(inputs).some(k=>Number(inputs[k])!==Number(store.inputs[k]))){
         if(!confirm(t('快速試算基準已改。要以新條件重新建立版本嗎？','Quick assumptions changed. Start a new history?')))return
         store.book=null
       }
       store.inputs=inputs
     }
     el.close()
     counterLab({packet,values:result.input,t,selected:chosen,store})
   }
   if(find('#ch-save'))find('#ch-save').onclick=()=>{select({code:picked,price:raw.premium||''});el.close()}
   if(find('#ch-negotiate'))find('#ch-negotiate').onclick=()=>{el.close();choose(picked==='advance'?'deposit':'credit',picked==='advance'?chosen.deposit:chosen.credit)}
 }
 el.addEventListener('click',e=>{
   const row=e.target.closest('[data-option]')
   if(!row||row.disabled)return
   picked=row.dataset.option;update()
   find('[data-option="'+picked+'"]').focus({preventScroll:true})
   find('.ch-insight').scrollIntoView({block:'nearest'})
 })
 find('#ch-close').onclick=()=>el.close()
 el.oninput=()=>{if(find('[data-test-term=premium]')?.value)picked='premium';update()}
 el.onclose=()=>el.remove()
 update();el.showModal()
}
export function compareNote(packet,f,choice,t){
 if(!choice)return ''
 const result=alternatives(packet,f,choice.price)
 const row=result?.rows.find(r=>r.code===choice.code)
 if(!row)return ''
 const term=row.code==='advance'?row.deposit+'%':row.code==='credit'?'D+'+row.credit:usd(row.unit)+' × '+row.moq
 const change=row.spend!==result.base.spend?t('首批支出 ','Spend ')+usd(result.base.spend)+' → '+usd(row.spend):t('資金缺口 ','Gap ')+usd(result.base.bank)+' → '+usd(row.bank)
 return t('待談備案','Alternative')+' · '+t(...text[row.code])+' '+term+' · '+change+' · '+t('未套用','Not applied')
}