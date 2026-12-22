// The way in: four steps that name what each part of the page is for, one thing to do now, and the buyer
// brought up beside the list. Reads and presses what is already on the page; owns no terms and no scores.
const steps=[['Choose a product','選產品'],['Change the terms','改供貨條件'],['See who to check first','看先查誰'],['Practise with the buyer','和買家練習']]

// term: which quick field to change, and to what. It is the change that tells each market's story.
const guides={
  ae:{term:[0,'106'],try:['Offer 106 cm only','只供 106 cm'],name:['Layla Haddad','Layla Haddad'],art:'haddad',box:'wallRehearsal',ask:['How do you compare the rolls before they leave?','貴公司出貨前，怎麼比對每一卷？']},
  de:{term:[0,'finished'],try:['Sell finished curtains only','只供成品簾'],name:['Jens Albrecht','Jens Albrecht'],art:'albrecht',box:'curtainRehearsal',ask:['Was the test done on a finished curtain, or only on the fabric?','測的是做好的窗簾，還是只有布？']},
  us:{term:[0,'none'],try:['Send no spare parts','不附備品'],name:['Ray Coleman','Ray Coleman'],art:'coleman',box:'luggageRehearsal',ask:['Who pays the postage?','郵資誰付？']},
  sg:{term:[0,'500'],try:['Raise the MOQ to 500','起訂量改成 500'],name:['Marcus Tan','Marcus Tan'],art:'tan',box:'backpackRehearsal',ask:['Is that leaving your factory, or arriving at my warehouse in Singapore?','是出廠，還是到我新加坡的倉庫？']},
  jp:{term:[0,'300'],try:['Raise the MOQ to 300','起訂量改成 300'],name:['Haruka Sato','佐藤 遥'],art:'sato',box:'petRehearsal',ask:['could you confirm the minimum per colour and the restock lead time?','可以先確認每色最低量和補貨時間嗎？']},
  uk:{term:[0,'made'],try:['Make a new umbrella','新做整把傘'],name:['Eleanor Shaw','Eleanor Shaw'],art:'shaw',box:'umbrellaRehearsal',ask:['How would you handle two samples?','兩份樣品，您打算怎麼安排？']}
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])

// Done marks are kept per product for this visit only. Nothing is stored and nothing is scored.
const seen=new Map()
let current=null
export function markStep(step,market=current){
  if(!market) return
  if(!seen.has(market)) seen.set(market,new Set([1]))
  seen.get(market).add(step)
}
export const forgetSteps=()=>seen.clear()

// state: {market, zh, lead, paused}
export function renderSteps(rail,card,state){
  const {market,zh,lead,paused}=state, g=guides[market]
  current=market??null
  rail.hidden=!g
  card.hidden=!g
  if(!g) return
  markStep(1)
  const t=(en,cn)=>zh?cn:en, p=pair=>esc(pair[zh?1:0]), done=seen.get(market)
  const now=[2,3,4].find(n=>!done.has(n))??5
  const say={
    2:[market==='uk'?t('Change what you supply. The buyer’s first question changes with it.','換一種供貨方式，買家的第一個問題會跟著變。'):t('Try one change and watch who comes first.','改一個條件，看排第一的會不會換人。'),t('Try: ','試試：')+p(g.try),'try'],
    3:[lead?t(`${esc(lead)} is first. Open it to see why and what to ask.`,`現在先查 ${esc(lead)}。點開看原因和第一句該問什麼。`):t('Nobody fits yet. Change a term, or hold.','目前沒有合適的對象。改一項條件，或先暫緩。'),lead?t('Open the company','打開這家公司'):t('Reset the terms','還原條件'),lead?'open':'reset'],
    4:[t(`Before you quote, hear what ${p(g.name)} may ask.`,`報價前，先聽聽 ${p(g.name)} 可能怎麼問。`),t('Start the talk','開始對話'),'talk'],
    5:[t('One full round done. Try another product.','走完一輪了。換一個產品試試。'),t('Next product','下一個產品'),'next']
  }[now]
  const html=`<ol>${steps.map((s,i)=>{const n=i+1,on=n===now;return `<li class="${done.has(n)?'is-done':''}${on?' is-now':''}"><button type="button" data-step="${n}"${on?' aria-current="step"':''}><i aria-hidden="true">${done.has(n)&&!on?'✓':n}</i><span>${p(s)}</span>${done.has(n)?`<span class="sr">${t('done','已完成')}</span>`:''}</button></li>`}).join('')}</ol>
    <p class="step-now"><span role="status">${say[0]}</span><button type="button" data-step-do="${say[2]}">${say[1]}</button></p>`
  if(rail.dataset.html!==html){rail.dataset.html=html;rail.innerHTML=html}
  rail.setAttribute('aria-label',t('How to use this page','怎麼用這一頁'))
  const talk=`<img src="${g.art}-neutral-480.webp" width="52" height="52" alt=""><div><small>${t('Step 4 · Simulated buyer','第 4 步 · 模擬買家')}</small><b>${p(g.name)}</b><p>${t('“','「')}${esc((s=>s[0].toUpperCase()+s.slice(1))(g.ask[zh?1:0]))}${t('”','」')}</p></div>
    <button type="button" data-step-do="talk" ${paused?'disabled':''}>${paused?t('Company excluded','公司已排除'):t('Practise','開始練習')}</button>`
  card.classList.toggle('is-now',now===4)
  if(card.dataset.html!==talk){card.dataset.html=talk;card.innerHTML=talk}
}

// act: {products, terms, open, reset, next}
export function bindSteps(root,act){
  root.addEventListener('click',e=>{
    const step=e.target.closest('[data-step]')?.dataset.step, what=e.target.closest('[data-step-do]')?.dataset.stepDo
    const g=guides[current]
    if(!g||(!step&&!what)) return
    if(step==='1') return act.products()
    if(step==='2') return act.terms()
    if(step==='3'||what==='open') return act.open()
    if(what==='try') return act.terms(g.term)
    if(what==='reset') return act.reset()
    if(what==='next') return act.next()
    const box=document.getElementById(g.box)
    box.querySelector('.rh-start')?.click()
    box.scrollIntoView({block:'start'})
    box.querySelector('.rh-line,.rh-note')?.focus?.({preventScroll:true})
  })
}
export const teasers=Object.fromEntries(Object.entries(guides).map(([k,g])=>[k,g.ask]))
