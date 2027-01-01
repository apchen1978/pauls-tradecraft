import {nextMatch} from './guided-model.js?v=auto'
import {encodeDraft,decodeDraft} from './room-draft.js?v=auto'
import {esc} from '../lesson/desk.js?v=1'

const key='traderadar.room63.v1'
function read(type){
 try{return window[type].getItem(key)}catch{return null}
}
export function room(t,snapshot,restore,incoming){
 const $=s=>document.querySelector(s)
 const modal=document.createElement('dialog')
 modal.className='vault63'
 modal.setAttribute('aria-labelledby','vault-title')
 document.body.append(modal)
 const tab='sessionStorage',disk='localStorage'
 let auto=false,last='',message=''
 const tell=text=>{message=text;const el=$('#room-msg');if(el)el.textContent=text}
 const label=()=>auto?t('分頁暫存中','Tab save on'):t('儲存與續做','Save & resume')
 function draw(){
   const stored=read(disk)
   modal.innerHTML=`<small>MY DEAL ROOM</small><h2 id="vault-title">${t('留住這筆生意','Keep your work')}</h2>
   <p>${t('儲存本案產品、公開線索、報價、還價版本及財務欄位，不含私人底線。含商業數字，請在私人裝置使用。不存金鑰、原信、對話或核准權。','Includes this brief, leads, quotes, versions and finance inputs, excluding private limits. Use a private device. Excludes keys, original email, chat and approvals.')}</p>
   <button data-vault="tab">${auto?t('停止並清除分頁暫存','Turn off & clear tab copy'):t('開啟分頁暫存，重新整理可續做','Enable tab recovery on refresh')}</button>
   <button data-vault="save">${stored?t('更新本機存檔','Update device copy'):t('另存到這台裝置','Save on this device')}</button>
   ${stored?`<button data-vault="load">${t('載入本機存檔','Load device copy')}</button><button data-vault="remove">${t('刪除本機存檔','Delete device copy')}</button>`:''}
   <button data-vault="export">${t('匯出交易檔案','Export deal file')} ↓</button>
   <label class="room-file">${t('載入交易檔案','Import deal file')} ↑<input id="room-file" type="file" accept=".json,application/json"></label>
   <p>${t('分頁暫存只保留目前這筆。換案前請另存。本機只有一份手動存檔。檔案未加密，載入後請重新核對。','Tab recovery keeps one active case. Save before switching. One manual device copy. Files are unencrypted. Recheck imported assumptions.')}</p>
   <p id="room-msg" role="status">${esc(message)}</p><button data-vault="close">${t('回到交易','Resume')}</button>`
 }
 function error(){tell(t('無法讀寫。請檢查資料、敏感字串或儲存權限。未覆蓋原檔。','Check fields, sensitive strings and storage permissions. Existing save unchanged.'))}
 function store(){
   if(!auto)return
   try{
     const data=encodeDraft(snapshot())
     if(data!==last){sessionStorage.setItem(key,data);last=data}
   }catch{
     auto=false
     const el=$('#room-save')
     if(el)el.textContent=t('暫存失敗 · 請檢查','Save failed · Check')
     error()
   }
 }
 function apply(data){
   const d=decodeDraft(data)
   if(!confirm(t('載入會取代目前工作，已核符合的規格需重查。確定載入？','Replace the current workspace? Recheck the specification after loading.')))return
   if($('#run')?.disabled)return tell(t('請先結束搜尋。','Finish the search first.'))
   restore(d);paint()
   modal.close()
   store()
 }
 modal.addEventListener('click',e=>{
   const op=e.target.dataset.vault
   if(!op)return
   try{
     if(op==='close')return modal.close()
     if(op==='tab'){
       if(auto){sessionStorage.removeItem(key);sessionStorage.removeItem('traderadar.insider.session.1');auto=false;last=''}
       else{last=encodeDraft(snapshot());sessionStorage.setItem(key,last);auto=true}
       $('#room-save').textContent=label()
       tell(auto?t('已開啟。重新整理後可繼續。','Tab recovery enabled.'):t('已關閉，目前的工作仍保留。','Off. Current inputs remain.'))
     }
     if(op==='save'){
       if(read(disk)&&!confirm(t('要取代這台裝置的舊存檔嗎？','Replace the saved copy?')))return
       localStorage.setItem(key,encodeDraft(snapshot()))
       tell(t('已存入本機。後續修改請再按更新。','Saved. Update again after further changes.'))
     }
     if(op==='load')return apply(read(disk))
     if(op==='remove'&&confirm(t('只刪本機存檔，保留目前畫面？','Delete device copy and retain current work?'))){
       localStorage.removeItem(key);tell(t('已刪除本機存檔。目前的試算仍在。','Device copy deleted. Current calculations remain.'))
     }
     if(op==='export'){
       const a=document.createElement('a')
       a.href=URL.createObjectURL(new Blob([encodeDraft(snapshot())],{type:'application/json'}))
       a.download='TradeRadar-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json'
       a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
       tell(t('已產生交易檔案，請妥善保管。','File created. Keep it private.'))
     }
     draw()
   }catch{error()}
 })
 modal.onchange=async e=>{
   const file=e.target.files?.[0]
   if(!file)return
   try{if(file.size>200000)throw Error();apply(await file.text())}catch{error()}
   e.target.value=''
 }
 const open=()=>{draw();modal.showModal()}
 function progress(){
   const d=snapshot(),m=d.match,c=m?.plan,f=c?.finance
   const [buy,sell]=d.counts
   const live=m&&(m.trial?m.demo:m.real)
   const review=f?.book?.review
   const active=live&&(m.trial||['qty','days','price'].some(k=>live.order[k])||live.bids.some(b=>b.unit||b.moq||b.offer))
   const status=active?nextMatch(live):null
   const step=review?.stage||f?.stage||(c?4:status?.step||(buy||sell?2:1))
   return {d,m,c,f,buy,sell,review,active,status,step}
 }
 function paint(){
   const host=$('#room63')
   if(!host)return
   const {d,m,c,f,buy,sell,review,active,status,step}=progress()
   const action={qty:t('補承購量','Add quantity'),spec:t('核對買方規格','Check specification'),days:t('補到貨期限','Add deadline'),price:t('補買方單價上限','Add buyer cap'),bid:t('補齊一份廠價','Complete one quote')}
   const next=review?t('續評方案 ','Resume ')+String.fromCharCode(67+review.chosen):f?.stage===6?t('繼續主管簡報','Resume brief'):f?.stage===5?t('繼續匯率試算','Resume FX'):c?t('繼續方案 C','Resume plan C'):status?.missing?action[status.missing]:active?t('繼續比較與談判','Continue negotiation'):buy&&sell?t('開始供需匹配','Compare offers'):buy?t('接著找工廠','Find a factory'):sell?t('接著找買家','Find a buyer'):d.started?t('查看搜尋建議','View search brief'):t('填我的產品','Enter my product')
   const stages=t(['產品','供需','談判','資金','匯率','簡報'],['Product','Match','Terms','Cash','FX','Brief'])
   const prompts=t(['先確認產品和目標市場','核對規格、數量與到貨日','哪些條件還沒談妥？','尾款前要墊多少？','讓價後還守得住底線嗎？','還缺哪份證據才能送審？'],['Check the product and market','Check specs, volume and arrival','Which terms are still open?','How much cash is tied up?','Does the margin survive a discount?','What evidence is missing?'])
   const tip=prompts[step-1]??prompts[0]
   const html=`<div class="room63-top"><strong>MY DEAL ROOM</strong><button id="room-save">${label()}${read(disk)?' · 1':''}</button></div>
   <div class="room63-steps">${stages.map((s,i)=>`<span ${i+1===step?'aria-current="step"':''}><small>0${i+1}</small>${s}</span>`).join('')}</div>
   ${(active||buy||sell||d.started)&&(!status?.missing||c)?`<p class="room63-focus">${tip}</p>`:''}
   <div class="room63-bottom"><span>${t('買家','Buyers')} <b>${buy}</b>　${t('工廠','Factories')} <b>${sell}</b> · ${m?.trial?t('示範中','Example'):t('線索待查','Unchecked')}</span><button id="room-go">${next} →</button></div>`
   if(host.dataset.view!==html){host.innerHTML=html;host.dataset.view=html}
   $('#room-go').onclick=()=>{
     // A click can precede the debounced repaint after closing the quote dialog.
     const {d,c,active,buy,sell,status}=progress()
     if(c||active||buy&&sell){
       const b=$('#quick-match')
       b.dataset.resume=c?'yes':'no'
       b.click();delete b.dataset.resume
       if(!c&&status?.missing)document.querySelector('.md[open] [data-jump=need]')?.click()
     }
     else if(buy||sell)$('[data-side="'+(buy?1:0)+'"]').click()
     else if(d.started)$('#jump-advice').click()
     else $('#edit-own').click()
   }
   $('#room-save').onclick=open
   const route=$('#route63')
   if(route){
     route.hidden=!(buy||sell)
     route.textContent=next+' →'
     route.onclick=$('#room-go').onclick
   }
 }
 // Only observe user actions in this desk. Session saves contain whitelisted fields, never the DOM.
 let tick
 function changed(){
   clearTimeout(tick)
   tick=setTimeout(()=>{store();paint()},60)
 }
 document.addEventListener('roomchange',changed)
 for(const name of ['input','change','click','close'])document.addEventListener(name,e=>{
   if(e.target.closest?.('.vault63')||e.target.id==='key')return
   if(e.target.closest?.('[data-room-save]'))open()
   changed()
 },true)
 window.addEventListener('pagehide',store)
 return {paint,init(){
   const raw=read(tab)
   if(!incoming&&raw){
     try{const d=decodeDraft(raw,false);auto=true;history.scrollRestoration='manual';restore(d);paint();requestAnimationFrame(()=>window.scrollTo({top:0,behavior:'instant'}))}catch{error()}
   }
   paint()
 }}
}