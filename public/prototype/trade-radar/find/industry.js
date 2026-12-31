import {lanyards,boardDefaults,evaluateBoard,metadata} from './decision-model.js?v=auto'
import {discussion,refreshBoard,printMemo} from './decision-room.js?v=auto'
import {unpack,remember,recoverResearch,clearResearch} from './decision-research.js?v=auto'
import {esc} from '../lesson/desk.js?v=auto'
import {AI,ask} from '../lesson/run.js?v=auto'
import {cases,promptFor} from './industry-cases.js?v=auto'
import {lever,numbers,resultText,toTable,modes,usd} from './industry-model.js?v=auto'
import {plate,comparison} from './industry-visual.js?v=auto'
import {saveLesson} from './counter-notes.js?v=auto'

const button=(id,label,prime=false)=>`<button type="button" id="ii-${id}" class="${prime?'ii-primary':''}">${label}</button>`
export function industryDesk(form,t,transfer,memory,direct=false){
 const el=document.createElement('dialog')
 el.className='ii';el.setAttribute('aria-labelledby','ii-heading')
 document.body.append(el)
 const q=id=>el.querySelector('#ii-'+id)
 const samples=cases(t)
 const fresh=()=>crypto.randomUUID().slice(0,12)
 const freshStart=!form.special&&!form.origin&&['旅行背包','travel backpacks'].includes(form.product)&&['新加坡','Singapore'].includes(form.market)
 const custom={...form,...(freshStart?{product:'',market:''}:{}),spec:form.special,risks:[],mode:'cost',values:{}}
 const desks=memory.desks??[...samples,custom,lanyards(t)].map((item,i)=>({...item,board:boardDefaults(i===4),values:{...item.values},ref:fresh(),stage:0,chosen:0,reviewed:new Set(),reply:'',focus:'',byMode:{}}))
 const restored=memory.desks?undefined:recoverResearch(memory.scope,memory.zh,desks)
 let index=memory.index??restored??(freshStart?0:3)
 const auto=()=>{try{return !!sessionStorage.getItem('traderadar.room63.v1')}catch{return false}}
 if(direct)index=4
 let s=desks[index],controller
 const names=[t('裝箱運費','Packing'),t('體積與組裝','Assembly'),t('分款起訂','Variant MOQ'),t('通用成本','Other costs')]
 const tabs=['Think Like an Insider','The Turning Point','The Decision Room']
 const risk=()=>s.risks[s.chosen]
 const waiting=()=>!!controller
 function page(stage){
   s.stage=stage
   el.innerHTML=`<header><div class="ii-bar"><small>TRADE RADAR　 /　 INDUSTRY INTELLIGENCE</small>${button('close',t('返回 ×','Close ×'))}</div>
    <h2 id="ii-heading" tabindex="-1">${tabs[stage]}</h2>
    <p>${t('帶上你的產品，帶上你的經驗，讓 AI 挑戰那些你可能忽略的細節。','Bring your product. Bring your experience. Let AI challenge what you might have missed.')}</p>
    <div class="ii-cases">${[...samples.map(x=>x.product),t('我的產品','My product'),t('英國展會掛繩','UK event lanyards')].map((x,i)=>`<button data-case="${i}" aria-pressed="${index===i}">${x}</button>`).join('')}</div></header>
    <main><div class="ii-bar"><b>${esc(s.product)}　/　${esc(s.market)}</b><small>${index===3?t('本次工作階段 · 未核准','Session only · Pending review'):t('示範假設 · 非實際報價','Simulation · No actual quote')}</small></div>
    <div class="ii-nav">${[t('產業研究','Research'),t('找出轉折','Test costs'),t('決策會議','Decision')].map((n,i)=>`<button data-page-ii="${i}" ${stage===i?'aria-current="step"':''}>0${i+1}　${n}</button>`).join('')}</div>
    <div class="dr-save">${button('keep',t('暫存本次研究','Save to tab'))}${button('forget',t('清除暫存','Clear tab copy'))}<span role="status" id="ii-saved">${restored===index?t('已恢復 · 原頁與條件須重核','Recovered · Recheck sources and terms'):auto()?t('分頁暫存中','Tab recovery on'):t('只存本分頁，不存金鑰與貼回原文','Tab only · excludes keys and raw replies')}</span></div>
    <div id="ii-body"></div><div id="ii-alert" role="alert"></div></main>`
   if(stage===0)research()
   if(stage===1)costs()
   if(stage===2)challenge()
   el.scrollTop=0;q('heading').focus({preventScroll:true})
 }
 const note=msg=>{q('alert').textContent=msg;q('alert').scrollIntoView({block:'nearest'})}
 function invalidate(){
   s.board=boardDefaults(false)
   s.ref=fresh();s.risks=[];s.chosen=0;s.reply='';s.focus='';s.imported=false;s.reviewed.clear();s.aligned=false;s.values={};s.block=false;s.undo=null;s.byMode={};s.lesson=''
 }
 function external(){
   return `<details id="ii-external"><summary>${t('交給自己的 AI 研究','Research with your AI')}</summary>
   <p>${t('只填公開品名、用途與市場。請勿輸入機密。先看指令，複製給能搜尋的 AI，再貼回結果。報價和底線不會自動附上。','Use public inputs only. Review the prompt, copy it to a web-enabled AI and paste results. Quotes and limits are excluded.')}</p>
   <textarea id="ii-prompt" aria-label="Prompt" readonly rows="6"></textarea>
   ${button('copy',t('複製研究指令','Copy prompt'),true)}
   <details><summary>${t('選用自己的 API 金鑰','Optional · use your API key')}</summary>
   <p>${t('可能產生費用。只在按下送出時將上方指令交給所選服務，金鑰不儲存。','Charges may apply. Send the prompt above only on request. Keys are not stored.')}</p>
   <select id="ii-provider" aria-label="Provider">${Object.entries(AI).map(([k,a])=>`<option value="${k}">${a.name}</option>`).join('')}</select>
   <input type="password" id="ii-secret" placeholder="API key" aria-label="API key" autocomplete="off">
   ${button('send',t('確認送出','Confirm & send'))}</details>
   <label>${t('貼回完整回答 · JSON、表格或逐欄文字','Paste JSON, a table or labelled lines')}<textarea id="ii-reply" maxlength="15000" rows="4" placeholder="ref · risk · assumption · counter · evidence · question · procurement · finance · quality · url · date"></textarea></label>
   ${button('read',t('檢查格式並預覽','Check & preview'))} <span id="ii-msg" role="status"></span><div id="ii-review"></div></details>`
 }
 function prompt(){
   const ok=s.product.trim()&&s.market.trim()
   q('prompt').value=ok?promptFor({product:s.product,market:s.market,spec:s.spec,origin:s.origin||''},s.ref,t,s.focus):''
   q('copy').disabled=q('send').disabled=!ok
   q('reply').value=s.reply
   q('reply').oninput=e=>{s.reply=e.target.value;q('review').replaceChildren();q('msg').textContent=''}
   q('provider').onchange=()=>{q('secret').value='';stop()}
 }
 function research(){
   const r=risk()
   q('body').innerHTML=`<div class="ii-cols"><section>
   <small>01　/　PRODUCT DNA</small>
   ${index===3?['product','market','spec','origin'].map((k,i)=>`<label>${[t('產品','Product'),t('銷售市場','Market'),t('用途與規格','Use & specification'),t('製造地（選填）','Origin (optional)')][i]}<input data-public="${k}" maxlength="${[80,40,120,40][i]}" value="${esc(s[k]||'')}"></label>`).join(''):`<h3>${esc(s.spec)}</h3>${index===4?`<div class="dr-ticket"><small>LONDON　/　D30</small><b>2,000　×　${t('雙面印刷','Double-sided')}</b><p>${t('便宜 US$250，卻晚四天。能花多少錢把時間買回來？','US$250 cheaper, four days late. What is time worth?')}</p></div>`:plate(index,t)}<p>${t('預寫情境，可直接練習。切換商品可保留本次輸入。','Scripted case. Switch products without losing this session’s edits.')}</p>`}
   ${external()}
   <details><summary>${t('自己提出一項假設','Add my own hypothesis')}</summary>
    <label>${t('哪個條件可能讓你改判？','What might change your mind?')}<input id="ii-manual" maxlength="120"></label>${button('add',t('加入待查','Add to review'))}</details>
   </section><section><small>02　/　${t('選一個值得追問的條件','PICK A DECISION DRIVER')}</small>
   <div class="ii-risks">${s.risks.map((o,i)=>`<button data-risk="${i}" aria-pressed="${i===s.chosen}">0${i+1}　${esc(o.risk)}</button>`).join('')}</div>
   ${r?`<div class="ii-focus"><small>${r.manual?t('自行提出 · 待核','User idea · Open'):s.imported?t('外部研究 · 待核','External research · Review'):t('示範 · 未驗證','Illustration · Unverified')}</small>
   <h3>${esc(r.assumption)}</h3>
   <b>${t('反證','Counterpoint')}</b><p>${esc(r.counter)}</p>
   <b>${t('要補的證據','Evidence needed')}</b><p>${esc(r.evidence)}</p>
   ${r.url?`<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(new URL(r.url).hostname)} ↗ · ${r.date}</a>
   <label><input type="checkbox" id="ii-checked" ${s.reviewed.has(s.chosen)?'checked':''}> ${t('我已開原頁核對這條主張，仍須確認本案','I checked this claim on the source. Verify this order separately.')}</label>`:t('沒有已核對來源','No verified source')}
   <p>${esc(r.question)}</p></div>`:`<h3>${t('先找反例，再比較報價。','Look for counterevidence first.')}</h3><p>${t('貼入 AI 研究，或自行寫下假設。只想試算也可直接開始。','Bring research or enter your own hypothesis. You can also go straight to costs.')}</p>`}
   ${button('costs',t('比較兩份報價 →','Compare two offers →'),true)}</section></div>`
   prompt()
   if(index===3&&!r)q('external').open=true
 }
 function roleText(manual=false){
   const name=s.product
   return (!manual&&risk())||{risk:name,manual:true,assumption:name,counter:t('報價範圍或批次不同，結論可能反轉。','Different quote scopes or lots could reverse this.'),evidence:t('索取同款規格、報價與驗收紀錄。','Request matching specs, quotes and acceptance records.'),question:t('哪項費用未含在報價？','Which fees are excluded?'),procurement:t('兩份報價是同款、同交貨點嗎？','Are the two offers for the same spec and delivery point?'),finance:t('哪筆費用要在收尾款前支付？','What must be paid before collection?'),quality:t('更改規格後，哪份報告需要重做？','Which test must be repeated after the change?')}
 }
 function costs(){
   const item=(k,n)=>`<label>${n}<input inputmode="decimal" data-num-ii="${k}" maxlength="12" value="${esc(s.values[k]??'')}" placeholder="—"></label>`
   const row=(label,a,b)=>`<div class="ii-line"><span>${label}</span>${[a,b].map((k,i)=>item(k,('AB'[i])+' '+label)).join('')}</div>`
   const batch=s.mode==='batch',chair=s.mode==='assembly'
   q('body').innerHTML=`<div class="ii-cols"><section>
   <small>USD　/　${t('兩份報價，同一收貨點','SAME DELIVERY POINT')}</small>
   <label>${t('試算方式','Cost model')}<select id="ii-model">${modes.map((k,i)=>`<option value="${k}" ${k===s.mode?'selected':''}>${names[i]}</option>`).join('')}</select></label>
   <div class="ii-fields">${item('qty',t('承購量','Order units'))}${item('cap',t('買方單價上限','Buyer cap / unit'))}${item('days',t('到貨期限（天）','Days to arrive'))}</div>
   ${batch?item('x',t('款數（承購量須等分）','Variants · split evenly')):''}
   <div class="ii-line"><span></span><b>${t('工廠 A','Factory A')}</b><b>${t('工廠 B','Factory B')}</b></div>
   ${row(t('單價','Unit cost'),'a','b')}
   ${row(batch?t('每款最低量','MOQ / variant'):t('最低量','MOQ'),'ma','mb')}
   ${chair||s.mode==='pack'?row(chair?t('公升／件','Litres/unit'):t('每箱入數','Units/carton'),'x','y'):''}
   ${row(t('整批另費','Lot extras'),'ea','eb')}
   ${chair?item('z',t('B 每張安裝費（另計）','B assembly / ordered unit, additional')):''}
   ${row(t('備貨天數','Production days'),'da','db')}
   ${row(t('運輸天數','Transit days'),'ta','tb')}
   <p>${t('另費含本案由我方承擔的運費及其他整批費用，勿重複列入單價。空白待查。','Include seller freight and other lot charges once. Do not duplicate in unit costs. Blanks stay open.')}</p>
   ${button('blank',t('清空數字','Clear inputs'))} ${index!==3?button('restore',t('還原示範','Reset example')):''}
   </section><section><small>${esc(risk()?.risk||s.product)}</small>
   <div aria-live="polite" id="ii-result"></div>
   ${button('challenge','The Decision Room →',true)}
   </section></div>`
   refresh()
 }
 function calc(){return numbers(s.mode,s.values)}
 function refresh(){
   const r=calc(),turn=r&&lever(s.mode,r,t)
   const late=r&&['A','B'].filter(k=>r[k].arrival+Number(s.board.buffer)>r.d.days).join(' / ')
   const issue=r&&late&&late.includes(r.delta>0?'B':'A')
   q('result').innerHTML=r?`<div class="ii-focus"><small>THE TURNING POINT</small>
   <h3>${esc(resultText(r,t).split(' · ')[0])}</h3>
   <p>${issue?t('較低支出未必趕得上。進決策會議比較加急費和到貨日。','The low-cost route may miss the deadline. Compare express costs in The Decision Room.'):esc(resultText(r,t).split(' · ').slice(1).join(' · '))}</p></div>
   ${late?`<p class="ii-late">${late} · ${t('超過到貨期限，需重談。','Late against the requested date. Reopen timing.')}</p>`:''}
   ${comparison(s.mode,r,t)}
   ${turn||s.undo?`<div class="ii-lever">${turn?`<b>${turn.label} · ${turn.limit}</b><p>${t('其他不變，這是 '+turn.side+' 能取得成本優勢的最高值。','Highest value for '+turn.side+' to cost less, holding other terms fixed.')}</p>`:''}
   ${s.undo?button('undo',t('還原上一步','Restore previous value')):button('flip',t('試改為 ','Try ')+turn.test+' ↗')}</div>`:''}<p>${t('只比已列首批支出。未核的風險不會自動折算成費用。','Listed first-lot costs only. Unchecked risks are not monetised.')}</p>`:
    `<p>${t('請填完整有效數字。量與期限須為正整數，費用不得為負。分款限 999 款且須等分。','Complete all fields. Use positive whole quantities and deadline, non-negative charges and at most 999 equally split variants.')}</p>`
 }
 function challenge(){
   const o=roleText(),r=calc()
   q('body').innerHTML=`${discussion(s,o,t)}<div class="ii-cols"><section>
   <small>CHALLENGE MY ASSUMPTIONS</small><h3>${esc(o.risk)}</h3>
   <p>${t('只把產品與假設交給 AI。三位主管共用同一次研究，報價及底線留在本機。','Only product details and the hypothesis go to AI. One research run informs all three roles. No quotes or private limits.')}</p>
   ${button('critique',t('請我的 AI 再挑戰一次','Ask my AI for a second opinion'))}
   ${external()}</section><section>
   <div class="ii-focus"><small>${t('談判第一問','ASK FIRST')}</small><h3>${esc(o.question)}</h3>
   <p>${esc(o.evidence)}</p>
   <b>${s.reviewed.has(s.chosen)?t('已自行核對原頁，仍待交易確認','Source checked by you · Order unconfirmed'):t('待查證，未核准','Verification due · Not approved')}</b></div>
   <p><span id="dr-verdict"></span>${r?'':t('數字尚未填完整。','Costs incomplete.')}</p>
   ${r?`<p class="ii-decision">${t('算式已驗算 · 只比較首批支出','Arithmetic checked · First-lot costs only')}</p>`:''}
   ${button('costs',t('回試算調整','Edit costs'))}
   <label><input id="ii-block" type="checkbox" ${s.block?'checked':''}> ${t('有關鍵缺件，暫緩交接','Hold for missing evidence')}</label>
   <label><input id="ii-ack" type="checkbox" ${s.aligned?'checked':''}> ${t('已核對同一計價口徑，僅帶入模擬','Comparable basis checked · simulation only')}</label>
   <p>${t('帶入產品、兩份模擬報價及風險名稱，取代目前試算。批量與另費按本版固定，改條件後請重核。下一問只在交接預覽顯示。研究原文、網址及金鑰不帶入。','Replace current trial with this product, both offers and the risk title. Lot assumptions and extras are fixed for this version. Recheck changes. Your suggested question stays in the preview. Research, links and keys stay out.')}</p>
   <div id="ii-hold" role="status"></div>
   ${button('apply',t('帶入供需匹配與 Well Said →','Review offers for Well Said →'),true)}
   <label>My Trade Playbook<textarea id="ii-lesson" maxlength="360">${esc(s.lesson||o.question)}</textarea></label>
   ${button('save',t('只存這條準則到本機','Save only this lesson locally'))}
   </section></div>
   <p class="dr-motto">${t('最好的交易方案，可能是你還沒有想到的那一個。',"The best deal may be the one you haven't thought of yet.")}</p>`
   prompt();lock()
 }
 function lock(){
   refreshBoard(el,s,roleText(),t)
   const r=evaluateBoard(s.mode,s.values,s.board)
   const ready=r?.picked?.eligible
   el.querySelector('#dr-verdict').textContent=r?.picked?t('會議選案 ','Room plan ')+r.picked.id+' · '+usd(r.picked.total)+' · D'+r.picked.arrival+' / D'+r.limit:''
   q('apply').disabled=!ready||!s.aligned||s.block
   q('hold').textContent=s.block?t('暫緩 · 先補證據，不交接。','On hold · Resolve the missing evidence first.'):!calc()?t('請先完成試算。','Complete both offers first.'):!ready?t('方案尚未符合限制，請重談或補齊資料。','Constraints unresolved. Reopen terms.'):!s.aligned?t('請先確認報價口徑。','Check the pricing basis first.'):''
 }

 function select(i){s.board={...boardDefaults(index===4),hard:s.board.hard,proof:s.board.proof,buffer:s.board.buffer};s.chosen=i;s.undo=null;s.aligned=false;s.focus='';s.lesson='';s.ref=fresh();s.reply='';page(0)}
 function stop(){controller?.abort();controller=null}
 el.onclose=()=>{stop();memory.index=index;memory.desks=desks;el.remove()}
 el.oninput=e=>{
   const a=e.target
   if(a.dataset.public){
     if(s[a.dataset.public]===a.value)return
     s[a.dataset.public]=a.value;invalidate()
     stop()
     q('review').replaceChildren();q('msg').textContent=''
     q('secret').value=''
     q('manual').value=''
     prompt()
     el.querySelector('.ii-risks').replaceChildren()
     el.querySelector('.ii-focus')?.remove()
     el.querySelector('main .ii-bar b').textContent=s.product+' / '+s.market
   }
   if(a.dataset.dr){
     const k=a.dataset.dr
     s.board[k]=a.type==='checkbox'?a.checked:a.value
     if(k==='lane'){Object.assign(s.board,{save:'',rush:'',fee:'',days:'',unit:'',choice:''});s.aligned=false;return challenge()}
     s.aligned=false;q('ack').checked=false;lock();return
   }
   if(a.dataset.numIi){s.board={...boardDefaults(false),hard:s.board.hard,proof:s.board.proof,buffer:s.board.buffer};s.undo=null;s.values[a.dataset.numIi]=a.value;s.aligned=false;refresh()}
   if(a.id==='ii-lesson')s.lesson=a.value
 }
 el.onchange=e=>{
   const a=e.target
   if(a.id==='ii-model'){
     s.byMode[s.mode]=s.values
     s.mode=a.value;s.board={...boardDefaults(false),hard:s.board.hard,proof:s.board.proof,buffer:s.board.buffer};s.aligned=false;s.undo=null
     s.values=s.byMode[s.mode]||{}
     costs()
   }
   if(a.id==='ii-checked'){a.checked?s.reviewed.add(s.chosen):s.reviewed.delete(s.chosen);s.aligned=false}
   if(a.id==='ii-block'){s.block=a.checked;lock()}
   if(a.id==='ii-ack'){s.aligned=a.checked;lock()}
 }
 el.onclick=async e=>{
   const b=e.target.closest('button')
   if(!b)return
   const id=b.id.slice(3)
   if(id==='close')return el.close()
   if(waiting()){if(id==='send')stop();return}
   if(id==='keep'){saveTab();return}
   if(id==='forget'){clearResearch();memory.pause=true;q('saved').textContent=t('暫存已清除，自動暫存已暫停。','Tab copy cleared. Recovery paused.');return}
   if(b.id==='dr-print')return printMemo(el,s,roleText(),t)
   if(b.dataset.route){
     s.board.choice=b.dataset.route;s.aligned=false;q('ack').checked=false;lock()
     el.querySelector('[data-route="'+s.board.choice+'"]')?.focus({preventScroll:true});return
   }
   if(b.dataset.shift){
     const r=evaluateBoard(s.mode,s.values,s.board)
     if(!r)return
     s.board.rush=String(r.budget/100+Number(b.dataset.shift))
     el.querySelector('[data-dr=rush]').value=s.board.rush
     s.board.choice='C';s.aligned=false;q('ack').checked=false;lock();return
   }
   if(b.dataset.case!==undefined){index=+b.dataset.case;s=desks[index];page(s.stage);return}
   if(b.dataset.risk!==undefined)return select(+b.dataset.risk)
   const target=id==='costs'?1:id==='challenge'?2:b.dataset.pageIi
   if(target!==undefined){
     if(!s.product.trim()||!s.market.trim())return note(t('請先填品名和市場。','Enter product and market.'))
     if(+target!==2&&s.focus){s.focus='';s.ref=fresh();s.reply=''}
     return page(+target)
   }
   if(id==='critique'){
     s.focus=roleText().assumption+' · '+roleText().counter+' · '+t('請提出一個可落地的替代交易結構，分開列還缺的報價、驗收與否決條件，不擅填金額。','Propose a different deal structure, list missing quotes and acceptance and veto conditions. Do not invent amounts.');s.ref=fresh();s.reply='';q('external').open=true
     q('review').replaceChildren();q('msg').textContent='';prompt();q('prompt').focus()
   }
   if(id==='copy'){
     const field=q('prompt'),msg=q('msg')
     if(/(?:sk-[\w-]{12,}|AIza[\w-]{20,}|Bearer\s+[\w.-]{12,})/i.test(field.value))return msg.textContent=t('請先移除疑似憑證。','Remove possible credentials first.')
     try{await navigator.clipboard.writeText(field.value);msg.textContent=t('已複製。貼給 AI 後把 JSON 帶回。','Copied. Run in your AI and paste results here.');q('reply')?.focus()}
     catch{field.select();msg.textContent=t('請手動複製。','Copy the selection manually.')}
   }
   if(id==='send'){
     const k=q('secret'),model=q('provider').value,msg=q('msg')
     const key=k.value.trim();k.value=''
     if(/(?:sk-[\w-]{12,}|AIza[\w-]{20,}|Bearer\s+[\w.-]{12,})/i.test(q('prompt').value))return msg.textContent=t('請先移除疑似憑證。','Remove possible credentials first.')
     if(!key)return msg.textContent=t('請輸入金鑰。','Key required.')
     q('review').replaceChildren()
     const request=controller=new AbortController()
     const old=s.ref
     q('send').textContent=t('停止','Stop')
     try{
       const ans=await ask(model,key,[{role:'user',text:q('prompt').value}],t(true,false),request.signal)
       if(controller!==request||old!==s.ref||!el.open)return
       q('reply').value=s.reply=ans.text;q('review').replaceChildren()
       msg.textContent=t('已收到，請檢查格式和來源。','Response received. Review the format and sources.')
     }catch{msg.textContent=t('查詢未完成，可改貼回結果。','No result. Paste JSON instead.')}
     finally{if(controller===request)controller=null;b.textContent=t('確認送出','Confirm & send')}
   }
   if(id==='read'){
     let good=[],bad=[]
     try{({good,bad}=unpack(s.reply,s.ref,t))}catch(error){bad=[error.message]}
     q('msg').textContent=t('格式通過 ','Parsed ')+good.length+' · '+t('待補 ','Repair ')+bad.length
     q('review').innerHTML=bad.map(msg=>`<p class="ii-late">${esc(msg)}</p>`).join('')+(bad.length?button('repair',t('複製補正指令','Copy repair request')):'')+good.map(o=>`<p><b>${esc(o.risk)}</b> · ${esc(o.counter)}<br>${esc(o.url||t('待查','Unknown'))}</p>`).join('')+(good.length?button('use',t('只用通過格式的項目取代清單','Replace with parsed rows only')):'')
     const repair=q('repair')
     if(repair)repair.onclick=async()=>{
       const msg=t('請修正上一份回答，保留有效項目。','Repair the previous answer, retaining valid rows.')+' '+bad.join(' / ')+'\n'+q('prompt').value
       try{await navigator.clipboard.writeText(msg);repair.textContent=t('已複製','Copied')}catch{q('prompt').value=msg;q('prompt').select()}
     }
   }
   if(id==='use'){
     try{const {good}=unpack(s.reply,s.ref,t);if(!good.length)return;s.risks=good}catch{return}
     s.reviewed.clear();s.imported=true;select(0)
   }
   if(id==='add'){
     const entry=q('manual').value.trim()
     if(!entry||!s.product.trim()||!s.market.trim()||s.risks.length>=6)return note(t('請填品名、市場和假設。最多六條。','Enter a product, market and hypothesis. Six maximum.'))
     const o=roleText(true)
     s.risks.push({...o,risk:entry,assumption:entry});select(s.risks.length-1)
   }
   if(id==='flip'||id==='undo'){
     s.board={...boardDefaults(false),hard:s.board.hard,proof:s.board.proof,buffer:s.board.buffer}
     if(id==='flip'){
       const move=lever(s.mode,calc(),t)
       s.undo={...s.values};s.values[move.key]=move.value
     }else{s.values=s.undo;s.undo=null}
     s.aligned=false;costs()
     q('result').scrollIntoView({block:'start'})
     return
   }
   if(id==='restore'||id==='blank'){
     s.undo=null
     s.board={...boardDefaults(index===4),hard:s.board.hard,proof:s.board.proof,buffer:s.board.buffer}
     if(id==='restore'){const seed=index===4?lanyards(t):samples[index];s.byMode[s.mode]=s.values;s.mode=seed.mode;s.values={...seed.values}}
     else s.values={}
     s.aligned=false;costs()
   }
   if(id==='save')note(saveLesson(q('lesson').value,t))
   if(id==='apply'&&calc()&&s.aligned&&!s.block){
     const r=evaluateBoard(s.mode,s.values,s.board)
     const decision=r&&metadata(r,s.board)
     if(!decision)return
     const inputs={...r.picked.inputs}
     const spec=s.spec.trim()||t('同款規格待核','Matching specification pending')
     const riskName=roleText().risk.slice(0,55)
     if(/[<>\u0000-\u001f]/.test(s.product+s.market+spec+riskName)||/(sk-[\w-]{12,}|AIza[\w-]{20,}|Bearer\s+\S+)/i.test(s.product+spec+riskName+s.market+s.origin))return note(t('請移除機密及特殊字元。','Remove secrets and markup.'))
     if(!confirm(t('取代當前試算與談判紀錄？要保留原案請取消，先另存交易檔。','Replace current trial and negotiation history? Cancel and export your original deal first to keep it.')))return
     clearResearch();el.close()
     transfer({product:s.product.trim(),market:s.market.trim(),special:s.spec,origin:s.origin||''},toTable(numbers(s.mode,inputs),spec),{decision,inputs,mode:s.mode,risk:riskName,question:(decision.choice==='C'?t('加急送達 D','Can you confirm express delivery by day ')+r.picked.arrival+t('，到場加價 ',' for an extra ')+usd(Math.round(Number(s.board.rush)*100))+'? ':decision.choice==='D'?'Can you confirm the revised production terms? ':'')+roleText().question})
   }
 }
 function saveTab(){
   try{
     remember(s,index,memory.scope,memory.zh);memory.pause=false
     q('saved').textContent=t('已存本分頁 · 重開須再核對','Saved in this tab · Recheck on return')
   }catch{q('saved').textContent=t('暫存失敗，請檢查內容與權限。','Could not save. Check content and permissions.')}
 }
 for(const event of ['input','click','change'])el.addEventListener(event,()=>{
   if(auto()&&!memory.pause&&el.open&&s.product.trim()&&s.market.trim())saveTab()
 })
 el.showModal();page(direct?2:s.stage)
}