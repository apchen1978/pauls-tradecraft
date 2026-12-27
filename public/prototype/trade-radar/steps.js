// The answer first: who to look for, the first question and why, then one thing to do next. Reads and presses
// what is already on the page; owns no terms and no scores.
import {easyTop} from './easy.js?v=auto'
import {verdictHtml} from './first-look.js?v=auto'

const steps=[['Product','選產品'],['Supply terms','改條件'],['First company','看先找誰'],['Buyer practice','和買家練習']]

// term: the one change that tells each market's story. ask: a real line from that buyer's conversation.
const guides={
  ae:{firm:'Dune Meridian',item:['This wallpaper','這款壁紙'],term:['#wallWidth','106'],try:['Try: offer 106 cm only','試試：只供 106 公分'],name:['Layla Haddad','Layla Haddad'],art:'haddad',box:'wallRehearsal',ask:['How do you compare the rolls before they leave?','貴公司出貨前，怎麼比對每一卷？']},
  de:{firm:'Havel Day',item:['This curtain','這款窗簾'],term:['#curtainSupply','finished'],try:['Try: finished curtains only','試試：只供成品簾'],name:['Jens Albrecht','Jens Albrecht'],art:'albrecht',box:'curtainRehearsal',ask:['Was the test done on a finished curtain, or only on the fabric?','測的是做好的窗簾，還是只有布？']},
  us:{firm:'Aster Reach',item:['This suitcase','這只行李箱'],term:['#luggageSpares','none'],try:['Try: no spare parts','試試：不附備品'],name:['Ray Coleman','Ray Coleman'],art:'coleman',box:'luggageRehearsal',ask:['Who pays the postage?','郵資誰付？']},
  sg:{firm:'Quay Trail',item:['This backpack','這只背包'],term:['#moq','500'],try:['Try: MOQ 500','試試：起訂量 500'],name:['Marcus Tan','Marcus Tan'],art:'tan',box:'backpackRehearsal',ask:['Is that leaving your factory, or arriving at my warehouse in Singapore?','是出廠，還是到我新加坡的倉庫？']},
  jp:{firm:'Pebble Paw Select',item:['This pet bowl','這個水碗'],term:['#petMoq','300'],try:['Try: MOQ 300','試試：起訂量 300'],name:['Haruka Sato','佐藤 遥'],art:'sato',box:'petRehearsal',ask:['could you confirm the minimum per colour and the restock lead time?','可以先確認每色最低量和補貨時間嗎？']},
  uk:{firm:'Alder Quay Gifts',item:['This umbrella','這把傘'],term:['[data-umbrella-supply]','made'],try:['Try: a new umbrella','試試：新做整把傘'],name:['Eleanor Shaw','Eleanor Shaw'],art:'shaw',box:'umbrellaRehearsal',ask:['How would you handle two samples?','兩份樣品，您打算怎麼安排？']},
  au:{firm:'Wattle Dispatch',item:['This bottle','這款保溫瓶'],term:['#flaskRoute','lids'],try:['Try: bank lids only','試試：只多做蓋'],name:['Mia Lawson','Mia Lawson'],art:'lawson',box:'flaskRehearsal',ask:['If the client changes its brand colour next year, whose lids are they?','如果明年客戶換了品牌色，舊蓋算誰的？']},
  'tools-us':{firm:'Heartland Tool Supply',item:['These Taiwan-made tools','這款 MIT 五金工具'],term:['#toolsDutyShare','0'],try:['Try: FOB / 0% duty share','試試：買方自理關稅（0%）'],name:['Dave Miller','Dave Miller'],art:'miller',box:'toolsRehearsal',ask:['Can your Taiwan factory hold US$28 DDP and split the import duty 50/50?','你們台灣廠能守住 DDP US$28，並且把進口關稅對半分攤嗎？']}
}
export const teasers=Object.fromEntries(Object.entries(guides).map(([k,g])=>[k,g.ask]))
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
// The products whose terms were changed in this visit, in that order.
export const triedMarkets=()=>[...seen].filter(([,s])=>s.has(2)).map(([k])=>k)

