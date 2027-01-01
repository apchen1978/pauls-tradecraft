import {plan,summary,worksheetTerms} from './deal-ticket.js?v=auto'
import {startMia,reviewForMia} from './mia-bridge.js?v=auto'
import {readBook,writeBook} from './book.js?v=auto'
import {brief} from './briefs.js?v=auto'

export function prepare(root,id,zh,current,pinned,origin){
  const t=(z,en)=>zh?z:en,lang=zh?'zh':'en'
  const c=id==='au'?{buyer:'Mia Lawson',face:'lawson',title:t('代存與承購','Storage and ownership'),lines:[]}:brief(id,t)
  const book=readBook()
  const rules=book.rows.filter(r=>(r.caseId??'au')===id)
  const room={version:1,id,A:pinned?plan(id,pinned):null,B:plan(id,current),primary:'B'}
  const own=id==='uk'?[t('兩件禮品合包，簽樣日相差一週。','Two products, one gift set, approvals a week apart.'),t('分開核對傘骨、布料、印刷與背包的簽樣日。','Check dates for frame, fabric, artwork and bag approval separately.'),t('工廠未確認可先做的工序和天數前，不承諾出貨或送達日。','Hold dispatch and arrival dates until the factory confirms which steps can start early and for how long.')]:
    id==='ae'?[t('杜拜飯店，106 公分工程壁布','Dubai · 106 cm contract wallcovering'),t('查同染批與實際簽單人。','Verify lot and signatory.'),t('測報、核色及排程待核，不承諾交期。','Hold dates until report, shade and schedule are verified.')]:
    id==='au'?[c.title,t('確認換色後餘蓋由誰付款。','Who pays for spare lids on a colour change?'),t('書面補償未確認前不降價。','Hold the discount until reimbursement is in writing.')]:
    [c.title,c.lines[0][6],c.lines[0][7]]
  const d=document.createElement('dialog')
  d.className='pre-room'
  d.setAttribute('aria-labelledby','pre-name')
  const card=k=>{
    const row=summary(id,room[k],t)
    return `<button type="button" data-plan="${k}" aria-pressed="${k==='B'}"><small>${pinned?k:t('本案','Current')}</small>
      <span>${row.label}</span><b>${row.value}</b><em>${row.note}</em></button>`
  }
  d.innerHTML=`<div class="pre-head"><img src="${c.face}-neutral-480.webp" alt=""><div>
    <small>TRADE RADAR　/　WELL SAID</small><h2 id="pre-name">${t('和 ','Meet ')}${c.buyer}${t(' 上桌','')}</h2></div><button data-close aria-label="${t('關閉','Close')}">×</button></div>
    <div class="pre-content">
    <div data-setup>
    <p class="dj-pre"></p>
    <h3>${pinned?t('你想先談哪一案？','Which plan will you lead with?'):t('把目前方案交給私人教練','Take this plan to your coach')}</h3>
    <div class="pre-pair">${pinned?card('A'):''}${card('B')}</div>
    <p data-lead></p>
    <label>${t('本次帶入的準則','Choose one private rule')}<select><option>${t('本案示範準則','Use the case rule')}</option></select></label>
    <div class="pre-note"></div>
    <p>${t('只把本案試算選項與這條準則交給 Well Said 本機教練。買家只看到原始來信與你說出口的話。示範勾選不算核准。','Your plans and this rule go to the local coach. The buyer sees the opening request and spoken turns only. Checked boxes are not approvals.')}</p></div>
    <form hidden><h3>${t('核對復盤，另存新版','Review before saving a new rule')}</h3>
    <p data-old></p><label>${t('下次先問','Ask next')}<textarea name="question" maxlength="360" rows="3"></textarea></label>
    <label>${t('還不能答應的事','Hold until')}<textarea required name="hold" maxlength="360" rows="4"></textarea></label></form>
    <p role="status"></p>
    <div class="pre-acts"><button data-stop>${t('取消','Cancel')}</button><button data-go></button></div></div>`
  const $=s=>d.querySelector(s),status=$('[role=status]'),form=$('form'),go=$('[data-go]'),menu=$('select')
  if(origin?.proposal){
    menu.options[0].textContent=t('選定替代案 · 試談第一問','Selected alternative · opening question')
    const note=document.createElement('p')
    note.textContent=t('A 是比較基準，B 只帶可表示的條件。新構想透過英文追問交接，不代填未報費用。','A is the base. B contains supported terms only. The question frames the new proposal without guessing costs.')
    note.className='ad-basis'
    const same=JSON.stringify(room.A)===JSON.stringify(room.B)
    if(same)note.textContent=t('兩案可交接的條件相同。這次只帶新問題去談，不代表交期或價格已改變。','Both plans have identical supported terms. Negotiate the new question, with no assumed change in delivery or price.')
    if(origin.scope)note.textContent+=' '+origin.scope+' · '+origin.stress+t('（壓測假設不帶入）',' (stress assumptions stay here)')
    menu.parentElement.after(note)
  }
  for(const [i,r] of rules.entries())menu.add(new Option((i+1)+' · '+r.when.slice(0,70)))
  let data,stop,stage='setup'
  function edit(){
    const {when,check,hold,question}=rules[menu.selectedIndex-1]||(room.primary==='B'&&origin?.proposal)||{when:own[0],check:own[1],hold:own[2],question:''}
    data={room,when,check,hold,question,...worksheetTerms(id,room[room.primary])}
    if(id==='au'){
      const share=data.share,cut=Number(data.cut)
      Object.assign(data,{holdCents:19000,netCents:19000-cut*3300+share*560,exposureCents:56000})
    }
    $('.pre-note').textContent=[when,check,hold,question].filter(Boolean).join('\n')
    $('[data-lead]').textContent=pinned?t('主案 '+room.primary+'，另一案只作備案。','Lead with '+room.primary+'. Keep the alternative in reserve.'):t('要做對照，請先回交易室保留方案 A。','To compare, pin A in the deal room first.')
    for(const btn of d.querySelectorAll('[data-plan]'))btn.setAttribute('aria-pressed',String(btn.dataset.plan===room.primary))
    go.textContent=t('確認，開啟 Well Said ↗','Confirm and open Well Said ↗')
  }
  menu.onchange=edit
  for(const btn of d.querySelectorAll('[data-plan]'))btn.onclick=()=>{room.primary=btn.dataset.plan;edit()}
  function update(state,review){
    const busy=['waiting','connected'].includes(state)
    go.hidden=busy
    menu.disabled=busy
    for(const btn of d.querySelectorAll('[data-plan]'))btn.disabled=busy
    $('[data-stop]').textContent=busy?t('中斷接力','Disconnect'):t('取消','Cancel')
    status.textContent=({
      waiting:t('等待私人教練…','Connecting…'),connected:t('請保留此頁，五回合後可送回復盤。','Keep this tab open for the review.'),
      blocked:t('新分頁被擋，允許後可再試。','Allow pop-ups and retry.'),timeout:t('未連線，請關閉新分頁後重試。','Close the other tab and retry.'),
      invalid:t('版本或條件不符，請重載兩頁。','Check the terms and refresh both pages.'),cancel:t('連線已結束，未儲存。','Disconnected. Nothing saved.')
    })[state]||''
    if(state!=='review')return
    if(room.primary==='B'&&menu.selectedIndex===0)origin?.onReview?.(review)
    stage='review'
    $('[data-setup]').hidden=true
    form.hidden=false
    $('[data-old]').textContent=t('原暫緩條件 · ','Original hold · ')+data.hold
    form.elements.hold.value=review.hold
    form.elements.question.value=review.question
    go.textContent=t('另存至 My Trade Playbook','Save new Playbook rule')
    form.elements.question.focus()
  }
  go.onclick=()=>{
    if(stage==='setup'){stop=startMia(data,lang,update);return}
    if(stage==='done')return
    if(!form.reportValidity())return
    const changes=reviewForMia({type:'mia:review',v:1,hold:form.elements.hold.value,question:form.elements.question.value})
    if(!changes){status.textContent=t('請填妥暫緩條件。','Complete the hold rule.');return}
    const outcome=writeBook(book,[{...data,...changes,lang,id:crypto.randomUUID()},...book.rows])
    if(outcome!=='ok'){
      status.textContent=t('未儲存。手冊可能已更新、已滿或無法寫入，請先複製文字。','Not saved. Book changed, full or unavailable. Copy the text first.')
      return
    }
    stage='done';go.hidden=true;form.hidden=true
    status.textContent=t('已另存新版，原準則保留。','New rule saved. Original preserved.')
    const a=document.createElement('a')
    a.href='negotiation/?lang='+lang+'&case='+id+'#library'
    a.textContent=t('開啟 My Trade Playbook','Open My Trade Playbook')
    a.target='_blank';a.rel='noopener'
    status.append(' ',a)
    $('[data-stop]').textContent=t('完成','Done')
  }
  d.onclose=()=>{stop?.();d.remove()}
  $('[data-close]').onclick=$('[data-stop]').onclick=()=>d.close()
  const firm=c.firm||'Wattle Dispatch'
  const intro=d.querySelector('.dj-pre')
  if(intro)intro.textContent=t('模擬詢單 · ','Practice · ')+firm+' · '+(origin?.held?t('仍在暫緩名單。','Still on hold.'):origin?.alternate?t('查證窗口不會換掉本案買家。','A different research contact does not change this buyer.'):t('新分頁開啟，保留本頁。','Opens in a new tab. Keep this one open.'))
  root.append(d);edit();d.showModal()
}
