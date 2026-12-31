import {effectiveDeadline} from './decision-model.js?v=auto'
import {amounts,calc,decimal,fields,fieldNames,parse,readTicket,risks,usd} from './triangle-model.js?v=auto'
import {esc} from '../lesson/desk.js?v=1'

const local=location.origin==='http://127.0.0.1:48941'
const origin=local?'http://127.0.0.1:48942':'https://apchen1978.github.io'
export function handover(dialog,t,industry=()=>null){
 const el=document.createElement('dialog')
 el.className='handover'
 document.body.append(el)
 const get=s=>el.querySelector(s)
 let stop=()=>{},pending,saved,desk,market,displayLang
 function resetFinance(){
   desk?.dispose();desk=null
   const next=dialog.querySelector('#tri-finance')
   if(next)next.hidden=true
 }
 async function finance(){
   const current=saved
   if(!current)return
   try{
     const {workspace}=await import('../../before-sailing/finance-desk.js?v=auto')
     if(current!==saved||!dialog.open)return
     if(!desk)desk=workspace({...current,industry:industry()},t(true,false),origin,current.finance)
     desk.open()
   }catch{dialog.querySelector('#tri-status').textContent=t('載入失敗，請再試一次。','Could not load. Please retry.')}
 }
 function cancel(){stop();pending=null}
 window.addEventListener('pagehide',cancel)
 dialog.addEventListener('close',cancel)
 function show(packet,notify){
   const {qty,base,lane,label,spec,offer}=packet
   const preview=()=>{
     el.innerHTML=`<small>WELL SAID　 /　 ${t('交接預覽','REVIEW')}</small>
     <h2>${t('只帶工廠 ','Take factory ')}${lane}${t(' 到談判室',' to the studio')}</h2>
     <label>${t('品名或代號','Product or alias')}<input maxlength="80" id="tri-label" value="${esc(label)}"></label>
     <label>${t('需求規格','Requirement')}<input maxlength="160" id="tri-spec" value="${esc(spec)}"></label>
     <label>${t('廠方規格','Factory spec')}<input maxlength="160" id="tri-offer" value="${esc(offer)}"></label>
     <p>${t('承購量','Units')} ${qty} · ${t('規格核對','Spec')}: ${packet.proof==='pass'?t('符合','Match'):packet.proof==='fail'?t('不符','Mismatch'):t('待查','Pending')}</p>
     <p>${fields.map(k=>t(...fieldNames[k])+' '+decimal(k,base[k])).join(' · ')}</p>
     <p>${t('以上美元條件交給新分頁的私人試算。兩桌分開練習，不帶公司、其他報價或金鑰。請刪除機密並保留原分頁。','Send these USD terms to a private worksheet in a new tab. Separate conversations. No company fields, competing offers or keys. Remove secrets and keep this tab open.')}</p>
     ${industry()?.question?`<div class="ii-question"><b>${t('試談第一問 · 不自動傳送','Suggested question · Not sent')}</b><p>${esc(industry().question)}</p></div>`:''}
     <p id="tri-msg"  role="alert"></p><button id="tri-start">${t('確認，進 Well Said','Open Well Said')} ↗</button> <button id="tri-back">${t('取消','Cancel')}</button>`
     get('#tri-back').onclick=()=>el.close()
     get('#tri-start').onclick=()=>{
       const next=readTicket({...packet,label:get('#tri-label').value,spec:get('#tri-spec').value,offer:get('#tri-offer').value})
       if(!next){get('#tri-msg').textContent=t('請檢查品名與兩欄規格。','Check the product and both specifications.');return}
       if(next.spec!==packet.spec||next.offer!==packet.offer)next.proof='unknown'
       el.close()
       launch(next,notify)
     }
   }
   preview()
   el.showModal()
 }
 function launch(ticket,notify){
   cancel()
   const popup=window.open(origin+(local?'':'/well-said/codex')+'/triangle.html?lang='+t('zh','en'),'_blank')
   if(!popup){notify(t('請允許開啟新分頁。','Allow the new tab to open.'));return}
   let port
   const lost=()=>{stop();notify(t('連線已結束，請重新交接。','Session closed. Reopen the studio.'))}
   const deadline=setTimeout(lost,20000),monitor=setInterval(()=>{if(popup.closed)lost()},1500)
   stop=()=>{
     clearInterval(monitor);clearTimeout(deadline);window.removeEventListener('message',start)
     port?.postMessage({type:'cancel'});port?.close();stop=()=>{}
   }
   function start(e){
     if(e.source!==popup||e.origin!==origin||e.data?.type!=='triangle:ready'||e.data.v!==1||port)return
     const channel=new MessageChannel()
     port=channel.port1
     clearTimeout(deadline)
     popup.postMessage({type:'triangle:start',v:1,ticket},origin,[channel.port2])
     port.onmessage=({data})=>{
       if(data?.type!=='proposal'||data.v!==1||!amounts(data.terms))return
       pending={ticket,terms:amounts(data.terms),market}
       port.postMessage({type:'received'});stop()
       notify(t('方案 C 已送回，請核對。','Plan C returned for review.'))
       showResult()
     }
   }
   window.addEventListener('message',start)
   notify(t('練習中。變更條件或關閉比較會結束接力。','In progress. Changing terms or closing this comparison ends the link.'))
 }
 function showResult(){
   const {ticket,terms}=pending||saved
   const a=calc(ticket.qty,ticket.base),b=calc(ticket.qty,terms)
   const policy=industry()?.decision
   el.innerHTML=`<small>WELL SAID　 /　 ${t('模擬提案','PROPOSAL')}</small>
    ${policy?.hard?`<p class="ii-trace">${t('試談期限','Negotiated due')} D${terms.days} · ${t('原限','Original')} D${policy.deadline} · ${t('扣除驗收後最晚到貨','Latest after inspection')} D${effectiveDeadline(policy,terms.days)}</p>`:''}
    <h2>${esc(ticket.label)} · ${ticket.lane} → C</h2>
    <p>${t('收支差額，非淨利','Balance, not profit')}　${usd(a.balance)} → <strong>${usd(b.balance)}</strong></p>
    <p>${t('到貨天數','Arrival in days')}　${a.arrival} → ${b.arrival}</p>
    ${fields.filter(k=>terms[k]!==ticket.base[k]).map(k=>`<p>${t(...fieldNames[k])}　${decimal(k,ticket.base[k])} → ${decimal(k,terms[k])}</p>`).join('')}
    <p>${risks(ticket,terms,t)}</p><p>${t('保留後可連同交易草稿儲存。換案前請先存檔。原報價不變，未獲任何一方批准。','Save your draft before changing orders. Original offers unchanged. No approval.')}</p>
    ${pending?`<button id="tri-save">${saved?t('取代本次 C','Replace this C'):t('保留方案 C','Keep plan C')}</button>`:''}
    ${pending?`<button id="tri-continue">${t('保留並算資金 →','Keep & check funding →')}</button>`:`<button id="tri-next">${t('算資金缺口','Check funding')} →</button>`}
    <button id="tri-back">${t('返回比較','Back')}</button>`
   if(pending)get('#tri-save').onclick=()=>{
     resetFinance()
     saved=pending;pending=null;el.close()
     const next=dialog.querySelector('#tri-finance')
     next.hidden=false;next.focus()
     dialog.querySelector('#tri-status').textContent=t('方案 C 已暫存','Plan C kept for this session')
   }
   if(pending)get('#tri-continue').onclick=()=>{
     get('#tri-save').click()
     finance()
   }
   if(!pending)get('#tri-next').onclick=()=>{el.close();finance()}
   get('#tri-back').onclick=()=>el.close()
   if(!el.open)el.showModal()
 }
 return {
  snapshot(){return saved?{...saved,finance:desk?.snapshot()??saved.finance??null}:null},
  restore(data){cancel();resetFinance();saved=data?{...data,market}:null},
  clear(){cancel();resetFinance();saved=null;if(el.open)el.close()},
  mount({order,bids},kind,label,destination){
   if(desk&&saved&&displayLang!==t(true,false)){
     saved.finance=desk.snapshot()
     resetFinance()
   }
   displayLang=t(true,false)
   market=destination
   if(saved)saved.market=destination
   const host=dialog.querySelector('#tri')
   host.innerHTML=`<small>WELL SAID · ${t('雙桌談判','TWO TABLES')}</small>
    <h3>${t('好條件，怎麼談出來？','What could you trade for better terms?')}</h3>
    <p>${t('好的貿易商找到商機，優秀的貿易商創造讓交易成立的條件。','Good traders find opportunities. Great traders create the conditions that make a deal possible.')}</p>
    ${['A','B'].map(k=>`<button data-studio="${k}">${t('帶工廠 ','Negotiate with ')}${k}${t(' 試談','')} ↗</button>`).join('')}
    <button id="tri-result" hidden>${t('查看方案 C','View plan C')}</button>
    <button id="tri-finance" hidden>${t('04　離港之前 · 算資金缺口','04　Before Sailing · Check funding')} →</button>
    <p id="tri-status" role="status"></p>`
   const notify=s=>{host.querySelector('#tri-status').textContent=s;host.querySelector('#tri-result').hidden=!pending&&!saved}
   host.querySelector('#tri-result').onclick=showResult
   host.querySelector('#tri-finance').onclick=finance
   host.querySelector('#tri-finance').hidden=!saved
   notify('')
   for(const button of host.querySelectorAll('[data-studio]')){
     if(industry()?.decision?.lane===button.dataset.studio)button.textContent=t('帶會議方案 ','Take room plan ')+industry().decision.choice+' · '+button.dataset.studio+' ↗'
   }
   host.querySelectorAll('[data-studio]').forEach((btn,i)=>btn.onclick=()=>{
     const decision=industry()?.decision
     if(decision&&decision.lane!==btn.dataset.studio){
       notify(t('請用會議選定的工廠 '+decision.lane+' 試談。換廠請重核條件。','Use selected supplier '+decision.lane+'. Recheck the decision before switching.'));return
     }
     const bid=bids[i]
     const base=Object.fromEntries(fields.map(k=>[k,parse(k,(k==='price'||k==='days'?order:bid)[k])]))
     const ticket=readTicket({label,kind,lane:btn.dataset.studio,base,qty:parse('qty',order.qty),spec:order.spec,offer:bid.offer,proof:bid.proof||'unknown'})
     if(!ticket||!bid.basis){notify(t('請補齊規格、有效數量、單價、費用與天數，並確認報價口徑。','Complete both specs, quantity, prices, costs and timing. Align the price basis.'));return}
     show(ticket,notify)
   })
  }
 }
}