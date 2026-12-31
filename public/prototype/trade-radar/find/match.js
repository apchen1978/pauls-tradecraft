import {nextMatch,trialOrder} from './guided-model.js?v=auto'
import {readLetter} from './letter.js?v=auto'
import {openChallenge} from './challenge.js?v=auto'
import {handover} from './triangle.js?v=auto'
import {esc} from '../lesson/desk.js?v=1'
import {compare,exercise,readNumber} from './match-model.js?v=auto'
import {examples} from './dna.js?v=auto'

export function matchDesk(form,t){
 const modal=document.createElement('dialog')
 modal.className='md'
 modal.setAttribute('aria-labelledby','md-title')
 document.body.append(modal)
 let quick={}
 const studio=handover(modal,t,()=>trial?industry:null)
 const one=s=>modal.querySelector(s)
 const usd=c=>c===null?'—':(c<0?'−':'')+'$'+(Math.abs(c)/100).toLocaleString('en-US',{maximumFractionDigits:2})
 const num=(n,s='')=>n===null?'—':n.toLocaleString('en-US')+s
 let industry=null
 let context,token,real,demo,trial,source,idx
 const blank=()=>({order:{spec:context.spec},bids:[{},{}]})
 const state=()=>trial?demo:real
 const custom=()=>idx===3
 const example=()=>custom()?trialOrder(context.spec,t):exercise(idx,t(true,false))
 const cols=['A','B']
 const line=(label,fn,style='')=>`<tr class="${style}"><th scope="row">${label}</th>${cols.map((k,i)=>`<td>${fn(i,k)}</td>`).join('')}</tr>`
 const input=(i,k,label,mode='numeric')=>{
   const x=i<0?state().order:state().bids[i]
   return `<input data-col="${i}" data-field="${k}" aria-label="${i<0?'':cols[i]+' · '}${label}" inputmode="${mode}" maxlength="${mode==='text'?120:14}" autocomplete="off" value="${esc(x[k]??'')}" placeholder="—">`
 }
 const parties=(i,list)=>{
   const curr=i<0?real.order:real.bids[i]
   const label=i<0?t('買家','Buyer'):t('工廠 ','Factory ')+cols[i]
   if(trial||!list.length)return label
   return `<select aria-label="${label}" data-party="${i}"><option value="">${label}</option>${list.map((row,j)=>`<option value="${j}" ${i>=0&&real.bids[1-i].party===String(j)?'disabled':''} ${curr.party===String(j)?'selected':''}>${esc(row[0])}</option>`).join('')}</select>`
 }
 function render(edit=false){
   const d=state()
   const who=trial&&!custom()?examples[idx].slice(0,2).map(v=>t(...v)).join(' → '):[form.product,form.market].join(' → ')
   const fields=[
    ['moq',t('最低起訂量','Minimum lot')],['unit',t('工廠單價','Unit cost'),'decimal'],
    ['extra',t('整批另付費用','Lot extras'),'decimal'],['make',t('備貨天數','Ready in days')],['transit',t('運輸天數','Transit days')]]
   modal.innerHTML=`<header><div class="md-bar"><small>TRADE RADAR　 /　 ${t('供需匹配','DEAL MATCH')}</small><button data-room-save>${t('儲存進度','Save draft')}</button><button data-close aria-label="${t('關閉','Close')}">×</button></div>
    <div class="md-bar"><h2 id="md-title">${esc(who)}</h2><div class="md-switch"><button data-tab="demo" aria-pressed="${trial}">${custom()?t('用本品試填','Try sample figures'):t('示範數字','Example')}</button><button data-tab="live" aria-pressed="${!trial}">${t('我的條件','My terms')}</button></div></div>
    <div class="md-demand"><div class="md-spec">${!trial&&source.buy.length?parties(-1,source.buy):''}<label><span>${t('要求規格','Required spec')}</span>${input(-1,'spec',t('要求規格','Required spec'),'text')}</label></div>
    ${[['qty',t('承購量','Firm units')],['price',t('買方單價上限','Buyer cap / unit'),'decimal'],['days',t('最晚到貨天數','Due in days')]].map(([k,l,m])=>`<label>${l}${input(-1,k,l,m)}</label>`).join('')}</div>
    <p>${trial?t('獨立示範 · 數字及查證狀態均為假設，成效未驗證。','Separate simulation · Assumed figures and checks. Outcomes unverified.'):t('首次指定保留輸入。更換或移除對象會清除相依條件。','First selection retains inputs. Changing or removing a party clears dependent terms.')}</p>
   </header>
   <div class="md-body">
    <div class="md-bar"><b>${t('一份報價就能試談','One quote is enough')}</b>${trial?'':`<button data-mail>${t('貼上詢價信或報價','Paste enquiry or quote')}</button>`}<button data-reset>↺ ${t('重設本頁籤','Reset this tab')}</button></div>
    <p class="md-unit">${t('美元 · 同一計量單位 · 自同一日起算，到同一收貨點','USD · Same sales unit, start date and delivery point')}</p>
    ${trial&&industry?`<p id="ii-origin">Industry Intelligence · ${esc(industry.risk)} · ${industry.decision?t('會議選案 ','Selected ')+industry.decision.choice+' → '+industry.decision.lane+' · D'+industry.decision.deadline+' · ':''} ${t('僅供試談，成本假設待核。修改後須重新試算。','Simulation only. Recheck assumptions after any edits.')}</p>`:''}
    <div id="md-assist"></div>
    <table><thead><tr><th scope="col">${t('供應方案','Offer')}</th>${cols.map((k,i)=>`<th scope="col">${parties(i,source.sell)}</th>`).join('')}</tr></thead><tbody id="md-results"></tbody></table>
    ${trial&&!industry?`<div class="md-try"><button data-try></button><span class="md-tip"></span></div>`:''}
    <details class="md-edit"  ${edit?'open':''}><summary>${t('調整兩廠報價、天數與查證狀態','Edit both quotes, lead times and evidence')}</summary>
     <p>${t('整批另付費用含運輸、測試及其他差額，只列未含在單價內的費用。確定為零才填 0。','Add freight, testing and other lot costs only if excluded from unit cost. Enter 0 only when confirmed.')}</p>
     <table><thead><tr><th></th><th>A</th><th>B</th></tr></thead><tbody>
     ${line(t('廠方規格','Offered spec'),i=>input(i,'offer',t('廠方規格','Offered spec'),'text'))}
     ${fields.map(([k,l,m])=>line(l,i=>input(i,k,l,m))).join('')}
     ${line(t('規格證據','Spec check'),(i,k)=>`<select aria-label="${k} · ${t('核對規格','Spec check')}" data-col="${i}" data-field="proof">${[['unknown',t('待查','Unknown')],['pass',t('已核符合','Checked')],['fail',t('不符','Mismatch')]].map(([v,l])=>`<option value="${v}" ${d.bids[i].proof===v?'selected':''}>${l}</option>`).join('')}</select>`)}
     ${line(t('報價口徑','Price basis'),i=>`<label><input type="checkbox" data-col="${i}" data-field="basis" ${d.bids[i].basis?'checked':''}> ${t('已對齊','Aligned')}</label>`)}
     </tbody></table>
     <p>${t('更改需求規格後，兩廠都要重核。請先確認幣別、單位、交貨點和費用範圍，再勾選已對齊。','Editing the specification clears both spec checks. Align currency, units, destination and included costs before checking the box.')}</p>
    </details>
    <section id="md-next" aria-live="polite"></section>
    <div class="challenge-entry"><small>CHALLENGE THE DEAL</small>
    <h3>${t('真的要做這麼多嗎？','Do we need the whole lot?')}</h3>
    <p>${t('拿你的報價，試改最低量、單價或付款時間。','Test lot size, unit price or payment timing on one quote.')}</p>
    ${cols.map((k,i)=>`<button data-compare="${i}">${t('挑戰工廠 ','Challenge ')}${k} →</button>`).join('')}
    <p id="ch-reason" role="status"></p></div>
    <section id="tri"></section>
    <details class="md-math"><summary>${t('這筆錢怎麼算？','How are the figures calculated?')}</summary><p>${t('若照最低量備貨，整批支出＝承購量與起訂量取大者 × 工廠單價 ＋ 整批另付費用。餘貨占款已含在支出內。收支差額以買方上限 × 承購量減整批支出，不計餘貨日後轉售，也未扣未列稅費與融資成本。到貨天數為備貨加運輸，未計額外延誤。','Spend = larger of firm units and minimum lot × unit cost, plus extras. Excess stock is included once. Balance uses the buyer cap on firm units only, less spend. Excludes resale, unlisted taxes and financing. Arrival adds production and transit, without contingency.')}</p></details>
    <footer>${t('未核准採購、報價或交期。換案前請先儲存草稿。','No approval to buy, quote or promise a date. Save the draft before switching deals.')}</footer>
   </div>`
   update()
   studio.mount(d,trial&&!custom()?['hotel','tea','bath'][idx]:'custom',trial&&!custom()?t(...examples[idx][0]):form.product,trial&&!custom()?t(...examples[idx][1]):form.market)
 }
 function update(){
   const {order,bids}=state()
   one('#ch-reason').textContent=''
   const progress=nextMatch({order,bids})
   const incomplete=progress.missing==='bid'?null:progress.missing
   const canAdvance=progress.step===3
   const jump=one('#md-assist')
   jump.innerHTML=incomplete||!canAdvance?`<button data-jump="need">${incomplete?({qty:t('補承購量','Add quantity'),spec:t('核對規格（限 160 字）','Check spec (160 characters max)'),price:t('補買方單價上限','Add buyer cap'),days:t('補到貨期限','Add deadline')})[incomplete]:t('補齊一份廠價與報價口徑','Complete one quote and align basis')} ↓</button>`:
     `<button data-jump="challenge">${t('試改一個條件','Test another route')} ↓</button><button data-jump="talk">${t('進入談判','Negotiate')} ↓</button>`
   jump.onclick=e=>{
     const target=e.target.dataset.jump
     if(!target)return
     const edit=one('.md-edit')
     if(!incomplete&&target==='need')edit.open=true
     const dest=target==='talk'?one('#tri'):target==='challenge'?one('.challenge-entry'):incomplete?one('[data-field="'+incomplete+'"]'):edit
     dest.scrollIntoView({block:'center'})
     if(!dest.matches('input'))dest.tabIndex=-1
     dest.focus({preventScroll:true})
   }
   const scores=bids.map(b=>compare(order,b))
   const warn=(s,bad)=>`<span class="${bad?'md-warn':''}">${s}</span>`
   const days=t(' 天','d')
   const status=s=>s.proof==='fail'?t('規格不符','Mismatch'):s.proof==='pass'?t('符合','Match'):t('待查','To check')
   one('#md-results').innerHTML=
    line(t('規格','Spec'),i=>warn(status(scores[i]),scores[i].proof==='fail')+(bids[i].offer?`<small>${esc(bids[i].offer)}</small>`:'')) +
    line(t('工廠單價','Unit cost'),i=>usd(readNumber(bids[i].unit,true))+`<small>MOQ ${num(readNumber(bids[i].moq))}</small>`)+
    line(t('餘貨占款','Excess'),i=>warn(usd(scores[i].tied),scores[i].over>0)+(scores[i].over>0?`<small>${t('多做 ','Extra ')}${num(scores[i].over)}</small>`:''))+
    line(t('整批支出','Lot spend'),i=>usd(scores[i].spend)+(scores[i].spend===null?'':`<small>${t('含另付 ','Incl. extras ')}${usd(readNumber(bids[i].extra,true,true))}</small>`))+
    line(t('收支差額¹','Balance¹'),i=>warn(usd(scores[i].delta),scores[i].delta<0),'md-money')+
    line(t('預計到貨','Arrival'),i=>{
     const s=scores[i]
     return warn(num(s.lead,days),s.slack<0)+(s.slack===null?'':`<small>${s.slack<0?t('晚 ','Late '):t('餘裕 ','Buffer ')}${num(Math.abs(s.slack),days)}</small>`)
    })
   if(trial&&one('[data-try]')){
     const tip=one('.md-tip')
     const button=one('[data-try]')
     if(custom()){
       const base=Number(order.days)===35
       button.textContent=base?t('試談 40 天','Try 40 days'):t('改回 35 天','Back to 35 days')
       tip.textContent=t('同一品名，數字為練習假設。比較 A 的餘貨與 B 的交期。','Practice figures for your product. Weigh A’s surplus against B’s delivery date.')
     }else if(idx===0){
       const b=scores[1]
       const original=exercise(0,t(true,false))
       if(Number(order.days)===42&&b.slack===0&&b.proof==='unknown'&&bids[1].offer===original.bids[1].offer&&order.spec===original.order.spec){
         button.dataset.report='yes'
         button.textContent=t('假設 B 補齊合格報告','Assume B supplies a passing report')+' →'
         tip.textContent=t('交期剛好趕上，還差同款洗後防水證明。','Delivery just fits. The wash test is still missing.')
       }else{
         delete button.dataset.report
         button.textContent=(Number(order.days)===42?t('改回 35 天','Back to 35 days'):t('試談到貨 42 天','Try delivery in 42 days'))+' →'
         tip.textContent=b.proof==='pass'?t('試算假設規格通過。別漏掉驗貨時間。','Spec assumed checked. Allow time for inspection.'):t('到貨日與洗後防水要分開核對。','Check delivery and waterproofing separately.')
       }
     }else if(idx===1){
       const low=Number(bids[0].moq)===800
       button.textContent=(low?t('改回 A 起訂量 1,000','Back to a 1,000 minimum'):t('試把 A 起訂量降到 800','Try an 800-unit minimum for A'))+' →'
       tip.textContent=bids[0].proof==='pass'?t('再確認分裝與包材費是否包含在內。','Verify packing costs are covered.'):t('少做不等於批次可追溯。','A smaller run still needs lot records.')
     }else{
       tip.textContent=t('再看哪一家留得出驗貨時間。','Check whether inspection time still fits.')
       button.textContent=(Number(order.days)===46?t('改回 50 天','Back to 50 days'):t('試把到貨限縮到 46 天','Try a 46-day deadline'))+' →'
     }
   }
   const actions={
    mismatch:t('規格不符，先換規格或另找工廠。','Spec mismatch. Revise the spec or source elsewhere.'),
    late:t('先談分批或改到貨日。','Negotiate a split shipment or a later arrival.'),
    short:t('買方上限仍不足，先重談成本。','Even the cap falls short. Revisit costs.'),
    stock:t('先談降低起訂量，確認誰承接餘貨。','Reduce the lot or agree who carries surplus.'),
    proof:t('補齊雙方規格，核對同款證據。','Check both specifications against evidence.'),
    basis:t('補齊金額、數量並對齊報價。','Check quantities, costs and price basis.'),
    timing:t('補齊備貨與運輸天數。','Check production and transit times.'),
    flat:t('差額為零，先查未列費用。','No cushion. Review omitted costs.')
   }
   const ready=scores.flatMap((s,i)=>s.issues.length?[]:[i])
   const head=ready.length===2?t('兩案都能續談，先比差額和交期餘裕。','Both merit discussion. Compare balance and buffer.'):ready.length?t('先跟工廠 '+cols[ready[0]]+' 續談','Follow up with factory '+cols[ready[0]]+' first'):t('兩案都還有條件要談','Both offers have open issues')
   one('#md-next').innerHTML=`<h3>${head}</h3>`+scores.map((s,i)=>`<p><b>${cols[i]}</b><span>${s.issues.map(k=>actions[k]).join(' ')||(s.slack===0?t('到貨零餘裕，先談驗貨緩衝，再確認交期。','No delivery buffer. Negotiate time for inspection first.'):t('目前條件可續談，仍需書面報價與交期確認。','Confirm pricing and delivery in writing.'))}</span></p>`).join('')+`<small>${t('¹ 以買方單價上限試算，差額不等於淨利。空白與無效數字不計。','¹ At the buyer cap, before unlisted costs. Not net profit. Blanks and invalid inputs stay unknown.')}</small>`
 }
 modal.addEventListener('input',e=>{
   const el=e.target,{field,col}=el.dataset
   if(!field)return
   if(trial&&industry){industry=null;one('#ii-origin')?.remove()}
   quick={};studio.clear();one('#tri-status').textContent='';one('#tri-result').hidden=true
   const d=state()
   const item=col==='-1'?d.order:d.bids[col]
   item[field]=el.type==='checkbox'?el.checked:el.value
   if(field==='offer'){
     item.proof='unknown'
     one('[data-field=proof][data-col="'+col+'"]').value='unknown'
   }
   if(field==='spec')for(const b of d.bids)b.proof='unknown'
   if(field==='spec')modal.querySelectorAll('[data-field=proof]').forEach(x=>x.value='unknown')
   if(el.tagName==='INPUT'&&el.inputMode!=='text'&&el.type!=='checkbox')
     el.setAttribute('aria-invalid',String(!!el.value&&readNumber(el.value,el.inputMode==='decimal',['make','transit','extra'].includes(field))===null))
   update()
 })
 modal.addEventListener('change',e=>{
   const i=e.target.dataset.party
   if(i===undefined)return
   const record=i==='-1'?real.order:real.bids[i]
   const previous=record.party||'', next=e.target.value
   if(previous===next)return
   if(previous&&next&&!confirm(i==='-1'?t('更換買家會清除本單數量、價格、交期、兩份廠價與後續試算。繼續？','Change buyer and clear order terms, both quotes and subsequent scenarios?'):t('更換工廠會清除該廠報價與後續試算。繼續？','Change factory and clear its offer and subsequent scenarios?'))){
     e.target.value=previous
     return
   }
   quick={};studio.clear()
   if(!previous){
     record.party=next
     // Keep unassigned inputs. A first association never implies evidence or a valid price basis.
     for(const bid of i==='-1'?real.bids:[record]){
       bid.basis=false
       if(bid.proof!=='fail')bid.proof='unknown'
     }
   }else if(i==='-1'){real=blank();real.order.party=next}
   else real.bids[i]={party:next}
   render(true)
   one('header p').textContent=previous?t('已清除原對象的相關條件，請重新核對。','Previous terms cleared. Check the new offer.'):t('已保留手填條件。請核對歸屬、規格及報價口徑。','Entries retained. Check the party, specification and price basis.')
   one('[data-party="'+i+'"]').focus()
 })
 modal.addEventListener('click',e=>{
   const btn=e.target.closest('button')
   if(!btn)return
   if(btn.hasAttribute('data-close'))return modal.close()
   if(btn.hasAttribute('data-mail')&&!trial){
     readLetter(t,(i,rows)=>{
       quick={};studio.clear()
       const target=i<0?real.order:real.bids[i]
       for(const row of rows)target[row.k]=row.value
       for(const bid of i<0?real.bids:[target]){
         bid.basis=false
         if(bid.proof!=='fail')bid.proof='unknown'
       }
       render(true)
       one('[data-col="'+i+'"][data-field="'+rows[0].k+'"]').focus()
     })
     return
   }
   if(btn.hasAttribute('data-compare')){
     const {order,bids}=state(),bid=bids[+btn.dataset.compare]
     const result=compare(order,bid)
     if(result.delta===null||result.slack===null){
       one('#ch-reason').textContent=t('先填數量、報價、另費與天數，再勾選報價已對齊。','Enter quantity, quote, extras and timing. Align the price basis first.')
       one('.md-edit').open=true
       return
     }
     const terms=Object.fromEntries(['unit','moq','extra','make','transit','price','days'].map(k=>[k,readNumber((k==='price'||k==='days'?order:bid)[k],['price','unit','extra'].includes(k),['extra','make','transit'].includes(k))]))
     const lane=cols[+btn.dataset.compare]
     if(trial&&industry?.decision&&lane!==industry.decision.lane){
       one('#ch-reason').textContent=t('先選會議指定的工廠。','Use the selected supplier first.');return
     }
     const kind=trial&&!custom()?['hotel','tea','bath'][idx]:'custom'
     openChallenge({packet:{ticket:{kind,proof:bid.proof||'unknown',qty:Number(order.qty),lane,spec:order.spec,offer:bid.offer,label:one('#md-title').textContent},market:'',industry:trial?industry:null,terms},t,store:quick[lane]??={}})
     return
   }
   if(btn.dataset.tab&&trial===(btn.dataset.tab==='demo'))return
   if(btn.hasAttribute('data-tab')&&studio.snapshot()&&!confirm(t('切換示範與自訂將清除本案 C 與財務結果。請先保存。要繼續嗎？','Switching modes clears C and finance. Save first. Continue?')))return
   if(btn.matches('[data-try],[data-tab],[data-reset]')){quick={};studio.clear()}
   if(btn.hasAttribute('data-try')){
     one('#tri-result').hidden=true;one('#tri-status').textContent=''
     if(btn.dataset.report){
       demo.bids[1].proof='pass'
       one('[data-field=proof][data-col="1"]').value='pass'
       update()
       one('#md-next').scrollIntoView({block:'nearest'})
       return
     }
     const field=one(!custom()&&idx===1?'[data-field=moq][data-col="0"]':'[data-field=days]')
     field.value=custom()?(Number(field.value)===35?40:35):Number(field.value)===[42,800,46][idx]?[35,1000,50][idx]:[42,800,46][idx]
     field.dispatchEvent(new Event('input',{bubbles:true}))
     one('#md-next').scrollIntoView({block:'nearest'})
     return
   }
   if(btn.dataset.tab){
     trial=btn.dataset.tab==='demo'
     render(!trial)
     one('[data-tab="'+btn.dataset.tab+'"]').focus()
   }
   if(btn.hasAttribute('data-reset')){
     if(trial){industry=null;demo=example()}
     else real=blank()
     render(!trial)
     one('[data-reset]').focus()
   }
 })
 function reconcile(leads){
   function locate(row,key){
     if(!row.party)return true
     const old=source[key][row.party]
     const idx=leads[key].findIndex(r=>JSON.stringify(r)===JSON.stringify(old))
     if(idx<0)return false
     row.party=String(idx)
     return true
   }
   if(!locate(real.order,'buy')){real=blank();quick={};studio.clear()}
   else real.bids.forEach((bid,i)=>{
     if(!locate(bid,'sell')){real.bids[i]={};quick={};studio.clear()}
   })
   source=leads
 }
 function setup(info,leads){
   context=info
   if(token!==info.id){
     quick={};studio.clear()
     industry=null;token=info.id;source=leads
     real=blank()
     idx=info.sample<0?3:info.sample
     trial=info.sample>=0&&(!info.choice||info.choice===[2,2,1][idx])&&!leads.buy.length&&!leads.sell.length
     demo=example()
   }else reconcile(leads)
 }
 function open(info,leads,resume=false){
   setup(info,leads)
   render(!trial)
   modal.showModal()
   modal.scrollTop=0
   if(resume&&studio.snapshot())one('#tri-finance').click()
 }
 open.snapshot=(id,leads)=>{
   if(token!==id)return null
   reconcile(leads)
   return {real,demo,trial,idx,industry,plan:studio.snapshot(),quick:Object.fromEntries(Object.entries(quick).filter(([,q])=>q.book).map(([k,q])=>[k,{book:q.book,inputs:q.inputs}]))}
 }
 open.restore=(info,leads,data)=>{
   industry=null;quick={};studio.clear();token=null
   if(!data)return
   setup(info,leads)
   ;({real,demo,trial,idx}=data)
   industry=data.industry||null
   quick=data.quick||{}
   studio.restore(data.plan)
 }
 return open
}
