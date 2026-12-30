import {caption} from './deal-ticket.js?v=auto'
import {brief as lookup} from './briefs.js?v=auto'
import {describe} from './scene.js?v=auto'
import {products} from './terms.js?v=auto'
import {briefForMia,startMia,reviewForMia} from './mia-bridge.js?v=auto'
import {compare,usd} from './model.js?v=auto'

export function presentMia({row,sample,t,language,save,afterSave}){
  const dialog=document.getElementById('miaDesk')
  if(dialog.open)return
  const brief=briefForMia(row)
  const other=brief?.caseId&&lookup(brief.caseId,t)
  const figures=brief&&!other&&compare(sample,brief.cut,brief.share)
  const consistent=other||figures&&figures.hold===row.holdCents&&figures.net===row.netCents&&figures.exposure===row.exposureCents
  const name=other?t(...products[brief.caseId]):t('澳洲白馬保溫瓶','Australian bottle case')
  const cancel=t('取消','Cancel')
  const header=`<div class="mia-top">
    <img src="../${other?other.face+'-neutral':'lawson-review'}-480.webp" alt="" width="56" height="56">
    <div><small>WELL SAID　 /　 ${other?other.buyer:'MIA LAWSON'}</small>
    <h2 id="miaTitle">${t('帶這條上談判桌','Take this rule to the table')}</h2></div></div>`
  dialog.innerHTML=header+(consistent?`
    <div class="mia-content">
      <p class="mia-overline">${name} · ${t('合成示範','Simulation')}</p>
      <p class="mia-ask">${brief.room?name:other?other.hook:t('Mia 要求首批降價 5%，只答應代存 700 個瓶蓋。','Mia wants 5% off the first lot. She offers storage for 700 lids only.')}</p>
      <div class="mia-local">
        <h3>${t('私下備忘 · 只給你的教練','Private notes · Your coach only')}</h3>
        <p>${brief.room?caption(brief.room,t):other?describe(brief,t):`${t('試談讓價 ','Discount ')}${brief.cut}%　·　${t('假設補償 ','Assumed recovery ')}${brief.share}%　·　${t('試算剩餘 ','Modelled balance ')}${usd(figures.net)}`}</p>
        <dl>${[['when',t('遇到','When')],['check',t('先查','Check')],['hold',t('先暫緩','Hold')],['question',t('追問草稿','Draft question')]].map(([key,title])=>`<div><dt>${title}</dt><dd data-mia-field="${key}"></dd></div>`).join('')}</dl>
      </div>
      <p class="mia-disclosure">${t('確認後，這一條準則、追問與試算條件會交給新分頁 Well Said 的本機教練。買方只看到案件來信和你選擇說出口的話。請先移除機密與個資。','Only this rule, draft question and trial settings go to the local coach in a new Well Said tab. The buyer sees the case and what you choose to say. Remove confidential and personal details first.')}</p>
      <form id="miaReview" hidden>
        <p>${t('這是練習後的草稿。確認後另存，保留原始試算和舊筆記。','Check the draft before saving a separate rule. The original figures and notes stay intact.')}</p>
        <label for="miaQuestion">${t('下次我會這樣問','My next question')}</label>
        <textarea id="miaQuestion" rows="3" maxlength="360"></textarea>
        <label for="miaHold">${t('什麼情況要停下來，由人決定','When to stop for a human decision')}</label>
        <textarea id="miaHold" rows="3" required maxlength="360"></textarea>
      </form>
    </div>`:'')+`
    <div class="mia-actions">
      <p id="miaStatus" role="status"></p>
      <div class="row"><button type="button" id="miaCancel" autofocus>${cancel}</button>
        <button type="button" class="primary" id="miaOpen" hidden>${t('確認，開啟 Well Said','Confirm and open Well Said')} ↗</button>
        <button type="submit" form="miaReview" class="primary" id="miaSave" hidden>${t('另存新準則','Save as new rule')}</button>
      </div>
    </div>`
  const get=id=>dialog.querySelector('#'+id)
  const status=get('miaStatus'),open=get('miaOpen'),close=get('miaCancel')
  let stop
  dialog.onclose=()=>{stop?.();dialog.replaceChildren()}
  close.onclick=()=>dialog.close()
  if(!consistent){
    status.textContent=brief?t('舊試算與現行條件不同。請先回案例核對，再以目前設定開啟。','Saved figures differ from today’s case. Check the figures and use the current draft.'):t('請先填妥「遇到、先查、暫緩」三欄，並確認試算完整。追問可留白。','Complete When, Check and Hold and verify the figures. The draft question is optional.')
    dialog.showModal()
    return
  }
  for(const el of dialog.querySelectorAll('[data-mia-field]')){
    el.textContent=brief[el.dataset.miaField]||t('留到現場再問','Ask during the session')
  }
  const messages={
    blocked:t('瀏覽器未能開啟新分頁。請允許彈出視窗再試。','Allow pop-ups for this page and try again.'),
    timeout:t('未能連上 Well Said。請關閉未連線的分頁再試。','Could not reach Well Said. Close the disconnected tab and retry.'),
    waiting:t('正在等 Well Said 開啟，請保留此頁。','Waiting for Well Said. Keep this page open.'),
    connected:t('已交給教練。請在 Well Said 練習並帶回復盤，保留此頁。','The coach has your notes. Keep this page open and return your review from Well Said.'),
    cancel:t('連線已結束。原準則與草稿都保留。','Session ended. Your rule and draft are unchanged.'),
    invalid:t('請核對準則與試算。','Please check your rule and figures.')
  }
  function state(key,data){
    const busy=key==='waiting'||key==='connected'
    open.hidden=busy||key==='review'
    close.textContent=busy?t('中斷接力','Disconnect'):cancel
    status.textContent=messages[key]||''
    if(!open.hidden)open.textContent=t('重新開啟 Well Said','Retry Well Said')+' ↗'
    if(key!=='review')return
    get('miaTitle').textContent=t('把復盤帶回手冊','Review your new rule')
    dialog.querySelector('.mia-disclosure').hidden=true
    get('miaQuestion').value=data.question
    get('miaHold').value=data.hold
    get('miaReview').hidden=false
    get('miaSave').hidden=false
    get('miaReview').scrollIntoView({block:'nearest'})
    get('miaQuestion').focus({preventScroll:true})
  }
  open.hidden=false
  open.onclick=()=>{if(!open.hidden)stop=startMia(brief,language,state)}
  get('miaReview').onsubmit=e=>{
    e.preventDefault()
    if(get('miaSave').hidden)return
    const edit=reviewForMia({type:'mia:review',v:1,question:get('miaQuestion').value,hold:get('miaHold').value})
    if(!edit){
      status.textContent=t('請填妥暫緩條件，每欄最多 360 字。','Provide a hold condition. Each field allows 360 characters.')
      return
    }
    const error=save({...brief,...edit,id:crypto.randomUUID(),lang:row.lang,
      ...(other?{}:{holdCents:figures.hold,netCents:figures.net,exposureCents:figures.exposure})})
    if(error){status.textContent=error;return}
    dialog.close()
    afterSave()
  }
  dialog.showModal()
  dialog.scrollTop=0
}
