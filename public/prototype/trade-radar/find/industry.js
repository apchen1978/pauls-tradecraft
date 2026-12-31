import {esc} from '../lesson/desk.js?v=auto'
import {AI,ask} from '../lesson/run.js?v=auto'
import {cases,promptFor} from './industry-cases.js?v=auto'
import {lever,numbers,readRisks,resultText,toTable,modes,usd} from './industry-model.js?v=auto'
import {plate,comparison} from './industry-visual.js?v=auto'
import {saveLesson} from './counter-notes.js?v=auto'

const button=(id,label,prime=false)=>`<button type="button" id="ii-${id}" class="${prime?'ii-primary':''}">${label}</button>`
export function industryDesk(form,t,transfer,memory){
 const el=document.createElement('dialog')
 el.className='ii';el.setAttribute('aria-labelledby','ii-heading')
 document.body.append(el)
 const q=id=>el.querySelector('#ii-'+id)
 const samples=cases(t)
 const fresh=()=>crypto.randomUUID().slice(0,12)
 const custom={...form,spec:form.special,risks:[],mode:'cost',values:{}}
 const desks=memory.desks??[...samples,custom].map(item=>({...item,values:{...item.values},ref:fresh(),stage:0,chosen:0,reviewed:new Set(),reply:'',focus:'',byMode:{}}))
 let index=form.special||form.origin||!['旅行背包','travel backpacks'].includes(form.product)?3:0
 index=memory.index??index
 let s=desks[index],controller
 const names=[t('裝箱運費','Packing'),t('體積與組裝','Assembly'),t('分款起訂','Variant MOQ'),t('通用成本','Other costs')]
 const tabs=['Think Like an Insider','The Turning Point','Challenge My Assumptions']
 const risk=()=>s.risks[s.chosen]
 const waiting=()=>!!controller
 function page(stage){
   s.stage=stage
   el.innerHTML=`<header><div class="ii-bar"><small>TRADE RADAR　 /　 INDUSTRY INTELLIGENCE</small>${button('close',t('返回 ×','Close ×'))}</div>
    <h2 id="ii-heading" tabindex="-1">${tabs[stage]}</h2>
    <p>${t('帶上你的產品，帶上你的經驗，讓 AI 挑戰那些你可能忽略的細節。','Bring your product. Bring your experience. Let AI challenge what you might have missed.')}</p>
    <div class="ii-cases">${[...samples.map(x=>x.product),t('我的產品','My product')].map((x,i)=>`<button data-case="${i}" aria-pressed="${index===i}">${x}</button>`).join('')}</div></header>
    <main><div class="ii-bar"><b>${esc(s.product)}　/　${esc(s.market)}</b><small>${index===3?t('本次工作階段 · 未核准','Session only · Pending review'):t('示範假設 · 非實際報價','Simulation · No actual quote')}</small></div>
    <div class="ii-nav">${[t('產業研究','Research'),t('找出轉折','Test costs'),t('交叉質疑','Challenge')].map((n,i)=>`<button data-page-ii="${i}" ${stage===i?'aria-current="step"':''}>0${i+1}　${n}</button>`).join('')}</div>
    <div id="ii-body"></div><div id="ii-alert" role="alert"></div></main>`
   if(stage===0)research()
   if(stage===1)costs()
   if(stage===2)challenge()
   el.scrollTop=0;q('heading').focus({preventScroll:true})
 }
 const note=msg=>{q('alert').textContent=msg;q('alert').scrollIntoView({block:'nearest'})}
 function invalidate(){
   s.ref=fresh();s.risks=[];s.chosen=0;s.reply='';s.focus='';s.imported=false;s.reviewed.clear();s.aligned=false;s.values={};s.block=false;s.undo=null;s.byMode={};s.lesson=''
 }
 function external(){
   return `<details id="ii-external"><summary>${t('交給自己的 AI 研究','Research with your AI')}</summary>
   <p>${t('只填公開品名、用途與市場。請勿輸入機密。先看指令，複製給能搜尋的 AI，再貼回 JSON。報價和底線不會自動附上。','Use public inputs only. Review the prompt, copy it to a web-enabled AI and paste the JSON. Quotes and limits are excluded.')}</p>
   <textarea id="ii-prompt" aria-label="Prompt" readonly rows="6"></textarea>
   ${button('copy',t('複製研究指令','Copy prompt'),true)}
   <details><summary>${t('選用自己的 API 金鑰','Optional · use your API key')}</summary>
   <p>${t('可能產生費用。只在按下送出時將上方指令交給所選服務，金鑰不儲存。','Charges may apply. Send the prompt above only on request. Keys are not stored.')}</p>
   <select id="ii-provider" aria-label="Provider">${Object.entries(AI).map(([k,a])=>`<option value="${k}">${a.name}</option>`).join('')}</select>
   <input type="password" id="ii-secret" placeholder="API key" aria-label="API key" autocomplete="off">
   ${button('send',t('確認送出','Confirm & send'))}</details>
   <label>${t('貼回 1–5 條研究結果','Paste 1–5 research items')}<textarea id="ii-reply" maxlength="15000" rows="4" placeholder="JSON"></textarea></label>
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
   ${index===3?['product','market','spec','origin'].map((k,i)=>`<label>${[t('產品','Product'),t('銷售市場','Market'),t('用途與規格','Use & specification'),t('製造地（選填）','Origin (optional)')][i]}<input data-public="${k}" maxlength="${[80,40,120,40][i]}" value="${esc(s[k]||'')}"></label>`).join(''):`<h3>${esc(s.spec)}</h3>${plate(index,t)}<p>${t('預寫情境，可直接練習。切換商品可保留本次輸入。','Scripted case. Switch products without losing this session’s edits.')}</p>`}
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
   ${button('blank',t('清空數字','Clear inputs'))} ${index<3?button('restore',t('還原示範','Reset example')):''}
   </section><section><small>${esc(risk()?.risk||s.product)}</small>
   <div aria-live="polite" id="ii-result"></div>
   ${button('challenge','Challenge My Assumptions →',true)}
   </section></div>`
   refresh()
 }
 function calc(){return numbers(s.mode,s.values)}
 function refresh(){
   const r=calc(),turn=r&&lever(s.mode,r,t)
   const late=r&&['A','B'].filter(k=>r[k].arrival>r.d.days).join(' / ')
   q('result').innerHTML=r?`<div class="ii-focus"><small>THE TURNING POINT</small>
   <h3>${esc(resultText(r,t).split(' · ')[0])}</h3>
   <p>${esc(resultText(r,t).split(' · ').slice(1).join(' · '))}</p></div>
   ${late?`<p class="ii-late">${late} · ${t('超過到貨期限，需重談。','Late against the requested date. Reopen timing.')}</p>`:''}
   ${comparison(s.mode,r,t)}
   ${turn||s.undo?`<div class="ii-lever">${turn?`<b>${turn.label} · ${turn.limit}</b><p>${t('其他不變，這是 '+turn.side+' 能取得成本優勢的最高值。','Highest value for '+turn.side+' to cost less, holding other terms fixed.')}</p>`:''}
   ${s.undo?button('undo',t('還原上一步','Restore previous value')):button('flip',t('試改為 ','Try ')+turn.test+' ↗')}</div>`:''}<p>${t('只比已列首批支出。未核的風險不會自動折算成費用。','Listed first-lot costs only. Unchecked risks are not monetised.')}</p>`:
    `<p>${t('請填完整有效數字。量與期限須為正整數，費用不得為負。分款限 999 款且須等分。','Complete all fields. Use positive whole quantities and deadline, non-negative charges and at most 999 equally split variants.')}</p>`
 }
 function challenge(){
   const o=roleText(),r=calc()
   q('body').innerHTML=`<div class="ii-cols"><section>
   <small>${s.imported&&!o.manual?t('外部 AI 提問 · 仍待查','EXTERNAL AI · UNVERIFIED'):t('預寫提問 · 無即時模型','GUIDED QUESTIONS · NOT LIVE AI')}</small>
   <h3>${esc(o.risk)}</h3>
   ${['procurement','finance','quality'].map((k,i)=>`<div class="ii-role"><b>0${i+1}　${[t('採購主管','Procurement'),t('財務主管','Finance'),t('品管主管','Quality')][i]}</b><p>${esc(o[k])}</p></div>`).join('')}
   ${button('critique',t('請我的 AI 再挑戰一次','Ask my AI for a second opinion'))}
   ${external()}</section><section>
   <div class="ii-focus"><small>${t('談判第一問','ASK FIRST')}</small><h3>${esc(o.question)}</h3>
   <p>${esc(o.evidence)}</p>
   <b>${s.reviewed.has(s.chosen)?t('已自行核對原頁，仍待交易確認','Source checked by you · Order unconfirmed'):t('待查證，未核准','Verification due · Not approved')}</b></div>
   <p>${r?esc(resultText(r,t)):t('數字尚未填完整。','Costs incomplete.')}</p>
   ${r?`<p class="ii-decision">${t('算式已驗算 · 只比較首批支出','Arithmetic checked · First-lot costs only')}</p>`:''}
   ${button('costs',t('回試算調整','Edit costs'))}
   <label><input id="ii-block" type="checkbox" ${s.block?'checked':''}> ${t('有關鍵缺件，暫緩交接','Hold for missing evidence')}</label>
   <label><input id="ii-ack" type="checkbox" ${s.aligned?'checked':''}> ${t('已核對同一計價口徑，僅帶入模擬','Comparable basis checked · simulation only')}</label>
   <p>${t('帶入產品、兩份模擬報價及風險名稱，取代目前試算。批量與另費按本版固定，改條件後請重核。下一問只在交接預覽顯示。研究原文、網址及金鑰不帶入。','Replace current trial with this product, both offers and the risk title. Lot assumptions and extras are fixed for this version. Recheck changes. Your suggested question stays in the preview. Research, links and keys stay out.')}</p>
   <div id="ii-hold" role="status"></div>
   ${button('apply',t('帶入供需匹配與 Well Said →','Review offers for Well Said →'),true)}
   <label>My Trade Playbook<textarea id="ii-lesson" maxlength="360">${esc(s.lesson||o.question)}</textarea></label>
   ${button('save',t('只存這條準則到本機','Save only this lesson locally'))}
   </section></div>`
   prompt();lock()
 }
 function lock(){
   q('apply').disabled=!calc()||!s.aligned||s.block
   q('hold').textContent=s.block?t('暫緩 · 先補證據，不交接。','On hold · Resolve the missing evidence first.'):!calc()?t('請先完成試算。','Complete both offers first.'):!s.aligned?t('請先確認報價口徑。','Check the pricing basis first.'):''
 }

 function select(i){s.chosen=i;s.undo=null;s.aligned=false;s.focus='';s.lesson='';s.ref=fresh();s.reply='';page(0)}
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
   if(a.dataset.numIi){s.undo=null;s.values[a.dataset.numIi]=a.value;s.aligned=false;refresh()}
   if(a.id==='ii-lesson')s.lesson=a.value
 }
 el.onchange=e=>{
   const a=e.target
   if(a.id==='ii-model'){
     s.byMode[s.mode]=s.values
     s.mode=a.value;s.aligned=false;s.undo=null
     s.values=s.byMode[s.mode]||{}
     costs()
   }
   if(a.id==='ii-checked')a.checked?s.reviewed.add(s.chosen):s.reviewed.delete(s.chosen)
   if(a.id==='ii-block'){s.block=a.checked;lock()}
   if(a.id==='ii-ack'){s.aligned=a.checked;lock()}
 }
 el.onclick=async e=>{
   const b=e.target.closest('button')
   if(!b)return
   const id=b.id.slice(3)
   if(id==='close')return el.close()
   if(waiting()){if(id==='send')stop();return}
   if(b.dataset.case!==undefined){index=+b.dataset.case;s=desks[index];page(s.stage);return}
   if(b.dataset.risk!==undefined)return select(+b.dataset.risk)
   const target=id==='costs'?1:id==='challenge'?2:b.dataset.pageIi
   if(target!==undefined){
     if(!s.product.trim()||!s.market.trim())return note(t('請先填品名和市場。','Enter product and market.'))
     if(+target!==2&&s.focus){s.focus='';s.ref=fresh();s.reply=''}
     return page(+target)
   }
   if(id==='critique'){
     s.focus=roleText().assumption;s.ref=fresh();s.reply='';q('external').open=true
     q('review').replaceChildren();q('msg').textContent='';prompt();q('prompt').focus()
   }
   if(id==='copy'){
     const field=q('prompt'),msg=q('msg')
     if(/(?:sk-[\w-]{12,}|AIza[\w-]{20,}|Bearer\s+[\w.-]{12,})/i.test(field.value))return msg.textContent=t('請先移除疑似憑證。','Remove possible credentials first.')
     try{await navigator.clipboard.writeText(field.value);msg.textContent=t('已複製。貼給 AI 後把 JSON 帶回。','Copied. Run in your AI and paste the JSON here.');q('reply')?.focus()}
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
     }catch{msg.textContent=t('查詢未完成，可改貼回 JSON。','No result. Paste JSON instead.')}
     finally{if(controller===request)controller=null;b.textContent=t('確認送出','Confirm & send')}
   }
   if(id==='read'){
     q('review').replaceChildren()
     try{
       const items=readRisks(s.reply,s.ref)
       q('review').innerHTML=items.map(o=>`<p><b>${esc(o.risk)}</b> · ${esc(o.counter)}<br>${esc(o.url||t('待查','Unknown'))}</p>`).join('')+button('use',t('以此清單取代本次研究','Replace research list'))
       q('msg').textContent=t('格式符合，尚未確認內容。','Format OK. Claims not checked.')
     }catch{q('msg').textContent=t('請使用本案最新指令。核對 ref、欄位、HTTPS 原頁及日期，無來源兩欄均填「待查」。','Use the latest prompt. Check ref, fields, HTTPS and date or use UNKNOWN for both.')}
   }
   if(id==='use'){
     try{s.risks=readRisks(s.reply,s.ref)}catch{return}
     s.reviewed.clear();s.imported=true;select(0)
   }
   if(id==='add'){
     const entry=q('manual').value.trim()
     if(!entry||!s.product.trim()||!s.market.trim()||s.risks.length>=6)return note(t('請填品名、市場和假設。最多六條。','Enter a product, market and hypothesis. Six maximum.'))
     const o=roleText(true)
     s.risks.push({...o,risk:entry,assumption:entry});select(s.risks.length-1)
   }
   if(id==='flip'||id==='undo'){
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
     if(id==='restore'){s.byMode[s.mode]=s.values;s.mode=samples[index].mode;s.values={...samples[index].values}}
     else s.values={}
     s.aligned=false;costs()
   }
   if(id==='save')note(saveLesson(q('lesson').value,t))
   if(id==='apply'&&calc()&&s.aligned&&!s.block){
     const spec=s.spec.trim()||t('同款規格待核','Matching specification pending')
     const riskName=roleText().risk.slice(0,55)
     if(/[<>\u0000-\u001f]/.test(s.product+s.market+spec+riskName)||/(sk-[\w-]{12,}|AIza[\w-]{20,}|Bearer\s+\S+)/i.test(s.product+spec+riskName+s.market+s.origin))return note(t('請移除機密及特殊字元。','Remove secrets and markup.'))
     if(!confirm(t('取代當前試算與談判紀錄？要保留原案請取消，先另存交易檔。','Replace current trial and negotiation history? Cancel and export your original deal first to keep it.')))return
     el.close()
     transfer({product:s.product.trim(),market:s.market.trim(),special:s.spec,origin:s.origin||''},toTable(calc(),spec),{inputs:{...s.values},mode:s.mode,risk:riskName,question:roleText().question})
   }
 }
 el.showModal();page(s.stage)
}