// state: {market, zh, easy, peek:{name,text}|null, brief, lead:{name,where,role,tier,tierText,ask}|null, complete, terms, why (trusted), fits, fit:{ok,of,was}|null, paused}
export function renderSteps(host,card,state){
  const {market,zh,lead,paused,easy}=state, g=guides[market]
  current=market??null
  host.hidden=!g
  card.hidden=!g
  if(!g) return
  markStep(1)
  const t=(en,cn)=>zh?cn:en, p=pair=>esc(pair[zh?1:0]), done=seen.get(market)
  // The easy view already shows the first company, so its step is done as soon as a term has changed.
  // When a story has already set the supply terms, go straight to evidence.
  const reviewStory=state.fromStory&&!easy&&!done.has(3)&&lead
  if(reviewStory) done.add(2)
  const now=[2,3,4].find(n=>!done.has(n)&&!(easy&&n===3&&lead))??5
  // The fixed rehearsal is a separate simulated buyer, not a new recommendation.
  const separatePractice=Boolean(lead&&lead.name!==g.firm)
  const [text,act]={
    2:[p(g.try),'try'],
    3:reviewStory?[t(`Check the evidence for ${esc(lead.name)}`,`查 ${esc(lead.name)} 的證據`),'evidence']:lead?[t('Open this company','打開這家公司'),'open']:[t('Reset the terms','還原條件'),'reset'],
    4:[t(`${separatePractice?'Separate practice:':'Practise with'} ${p(g.name)}<span class="ans-firm"> (${esc(g.firm)})</span>`,separatePractice?`獨立模擬：${esc(g.firm)} 的 ${p(g.name)}`:`和 ${esc(g.firm)} 的 ${p(g.name)} 練習`),'talk'],
    5:[t('Next product','下一個產品'),'next']
  }[now]
  const cell=(cls,k,v)=>`<div class="${cls}"><dt>${k}</dt><dd>${v}</dd></div>`
  // What the last change cost or won, as a number: one mark for each company the desk tested.
  const f=state.fit, moved=f&&f.was!=null&&f.was!==f.ok, n=moved?`${f.was} → ${f.ok}`:f?.ok
  const count=f?`<span class="ans-fit${moved?' is-moved':''}">${t(`<b>${n}</b> of ${f.of} tested fit`,`試算 ${f.of} 家，符合 <b>${n}</b> 家`)}<i aria-hidden="true">${Array.from({length:f.of},(_,i)=>`<u class="${i<f.ok?'on':moved&&i<f.was?'lost':''}"></u>`).join('')}</i></span>`:''
  const answer=lead?
      cell('ans-who',`<span>${t(`${p(g.item)}: look for`,`${p(g.item)}，先找`)}</span>${count}`,`<strong>${esc(lead.name)}</strong><span class="ans-tags"><span class="ans-where">${esc(lead.where)}</span><span>${esc(lead.role)}</span>${easy?'':`<span class="ans-tier" data-tier="${esc(lead.tier)}">${esc(lead.tier)} · ${esc(lead.tierText)}</span>`}<span class="ans-sample">${t('Sample company','示範企業')}</span></span>`)
      +cell('ans-ask',t('First question','第一句問')+`<button type="button" class="quick-card" aria-haspopup="dialog" hidden>${t('View card','看商機卡')} ↗</button>`,esc(lead.ask))
      +cell('ans-why',t('Why','為什麼'),(easy?state.brief:state.why)||esc(state.fits))
      +(easy?verdictHtml(state.verdict,zh):'')
      +(easy?cell('ans-peek',state.peek?esc(state.peek.name):t('And the others?','別家呢？'),state.peek?esc(state.peek.text):t('Press a dot on the radar to see why it sits there.','點雷達上的圓點，看它為什麼排在那裡。')):'')
    :cell('ans-who',`<span>${t(`${p(g.item)}: look for`,`${p(g.item)}，先找`)}</span>${state.complete?count:''}`,`<strong>${state.complete?t('Nobody yet','目前沒有合適的對象'):t('Not ready','還不能判斷')}</strong>`)
      +cell('ans-ask',t('Next','下一步'),state.complete?t('It is fine to hold. Change one term, or keep the lead and wait. Do not quote yet.','可以先暫緩。改一項條件，或先留著線索，暫時不要報價。'):t('Hold for now. Fill in the missing number first.','先暫緩，把空白的數字補上。'))
      +(state.why?cell('ans-why',t('Why','為什麼'),state.why):'')+(easy?verdictHtml(state.verdict,zh):'')
  const html=`${easy?easyTop(market,zh,done.has(2)):''}<ol>${steps.map((s,i)=>{const n=i+1,on=n===now;return `<li class="${done.has(n)?'is-done':''}${on?' is-now':''}"><button type="button" data-step="${n}"${on?' aria-current="step"':''}><i aria-hidden="true">${done.has(n)&&!on?'✓':n}</i><span>${p(s)}</span>${done.has(n)?`<span class="sr">${t('done','已完成')}</span>`:''}</button></li>`}).join('')}</ol>
    <dl role="status">${answer}</dl>
    <div class="ans-do">${easy&&act==='try'?(market==='au'?`<button type="button" data-step-do="trial">${t('Compare the cost of 700 extras','多做 700 件，成本差多少？')}</button>`:''):`<button type="button" data-step-do="${act}">${text}</button>`}${now===5?`<small>${t('One full round done.','走完一輪了。')}</small><a class="ans-more" href="deal/?lang=${zh?'zh':'en'}">${t('Or: what comes first with this client?','或接著看：這筆生意先做哪一件')} →</a>`:`<small>${act==='talk'&&separatePractice?t('Practice buyer differs from the recommendation. ','練習對象與上方推薦不同。'):''}${t('Trial assumptions, not confirmed by any buyer.','試算假設，未經買方確認。')}</small>`}</div>`
  host.dataset.market=market
  if(host.dataset.html!==html){
    // The card is written anew, so the choice that was pressed gets the keyboard back.
    const held=host.contains(document.activeElement)&&document.activeElement.dataset.ez
    host.dataset.html=html;host.innerHTML=html
    if(held) host.querySelector(`[data-ez="${held}"]`)?.focus({preventScroll:true})
  }
  host.setAttribute('aria-label',t('The answer, and what to do next','先看答案，再看下一步'))
  const talk=`<img src="${g.art}-neutral-480.webp" width="56" height="56" alt=""><div><small>${t('Simulated buyer','模擬買家')} · ${esc(g.firm)}</small><b>${p(g.name)}</b><p>${t('“','「')}${esc((s=>s[0].toUpperCase()+s.slice(1))(g.ask[zh?1:0]))}${t('”','」')}</p></div>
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
    if(what==='evidence') return act.open(true)
    if(step==='3'||what==='open') return act.open()
    if(what==='trial') return act.trial()
    if(what==='try') return act.terms(g.term)
    if(what==='reset') return act.reset()
    if(what==='next') return act.next()
    startTalk()
  })
}
// Opens the current product's buyer talk, wherever the visitor asked for it.
export function startTalk(){
  const box=document.getElementById(guides[current]?.box)
  if(!box) return
  box.querySelector('.rh-start')?.click()
  box.scrollIntoView({block:'start'})
  box.querySelector('.rh-line,.rh-note')?.focus?.({preventScroll:true})
}
