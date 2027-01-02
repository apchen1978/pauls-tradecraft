import {mobileGuide} from './deal-guide.js?v=auto'
import { isProduct } from './engine/product-checks.js?v=auto'
import { renderFollowUp } from './follow-up-ui.js?v=auto'
import { storageKey as followUpKey } from './follow-up.js?v=auto'
import { ruleKey } from './learned-rule.js?v=auto'
import {openCard} from './opportunity.js?v=auto'
import {showRelay} from './relay.js?v=auto'
import {flaskDesk, resetFlask, clearFlaskBuyer, flaskScope, flaskAssumption, flaskRisk, exploreFlask} from './flask.js?v=auto'
import {toolsDesk, resetTools, clearToolsBuyer, toolsScope, toolsAssumption, toolsRisk, toolsOffer} from './tools.js?v=auto'
import {openTrial, researchTask} from './trial.js?v=auto'
import { freightCase, sampleTerms } from './freight.js?v=3'
import { openResearch, recentCount } from './research.js?v=47'
import { showFieldNotes } from './field-notes.js?v=auto'
import {objectGuide} from './object-guide.js?v=auto'
import { showProductStudy } from './product-study.js?v=auto'
import { corridorEntry } from './corridor.js?v=auto'
import { attachAssociate, clearBriefs } from './colleague.js?v=9'
import { renderTerms, bindTerms, termsChanged } from './terms.js?v=7'
import { forgetDoors } from './doors.js?v=2'
import { renderSteps, bindSteps, markStep, forgetSteps, startTalk, triedMarkets } from './steps.js?v=5'
import { screeningChoice, startView, easyWanted, setView, forgetView, renderEasyMore, bindEasy } from './easy.js?v=auto'
import { renderDial, slideRows, pointAt } from './radar-dial.js?v=2'
import { unmet, needs, regain } from './reasons.js?v=auto'
import { renderPitch, renderRealRun, keepAnswerInView } from './first-look.js?v=auto'
import { askOf } from './next-answer.js?v=2'
import { renderDossier, bindDossier, resetDossier } from './dossier.js?v=2'
import { associate } from './associate.js?v=8'
import { coCreate } from './co-create.js'
import { petDesk, resetPet } from './pet.js?v=16'
import { clearRehearsal } from './buyer-rehearsal.js?v=6'
import { resolveHandoffScenario } from './moq-rules.js?v=3'
import { wallDesk, resetWall, clearWallBuyer } from './wallpaper.js?v=10'
import { luggageDesk, resetLuggage, clearLuggageBuyer, luggageAssumption } from './luggage.js?v=8'
import { umbrellaDesk, resetUmbrella, clearUmbrellaBuyer } from './umbrella.js?v=7'
import { curtainDesk, resetCurtain, clearCurtainBuyer, curtainAssumption } from './curtain.js?v=8'
import { showMethod } from './method.js?v=5'
import { types, sizes, markets, hasCompany, scenarioBuyers } from './providers.js?v=10'
import { discover, resolveLead, byFit, csv, researchBrief } from './model.js?v=14'
import { copy, icon } from './copy.js?v=2'
import { isLens, lensConfig, normalizeChecks, evaluateGate, renderLensBar, renderGateMarkup, renderCompareDeck, buildComparePrint } from './decision.js?v=15'
import { buildLiveSearchBrief, runLiveGeminiSearch, buildLiveCsv, renderLiveExpandCard, renderApiDialog } from './live-blueprint.js?v=13'
import { deriveAnatomy, renderAnatomyBlock, anatomyQuestions } from './anatomy.js?v=2'

import { supplyDesk, resetSupply, clearSupplyBuyer, refreshSupplyBuyer } from './supply-ui.js?v=23'
import { renderGuide, tier, tierClass } from './guide.js?v=auto'
import { firstOrder, updateCost } from './first-order.js?v=5'
import { createDiagnosticDesk } from './engine/diagnostic-ui.js?v=auto'

const $ = id => document.getElementById(id)
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const mobile = matchMedia('(max-width: 1099px)')
const narrow = matchMedia('(max-width: 760px)')
const key = 'trade-radar.demo.v1'
const params = new URLSearchParams(location.search)
let zh = (params.get('lang') || navigator.language).startsWith('zh')
let pickedWallpaper = false
let diagnosticOpen = params.get('mode') === 'engine'
const diagnosticDesk = $('diagnosticEngine')
  ? createDiagnosticDesk($('diagnosticEngine'), {
      getZh: () => zh,
      onExit: () => { void setDiagnosticMode(false) },
      onIndustryChange: (industryId) => {
        if (!diagnosticOpen) return
        const u = new URL(location.href)
        if (industryId !== 'hardware-us') u.searchParams.set('industry', industryId)
        else u.searchParams.delete('industry')
        try { history.replaceState(null, '', u.pathname + u.search + u.hash) } catch {}
      },
    })
  : null

async function setDiagnosticMode(on, opts = null) {
  diagnosticOpen = Boolean(on)
  document.body.classList.toggle('diag-active', diagnosticOpen)
  const toggleBtn = $('diagnosticOpen')
  if (toggleBtn) toggleBtn.setAttribute('aria-pressed', String(diagnosticOpen))
  const heroLink = $('diagnosticHero')
  if (heroLink) heroLink.setAttribute('aria-current', diagnosticOpen ? 'page' : 'false')
  const u = new URL(location.href)
  const market = deskMarket()
  const fromRadar = market === 'ae' && pickedWallpaper ? 'wallpaper-ae' : market
  const requestedIndustry = opts?.industry || (u.searchParams.has('mode')
    ? u.searchParams.get('industry') : fromRadar)
  const industry = isProduct(requestedIndustry) ? requestedIndustry : 'hardware-us'
  if (diagnosticOpen) {
    u.searchParams.set('mode', 'engine')
    if (industry !== 'hardware-us') u.searchParams.set('industry', industry)
    else u.searchParams.delete('industry')
  } else {
    u.searchParams.delete('mode')
    u.searchParams.delete('industry')
  }
  try { history.replaceState(null, '', u.pathname + u.search + u.hash) } catch {}
  if (diagnosticOpen) {
    const syncOpts = opts || (market === 'tools-us' && industry === 'hardware-us'
      ? { industry, skuId: 'socket-wrench-set', ...toolsOffer() }
      : { industry })
    await diagnosticDesk?.open(syncOpts)
    const desk = $('diagnosticEngine')
    desk.scrollIntoView({ block: 'start', behavior: 'instant' })
    desk.querySelector('[data-diag-industry][aria-pressed=true]')?.focus({ preventScroll: true })
  } else {
    diagnosticDesk?.close()
  }
}
const t = (en,cn)=>zh ? cn : en
const label = pair => pair ? t(...pair) : tr('unknown')
const tr = k => label(copy[k])
const lang = ()=>zh?'zh':'en'
const values = (items,selected)=>items.map(([value,title])=>
  `<option value="${esc(value)}" ${value===selected?'selected':''}>${esc(title)}</option>`).join('')
const options = (keys,current)=>values(keys.map(k=>[k,tr(k)]),current)
const preset = i => ({product:markets[i].product[0],country:markets[i].country[0],type:markets[i].id==='jp'?'retailer':'distributor',
  strict:false,size:'',limit:10,extra:'',exclude:''})
// Sample searches store the English term. Show it in the page language, and store a typed
// translation of a sample term as that same English term so the walkthrough still recognises it.
const pairs = markets.flatMap(m=>[m.product,m.country])
const shown = value => { const pair=pairs.find(p=>p.includes(value)); return pair ? label(pair) : value }
const canon = value => { const v=String(value??'').trim(); return pairs.find(p=>p.includes(v))?.[0] ?? value }
let persisted = true
let pool = {}, query = preset(0), draft = query, lens = 'balanced'
try {
  const data = JSON.parse(localStorage.getItem(key))
  if(data?.query && data?.pool && typeof data.pool==='object' &&
      [data.query,...Object.values(data.pool).map(s=>s.query)].every(q=>
        typeof q?.product==='string' && typeof q.country==='string' &&
        (q.type==='' || Object.hasOwn(types,q.type)) && Number.isInteger(q.limit) && q.limit>0 && q.limit<=100) &&
      Object.entries(data.pool).every(([id,s])=>hasCompany(id) && ['new','reviewing','hold'].includes(s.status))) {
    query = draft = data.query
    pool = Object.fromEntries(Object.entries(data.pool).map(([id,s])=>[id,{...s,checks:normalizeChecks(s.checks)}]))
    if(isLens(data.lens)) lens = data.lens
  }
} catch { persisted=false }
startView(params,Object.keys(pool).length>0)
let view='all', filter='', sort='score', selected, rows=[], visible=[], report
let apiMode='chat', apiProvider='gemini', apiDevOpen=false, apiCustomProduct, apiCustomCountry, sessionGeminiKey=''
let liveSearchState={loading:false,error:'',results:null}
const state = id=>pool[id] ?? {status:'new',checks:[]}
// A lid approval cannot cover another production method or a different order commitment.
const getChecks = id=>{
  const saved=state(id),checks=normalizeChecks(saved.checks)
  if(id.startsWith('au')&&saved.flaskScope!==flaskScope()) return checks.filter(k=>k!=='terms')
  if(id.startsWith('hw-')&&saved.toolsScope!==toolsScope()) return checks.filter(k=>k!=='terms')
  return checks
}
const ids = tab=>Object.keys(pool).filter(id=>pool[id][tab] && (tab==='out'|| !pool[id].out))
const titles = ['all','star','short','out']
const storage = ()=>$('storage').textContent=persisted ?
  t('Saved in this browser only · No live search','只存於此瀏覽器 · 未連接即時搜尋') :
  t('Storage unavailable · Changes last for this session only','無法儲存，變更只在本次有效')
function save() {
  try { localStorage.setItem(key,JSON.stringify({query,pool,lens})); persisted=true }
  catch { persisted=false }
  storage()
}
let timer
function notify(text) {
  clearTimeout(timer)
  $('notice').textContent=text
  timer=setTimeout(()=>$('notice').textContent='',2500)
}

const wall = markets.findIndex(m=>m.id==='ae')
const backpack = markets.findIndex(m=>m.id==='sg')
const pet = markets.findIndex(m=>m.id==='jp')
const curtain = markets.findIndex(m=>m.id==='de')
const umbrella = markets.findIndex(m=>m.id==='uk')
const flask = markets.findIndex(m=>m.id==='au')
const luggage = markets.findIndex(m=>m.id==='us')
const toolsMarketIdx = markets.findIndex(m=>m.id==='tools-us')
let supplyRows=null, petRows=null, wallRows=null, curtainRows=null, luggageRows=null, flaskRows=null, toolsRows=null, refreshVersion=0
const matchesPreset = i => Object.entries(preset(i)).every(([k,v])=>k==='limit'||query[k]===v)
// In the walkthrough the buyer list opens at step 4 (Buyer), or earlier on request.
let listOpen=params.get('task')!=='P'
const linksSupply = () => {
  const base=preset(backpack)
  return Object.keys(base).every(k=>k==='limit'||base[k]===query[k])
}
let handoffScenario = resolveHandoffScenario(params.get('handoff') || params.get('case'))?.id || null
function mountPet() {
  const petHost=$('petDesk')
  petHost.hidden=query.product!==markets[pet].product[0]
  // Leaving the Japan bowl clears the simulated buyer's reaction.
  if(petHost.hidden) { petHost.replaceChildren(); clearRehearsal() }
  else petRows=petDesk(petHost,zh,next=>{
    petRows=next
    if(view==='all') { selected=undefined; void refresh() }
  },ids('out'),handoffScenario)
}
// Conversation only: it takes no part in the ranking.
function mountUmbrella() {
  const host=$('umbrellaDesk')
  host.hidden=!matchesPreset(umbrella)
  if(host.hidden) { host.replaceChildren(); clearUmbrellaBuyer() }
  else umbrellaDesk(host,zh,ids('out'))
}
function mountCurtain() {
  const host=$('curtainDesk')
  host.hidden=query.product!==markets[curtain].product[0]
  if(host.hidden) { host.replaceChildren(); curtainRows=null; clearCurtainBuyer() }
  else curtainRows=curtainDesk(host,zh,next=>{
    curtainRows=next
    if(view==='all') { selected=undefined; void refresh() }
  },ids('out'))
}
function mountFlask(){
  const host=$('flaskDesk')
  host.hidden=query.product!==markets[flask].product[0]
  if(host.hidden){host.replaceChildren();flaskRows=null;clearFlaskBuyer()}
  else flaskRows=flaskDesk(host,zh,next=>{
    flaskRows=next
    if(view==='all'){selected=undefined;void refresh()}
  },ids('out'))
}
function mountTools(){
  const host=$('toolsDesk')
  host.hidden=query.product!==markets[toolsMarketIdx].product[0]
  if(host.hidden){host.replaceChildren();toolsRows=null;clearToolsBuyer()}
  else toolsRows=toolsDesk(host,zh,next=>{
    toolsRows=next
    if(view==='all'){selected=undefined;void refresh()}
  },ids('out'),opts=>{ void setDiagnosticMode(true, opts) })
}
function mountLuggage() {
  const host=$('luggageDesk')
  host.hidden=query.product!==markets[luggage].product[0]
  if(host.hidden) { host.replaceChildren(); luggageRows=null; clearLuggageBuyer() }
  else luggageRows=luggageDesk(host,zh,next=>{
    luggageRows=next
    if(view==='all') { selected=undefined; void refresh() }
  },ids('out'))
}
function mountWall() {
  const wallHost=$('wallDesk')
  wallHost.hidden=query.product!==markets[wall].product[0]
  if(wallHost.hidden) { wallHost.replaceChildren(); wallRows=null; clearWallBuyer() }
  else wallRows=wallDesk(wallHost,zh,next=>{
    wallRows=next
    if(view==='all') { selected=undefined; void refresh() }
  },ids('out'))
}
// Illustrative supplier costs, not market quotes. Keep the freight assumption editable per shipment.
const trials={
  one:{sample:'15',freight:'45'},
  series:{sample:'15',count:'6',freight:'90'},
  custom:{sample:'120',days:'10',freight:'45',paid:false}
}
let kind='one',collect=false,reply='none'
const policy={budget:'50',capacity:'5',exception:''}
let decision='', lot=100, example
const entry=$('firstOrder')
const lesson={route:'',check:'',edits:{}}
let scene='sample'
const freightReview={qty:sampleTerms.count,open:false,note:false}
const day={phase:0,pick:'',accepted:false,drafts:{}}
async function runDay(key){
  if(key==='copy'){
    const box=entry.querySelector('textarea')
    box.select()
    try{
      await navigator.clipboard.writeText(box.value)
      entry.querySelector('[role=status]').textContent=t('Copied','已複製')
    }catch{entry.querySelector('[role=status]').textContent=t('Copy the selected text manually','請手動複製選取的文字')}
    return
  }
  example??=await resolveLead(scenarioBuyers.sg,preset(backpack))
  scene='day'
  if(key==='brief'||key==='back')day.phase=1
  else if(['verify','pair','review'].includes(key)){day.pick=key;day.phase=2}
  else if(key==='accept'||key==='decline'){day.accepted=key==='accept';day.phase=3}
  else Object.assign(day,{phase:0,pick:'',accepted:false,drafts:{}})
  showCase()
  if(key!=='initial')focusCase()
}
async function teach(button){
  const {co,pick}=button.dataset
  if(co==='copy'){
    const box=entry.querySelector('#coBrief')
    box.select()
    try{
      await navigator.clipboard.writeText(box.value)
      entry.querySelector('[role=status]').textContent=t('Copied','已複製')
    }catch{entry.querySelector('[role=status]').textContent=t('Copy the selected text manually','請手動複製選取的指令')}
    return
  }
  if(co==='back'){
    if(lesson.check)lesson.check=''
    else lesson.route=''
  }else if(co==='start'){
    scene='coach'
    lesson.route=lesson.check=''
  }else lesson[co]=pick
  showCase()
  focusCase()
}
function showCase(){
  if(scene==='freight'){
    freightCase(entry,zh,freightReview,example)
    entry.hidden=false
    return
  }
  if(scene==='day'){
    associate(entry,zh,day,example)
    entry.hidden=false
    return
  }
  if(scene==='coach'){
    coCreate(entry,zh,lesson)
    entry.hidden=false
    return
  }
  const opened=entry.querySelector('.fo-profile')?.open
  firstOrder(entry,example,zh,decision,lot,{...trials[kind],collect,...policy},kind,reply)
  entry.hidden=false
  if(decision)entry.querySelector('.fo-profile').open=opened??(decision==='profile')
}
function focusCase(){
  const heading=entry.querySelector('h1')
  heading.tabIndex=-1
  heading.focus({preventScroll:true})
  window.scrollTo(0,0)
}
entry.addEventListener('input',e=>{
  if(e.target.name==='exception'){
    policy.exception=e.target.value
    updateCost(entry,zh)
    return
  }
  if(!e.target.dataset.fee)return
  if(e.target.dataset.fee==='collect')collect=e.target.checked
  else if(Object.hasOwn(policy,e.target.dataset.fee))policy[e.target.dataset.fee]=e.target.value
  else trials[kind][e.target.dataset.fee]=e.target.type==='checkbox'?e.target.checked:e.target.value
  updateCost(entry,zh)
})
async function caseAction(key){
  if(key==='help')return $('guide').showModal()
  scene='sample'
  if(key==='walk'){
    resetSupply(lot)
    await run(preset(backpack),true)
    $('journey').scrollIntoView({block:'start'})
    return
  }
  if(key==='desk'){
    entry.hidden=true
    $('guideOpen').focus({preventScroll:true})
    window.scrollTo(0,0)
    return
  }
  example??=await resolveLead(scenarioBuyers.sg,preset(backpack))
  if(key==='100'||key==='500'){
    lot=Number(key)
    showCase()
    entry.querySelector('[data-case][aria-pressed=true]').focus({preventScroll:true})
    return
  }
  if(key==='retry'||key==='initial'||key==='replay'){kind='one';reply='none';lot=100}
  decision=key==='retry'||key==='replay'||key==='initial'?'':key
  showCase()
  if(key!=='initial')focusCase()
}
function shell() {
  // One row of extra tools below the list, each with what it is for, so the top of the page leads to the answer.
  $('sideToolsTitle').textContent=t('More tools','更多工具')
  const tool=(id,name,what)=>{$(id).innerHTML=`<b>${name}</b><small>${what}</small>`}
  tool('dayCase',t('AI sales briefing','AI 業務晨報'),t('One day with an AI teammate','看 AI 同事一天怎麼跑'))
  tool('executive-open',t('Overview','總監戰情室'),t('A manager’s view of the whole list','主管看整批名單的進度'))
  tool('director-open',t('My rules','我的選客規則'),t('Hand your rules to a colleague','把你的選客經驗交給同事'))
  tool('teachCase',t('Train your AI assistant','帶一位 AI 業務助理'),t('Practise briefing an AI to find buyers','練習怎麼交代 AI 找客戶'))
  tool('replayCase',t('Try the sample decision','挑戰寄樣決策'),t('Should you send a free sample?','該不該寄樣？試一次'))
  tool('apiBlueprintOpen',t('Advanced: AI search prompt','進階：AI 搜尋指令'),t('Full prompt, API key and developer format','完整指令、金鑰和開發者格式'))
  if(!entry.hidden)showCase()
  const supply=$('supplyDesk')
  supply.hidden=query.product!==markets[backpack].product[0]
  if(supply.hidden) { supply.replaceChildren(); clearSupplyBuyer() }
  else {
    let mounting=true
    supplyDesk(supply,zh,notify,next=>{
      supplyRows=next
      if(!mounting && view==='all') { selected=undefined; void refresh() }
    },()=>ids('out'))
    mounting=false
  }
  mountPet()
  mountWall()
  mountCurtain()
  mountUmbrella()
  mountLuggage()
  mountFlask()
  mountTools()
  document.documentElement.lang=zh?'zh-Hant':'en'
  document.title = t('TradeRadar · Overseas Lead Discovery | Paul’s Tradecraft', 'TradeRadar · 海外商機雷達 | Paul’s Tradecraft')
  $('home').href='/?lang='+lang()+'#trade-radar'
  $('homeLabel').textContent=t('Back to portfolio','回到作品集')
  $('mode').textContent=tr('demo')
  $('toSteps').textContent=t('↑ Steps','↑ 回到步驟')
  $('desk-motto').textContent=t('Simple to enter. Rewarding to explore. Difficult to outgrow.','容易上手，愈探索愈有收穫，隨著經驗成長依然值得使用。')
  $('findOpen').textContent=t('Use my own product','換成我的產品')
  for (const link of [$('findOpen'), $('findCard')]) {
    link.href = 'find/?lang=' + lang()
    link.hidden = false
    link.inert = false
  }
  clearTimeout(shareTimer)
  $('share')?.classList.remove('is-copied')
  if($('shareLabel')) $('shareLabel').textContent=t('Share','分享')
  $('share')?.setAttribute('aria-label',t('Copy TradeRadar link to share','複製 TradeRadar 連結並分享'))
  $('language').textContent=t('中文','English')
  const market=markets.find(m=>m.product.includes(query.product) && m.country.includes(query.country))
  $('hero').innerHTML=`<div><h1>TradeRadar <span>${t('Lead desk','海外商機雷達')}</span></h1>
    <div class="radar-signature" lang="${zh?'zh-Hant':'en'}">${t('Your experience. Your rules. Your radar.','你的經驗，你的規則，你的雷達。')}</div>
    <p>${t('Synthetic leads · No live search or verified intent','合成名單 · 非即時搜尋 · 採購意願未核實')}</p></div>
    <div class="radar-actions"><button id="rd-resume" type="button" aria-haspopup="dialog" hidden>${t("Continue research","繼續研究")} ↗</button>
    <a id="diagnosticHero" class="diag-hero-btn" href="?lang=${lang()}&mode=engine" aria-current="${diagnosticOpen ? 'page' : 'false'}">${t('Diagnostic Engine','實戰診斷引擎')}</a>
    <a id="playStories" href="../decision-room/?lang=${lang()}"><span>${t('Case studies','商務案例')}</span><span aria-hidden="true">→</span></a>
    <button id="guideOpen" aria-haspopup="dialog" aria-controls="guide">${t('Guide','導覽')}</button></div>`
  if($('diagnosticOpen')) {
    $('diagnosticOpen').textContent=t('Diagnostic Engine','實戰診斷引擎')
    $('diagnosticOpen').setAttribute('aria-pressed',String(diagnosticOpen))
  }
  diagnosticDesk?.refreshLanguage()
  placePick()
  renderPitch($('pitch'),zh)
  updateResume()
  const codeZh={ae:'阿聯',de:'德國',us:'美國',sg:'新加坡',jp:'日本',uk:'英國',au:'澳洲','tools-us':'美國'}
  const shortNames={ae:'Wallpaper',de:'Curtains',us:'Luggage',sg:'Pack',jp:'Pet bowl',uk:'Umbrella',au:'Bottle','tools-us':'Tools'}
  const art={ae:'wallpaper',de:'curtain',us:'carryon',sg:'backpack',jp:'bowl',uk:'umbrella',au:'flask','tools-us':'tools'}
  renderGuide($('guide'),zh,!supply.hidden&&walking,walkFour,markets,markets.find((m,i)=>matchesPreset(i))?.id,async i=>{
    await run(preset(i))
    $('markets').querySelector(`[data-market="${i}"]`)?.focus({preventScroll:true})
  })
  gate()
  const grid=document.querySelector('.grid')
  if(listOpen)grid.after(supply,$('petDesk'),$('wallDesk'),$('curtainDesk'),$('umbrellaDesk'),$('luggageDesk'),$('flaskDesk'),$('toolsDesk'))
  else $('listGate').before(supply,$('petDesk'),$('wallDesk'),$('curtainDesk'),$('umbrellaDesk'),$('luggageDesk'),$('flaskDesk'),$('toolsDesk'))
  $('markets').setAttribute('aria-label',t('Sample searches','示範搜尋'))
  $('markets').innerHTML=markets.map((m,i)=>`<button data-market="${i}" aria-pressed="${JSON.stringify(query)===JSON.stringify(preset(i))}">
    <img src="${art[m.id]}-800.webp?v=${art[m.id] === 'backpack' ? 5 : ['jp','de'].includes(m.id) ? 4 : ['us','uk'].includes(m.id) ? 3 : 2}" alt="" width="80" height="60"><b>${zh?codeZh[m.id]:m.id==='ae'?'UAE':m.id==='tools-us'?'USA':m.id.toUpperCase()}</b><span><span class="long-label">${label(m.product)}</span><span class="compact-label">${zh?label(m.product):shortNames[m.id]}</span><small>${label(m.country)}</small></span>${icon('arrow')}</button>`).join('')
  $('marketsHint').textContent=t(`← Swipe · ${markets.length} products →`,`← 左右滑動 · ${markets.length} 款產品 →`)
  // Keep the chosen market in view when the strip scrolls sideways.
  const strip=$('markets'), chosen=strip.querySelector('[aria-pressed=true]')
  if(chosen && strip.scrollWidth>strip.clientWidth) strip.scrollLeft=chosen.offsetLeft-strip.offsetLeft-12
  $('markets').querySelector('[data-market="'+backpack+'"] b').textContent=t('SG + UAE','新加坡＋阿聯')
  // The six-step walkthrough is its own flow; beside the list it would be a second place to edit the terms.
  if(!supply.hidden) $('journey').hidden=!walking
  showMethod($('method'), market, zh)
  if(market?.id==='uk'){
    const img=new Image()
    img.src='umbrella-800.webp?v=3';img.srcset='umbrella-800.webp?v=3 800w, umbrella-1200.webp?v=3 1200w';img.sizes='(max-width: 760px) 90vw, 300px'
    img.alt=t('White Horse folding umbrella, open and in its travel sleeve','白馬商務摺疊傘，展開與收納示意')
    img.className='uk-art';img.loading='lazy'
    $('method').querySelector('.reasoning').prepend(img)
  }
  if(!supply.hidden&&listOpen&&walking){
    $('listGate').replaceChildren()
    $('journey').insertAdjacentHTML('afterend',`<button id="showList">${t('Back to leads ↑','回到企業名單 ↑')}</button>`)
  }
  $('heading').innerHTML=icon('filter')+t('Filter the sample list','篩選條件')
  const any=t('Any','不限')
  const input = (name,title,hint='')=>`<label>${title}<input name="${name}" value="${esc(shown(draft[name]))}" maxlength="100" placeholder="${hint}"
    ${name==='product'?'required pattern=".*\\S.*"':''} ${name==='country'?'list="places"':''}></label>`
  $('search').innerHTML=`${input('product',t('Product keywords','產品關鍵字'))}
    ${input('country',t('Country or region','國家或地區'),any)}
    <datalist id="places">${markets.map(m=>`<option>${label(m.country)}</option>`).join('')}</datalist>
    <label>${tr('type')}<select name="type">${values([['',any],...Object.entries(types).map(([id,n])=>[id,label(n)])],draft.type)}</select></label>
    <label class="check"><input type="checkbox" name="strict" ${draft.strict?'checked':''}>${t('Only this buyer type','只看此類客戶')}</label>
    <div class="pair"><label>${tr('size')}<select name="size">${values([['',any],...sizes.map(s=>[s,s])],draft.size)}</select></label>
    <label>${t('Limit','筆數上限')}<input name="limit" type="number" min="1" max="100" required value="${esc(draft.limit)}"></label></div>
    <details class="advanced" ${draft.exclude||draft.extra?'open':''}><summary>${t('Advanced keywords','進階關鍵字')}</summary>
    ${input('exclude',t('Exclude any','排除任一詞'),t('e.g. studio, shop','例如 工作室、網路商店'))}
    ${input('extra',t('Must include all','進階 · 必須包含全部'),t('e.g. hotel','例如 飯店'))}
    <small>${t('Comma-separated. Product terms match any.','用逗號分隔，產品關鍵字符合任一即可。')}</small></details>
    <button class="primary">${icon('search')}${t('Filter sample list','篩選示範名單')}</button>`
  $('reset').textContent=t('Clear demo data','清除示範紀錄')
  storage()
}

function gate() {
  const hide=!$('supplyDesk').hidden && !listOpen
  $('listGate').hidden=!hide
  document.querySelector('.grid').hidden=hide
  if(hide) $('listGate').innerHTML=`<p>${t('The sample buyer list opens at step 4, Buyer.','示範名單會在推演第 4 步「買家」打開。')}</p>
    <button id="showList">${t('Show the list now','現在就看名單')}</button>`
}
document.addEventListener('journey-step',e=>{ if(e.detail>=3 && !listOpen) { listOpen=true; gate(); terms() } })

function tools() {
  const count = k=>k==='all'?report.rows.length:ids(k).length
  const notice=$('rankingScope')
  const isPet=!$('petDesk').hidden
  const isWall=!$('wallDesk').hidden
  const isCurtain=!$('curtainDesk').hidden
  const isLuggage=!$('luggageDesk').hidden
  const isFlask=!$('flaskDesk').hidden
  const isTools=!$('toolsDesk').hidden
  const noDesk=$('supplyDesk').hidden && !isPet && !isWall && !isCurtain && !isLuggage && !isFlask && !isTools
  const applied=isPet?matchesPreset(pet):isWall?matchesPreset(wall):isCurtain?matchesPreset(curtain):isLuggage?matchesPreset(luggage):isFlask?matchesPreset(flask):isTools?matchesPreset(toolsMarketIdx):linksSupply()
  const activeRows=isPet?petRows:isWall?wallRows:isCurtain?curtainRows:isLuggage?luggageRows:isFlask?flaskRows:isTools?toolsRows:supplyRows
  const scope=noDesk?'':view!=='all' ? t('Saved lists use the search-based score.','儲存名單顯示搜尋匹配度。') :
    !applied ? t('This ranking uses only the search filters, not your supply terms.','此排名只依搜尋條件，未套用你的供貨條件') :
    !activeRows ? t('Complete the supply terms to apply them to this ranking. Until then, results use the search filters only.','填妥供貨條件後才會套用；目前只依搜尋條件排名。') :
    t('Ranking uses your supply terms. The recommended trial route comes first when sorted by fit. Buyer acceptance is unverified.','已套用供貨條件；按匹配度排序時，優先顯示推演推薦的通路。買方是否接受仍待查證。')
  if(notice.textContent!==scope) notice.textContent=scope
  // While the terms do apply, the answer above already says so.
  notice.hidden=noDesk||(view==='all'&&applied&&!!activeRows&&listOpen)
  const shortCount=ids('short').length
  $('tools').innerHTML=`<div class="bar"><div class="tabs">${titles.map(k=>`<button data-tab="${k}" aria-pressed="${k===view}">${tr(k)} <b${count(k)?'':' class="zero"'}>${count(k)}</b></button>`).join('')}</div>
    <button type="button" id="ownListOpen" data-own-list aria-haspopup="dialog">${t('Use my list','換成我的名單')}</button>
    <div class="toolbar">
    ${view!=='short'&&shortCount>=2?`<button id="openCompare" type="button">${t(`Compare (${shortCount})`,`並排比較 (${shortCount})`)}</button>`:''}
    <button type="button" id="listMore" aria-expanded="${listMore}" aria-controls="moreTools">${t('More','更多')}</button></div></div>
    <div class="bar more" id="moreTools" ${listMore?'':'hidden'}><div class="toolbar">
    <select id="filter" aria-label="${t('Filter','篩選')}">${values([['',t('All leads','全部企業')],['high',t('Tier A only','只看 A 級')],['weak',t('Under 2 sources','少於兩份來源')],...['new','reviewing','hold'].map(k=>[k,tr(k)])],filter)}</select>
    <select id="sort" aria-label="${t('Sort','排序')}">${values([['score',t('Fit ↓','匹配度 ↓')],['name',t('Name A–Z','名稱 A–Z')],['confidence',t('Sources ↓','來源數 ↓')]],sort)}</select>
    <button id="export" ${visible.length?'':'disabled'}>${icon('down')} ${t('CSV','下載 CSV')}</button></div>
    ${renderLensBar(lens,zh)}</div>
    <div class="meta" aria-live="polite">${view==='all'&&deskMarket()?`<b>${t('Where: ','地區：')}${deskMarket()==='sg'?t('Singapore (100 units) and UAE (500 units)','新加坡（100 件）＋ 阿聯（500 件）'):label(markets.find(m=>m.id===deskMarket()).country)}</b> · `:''}${view==='all'?
      t(`<span class="extra">${visible.length} of ${report.available} companies · Duplicates merged: ${report.duplicates} · </span>`,`<span class="extra">顯示 ${visible.length} / ${report.available} 家 · 已合併 ${report.duplicates} 筆重複 · </span>`):
      t(`${visible.length} across all searches · Fit at time of saving`,`跨搜尋共 ${visible.length} 家 · 採記錄當時的匹配度`)}${visible.length?(view==='all'?'':' · ')+t('Every row still needs verification','每一家都待查證'):''}${view==='all'&&visible.some(r=>r.supplyUnmodeled)?`<span class="untested">${t('. Companies marked “Supply not tested” are ranked by the search only, so your supply terms do not move them.','。標「這家沒做供貨試算」的公司只看搜尋條件排序，改供貨條件不會動到它。')}</span>`:''}</div>
    <p class="legend">${t('A research first · B worth a closer look · C reference only. This sets research order, not buying intent.','A 優先研究 · B 值得再查 · C 先當參考。只排研究順序，不代表對方會下單。')}</p>`
  // On a phone the notes follow the list, so the first company stays on the first screen.
  document.querySelector('#results>.legend')?.remove()
  if(narrow.matches) $('list').after($('tools').querySelector('.legend'))
}

const initials = r=>r.name.split(' ').filter(w=>w!=='&').map(w=>w[0]).join('').slice(0,2)
const mark = r=>`<span class="mark m${r.id.at(-1)}">${esc(initials(r))}</span>`
const pressed = (r,k)=>!!state(r.id)[k]
const action = (r,k,title,content)=>`<button data-id="${r.id}" data-action="${k}" title="${title}" aria-label="${title} · ${esc(r.name)}" aria-pressed="${pressed(r,k)}">${content}</button>`
const bookmark = (r,k)=>action(r,k,tr(k),icon(k))
const tierText=k=>({A:t('Research first','優先研究'),B:t('Look closer','值得再查'),C:t('Reference only','先當參考')})[k]??t('Not enough data','資料不足')
const badge = r=>{
  const k=tier(r.score)
  // The grade is what a visitor acts on. The number stays as data for sorting and tests, not as a claim on screen.
  return `<span title="${tierText(k)}" data-fit="${r.score??''}" class="score ${tierClass(k)}"><span class="sr">${tierText(k)} · </span>${k==='?'?tr('unknown'):k}</span>`
}
const category = r=>r.categories.map(label).join(' · ') || tr('unknown')
const reason = r=>[r.match==='unknown'?t('Unconfirmed product','品類待核實'):tr(r.match),r.type && r.type===r.query.type ? t('Type match','類型相符'):null,
  r.channel ? label(r.channel) : null].filter(Boolean).join(' · ')
const supplyLabels=r=>r.supplyUnmodeled ? [t('Supply not tested','這家沒做供貨試算')] : (r.supplyGaps??[]).map(k=>({
  lid:t('Different production method','瓶蓋供貨方式不合'),
  moq:t('MOQ exceeds this route','起訂量超出此通路'),
  price:t('Price exceeds this route’s cap','單價超出此通路上限'),
  days:t('Lead time exceeds this route’s limit','交期超出此通路上限'),
  audit:t('Audit requirement unresolved','驗廠條件尚未符合'),
  mix:t('Mixed colours required for this trial','此通路試單需可混色'),
  width:t('Roll width does not match','卷寬不合'),
  fire:t('Commercial fire test report required','缺少商用防火測報'),
  form:t('Buys a different form (fabric vs finished)','收的供貨形式不同（布料／成品）'),
  wash:t('Wash test report required','缺少洗滌測試報告'),
  size:t('Over the carry-on limit','超出登機尺寸'),
  test:t('Wheel and handle test required','缺少輪子和拉桿測試'),
  spares:t('Spare parts do not meet this route’s need','備品條件未符合')
})[k])
function list() {
  const head=visible.length?`<div class="lead-head" aria-hidden="true"><span>${t('Company / channel','公司／通路')}</span><span>${t('Tier','等級')}</span><span>${t('Sources','來源')}</span><span>${t('Checks','查核')}</span><span>${t('Status','狀態')}</span><span>${t('Actions','動作')}</span></div>`:''
  const slide=deskMarket()?slideRows($('list')):null
  $('list').innerHTML=head+visible.map(r=>{
    const checks=getChecks(r.id)
    const gate=evaluateGate(r,checks,zh), n=r.evidence.length, st=state(r.id).status
    // Every sample market has one country, so the row names it only in lists that mix searches.
    const why=[label(types[r.type]),view==='all'&&deskMarket()!=='sg'?null:label(r.country),reason(r)].filter(Boolean).join(' · ')
    return `<article class="lead ${selected===r.id?'selected':''}">
    <button data-open="${r.id}" aria-label="${esc(r.name)}" aria-expanded="${selected===r.id && !mobile.matches}">
      ${mark(r)}<span class="identity"><strong>${esc(r.name)}</strong>
      <small title="${esc(why)}">${esc(why)}</small>${supplyLabels(r).map(v=>`<em class="supply-gap">${v}</em>`).join('')}</span>
      ${badge(r)}
      <span class="facts"><span class="source-count" data-sources="${Math.min(n,2)}"><span class="unit">${t('Sources','來源')} </span>${n}</span>
      <span class="gate-pill gate-${checks.length||r.supplyGaps?.length?gate.level:'none'}"><span class="unit">${t('Checks','查核')} </span>${gate.done}/${gate.total}</span>
      <span class="stage-pill" data-stage="${st}">${tr(st)}</span></span></button>
    <div class="actions">${bookmark(r,'star')}${bookmark(r,'short')}</div></article>`
  }).join('') ||
    `<div class="empty">${filter?t('No results for this filter. Try All leads.','此條件查無企業，試試「全部企業」。'):
    view==='all'?t('No sample match. Try a preset above or remove a restriction.','範例資料沒有符合項目。試試上方情境或減少條件。'):
    t('Nothing here yet. Choose a company in Results.','目前沒有紀錄，請從搜尋結果選擇企業。')}</div>`
  slide?.()
  syncLiveExpand()
}

function currentTrialAssumption(effectiveProduct) {
  const prodCanon = canon(String(effectiveProduct ?? '').trim())
  const petHost = $('petDesk')
  if (petHost && !petHost.hidden && prodCanon === markets[pet].product[0]) {
    const moq = $('petMoq')?.valueAsNumber
    if (!Number.isInteger(moq) || moq < 1 || moq > 1000000) return ''
    const mixed = Boolean($('petMixed')?.checked)
    return t(
      `Trial lot ${moq} units (${mixed ? 'mixed colours allowed in one order' : 'no mixed colours'}; scenario assumption, not buyer-confirmed)`,
      `試單量 ${moq} 件（${mixed ? '同一張訂單可混色' : '不可混色'}；試算假設，未經買方確認）`
    )
  }
  const wallHost = $('wallDesk')
  if (wallHost && !wallHost.hidden && prodCanon === markets[wall].product[0]) {
    const moq = $('wallMoq')?.valueAsNumber
    if (!Number.isInteger(moq) || moq < 1 || moq > 1000000) return ''
    const widthVal = $('wallWidth')?.value || 'both'
    const widthText = widthVal === '53'
      ? t('53 cm only', '僅 53 公分')
      : widthVal === '106'
        ? t('106 cm only', '僅 106 公分')
        : t('53 cm & 106 cm', '53 公分與 106 公分')
    const fireText = $('wallFire')?.checked
      ? t('fire test report ready', '已備防火測報')
      : t('no fire test report', '未備防火測報')
    return t(
      `MOQ ${moq} rolls/colour | width ${widthText} | ${fireText} (scenario assumption, not buyer-confirmed)`,
      `每色起訂 ${moq} 卷｜卷寬 ${widthText}｜${fireText}（試算假設，未經買方確認）`
    )
  }
  const curtainHost = $('curtainDesk')
  if (curtainHost && !curtainHost.hidden && prodCanon === markets[curtain].product[0]) return curtainAssumption(t)
  if(!$('flaskDesk').hidden && prodCanon===markets[flask].product[0]) return flaskAssumption(t)
  if(!$('toolsDesk').hidden && prodCanon===markets[toolsMarketIdx].product[0]) return toolsAssumption(t)
  const luggageHost = $('luggageDesk')
  if (luggageHost && !luggageHost.hidden && prodCanon === markets[luggage].product[0]) return luggageAssumption(t)
  const supplyHost = $('supplyDesk')
  if (supplyHost && !supplyHost.hidden && prodCanon === markets[backpack].product[0]) {
    const moq = $('moq')?.valueAsNumber
    if (!Number.isInteger(moq) || moq < 1) return ''
    const parts = [t(`MOQ ${moq} units`, `起訂量 ${moq} 件`)]
    const days = $('days')?.valueAsNumber
    if (Number.isInteger(days) && days >= 1 && days <= 365) parts.push(t(`lead time ${days} days`, `交期 ${days} 天`))
    const audit = $('audit')?.value
    if (audit === 'none') parts.push(t('no current factory audit', '無有效驗廠報告'))
    else if (audit && audit !== 'unknown') parts.push(t(`audit ${audit}`, `驗廠 ${audit}`))
    return t(
      `${parts.join(' | ')} (scenario assumption, not buyer-confirmed)`,
      `${parts.join('｜')}（試算假設，未經買方確認）`
    )
  }
  return ''
}

function apiBlueprintContext() {
  const shownProd = shown(query.product)
  const shownCtry = shown(query.country) || t('Any market','不限國家')
  const customProduct = apiCustomProduct !== undefined ? apiCustomProduct : shownProd
  return {
    query,
    lens,
    customProduct,
    customCountry: apiCustomCountry !== undefined ? apiCustomCountry : shownCtry,
    buyerTypeLabel: query.type ? label(types[query.type]) : t('Any buyer type','不限客戶類型'),
    trialAssumption: currentTrialAssumption(customProduct),
    modeTab: apiMode,
    providerId: apiProvider,
    devOpen: apiDevOpen,
    sessionKey: sessionGeminiKey,
    liveState: liveSearchState,
    zh,
  }
}

function syncLiveExpand() {
  const host=$('liveExpand')
  if(!host) return
  if(view!=='all') {
    host.hidden=true
    return
  }
  renderLiveExpandCard(host,{
    shownProduct: shown(query.product),
    shownCountry: shown(query.country) || t('Any market','不限國家'),
    count: report?.available || visible.length || 9,
    zh,
  })
  if($('apiDialog')?.open) renderApiDialog($('apiDialog'), apiBlueprintContext())
}

const current = ()=>visible.find(r=>r.id===selected)
const risk = r=>tr(r.score===null?'gap':r.confidence==='paired'?'riskHigh':'riskLow')
const value = r=>tr(r.score===null?'unknown':r.signal===1 && r.match==='direct'?'valueHigh':'valueLow')
const usesEntryAsPrimary = r => !r.supplyGaps?.length && r.score !== null && r.match !== 'related' &&
  (r.id.startsWith('pet') || (r.scenarioPreferred && !r.id.startsWith('sg')) || r.next === 'checkBuyer')
const approach = r => r.supplyGaps?.length
  ? t('Resolve the supply gaps before discussing an order.','先處理供貨缺口，再談試單。')
  : r.score===null ? tr('gap')
  : r.match==='related' ? t('Request a current range list before selecting samples.','先取得最新產品清單，再挑選樣品。')
  : usesEntryAsPrimary(r) ? label(r.entry)
  : t('Ask who approves samples and what the trial order requires.','先了解誰核定樣品，以及試單需要哪些條件。')
const verifiedProductQuestion = r =>
  r.entry && r.score!==null && r.match==='direct' && !r.supplyGaps?.length ? label(r.entry) : ''
const extraProductQuestion = r =>
  verifiedProductQuestion(r) && !usesEntryAsPrimary(r) ? verifiedProductQuestion(r) : ''
const refs = r=>r.evidence.map(s=>label(s.label)+' · '+s.ref).join('\n') || tr('unknown')
function detail() {
  const r=current()
  const panel=mobile.matches?$('drawer'):$('panel')
  if(!r){
    panel.innerHTML=`<p class="empty">${t('Select a company to inspect its evidence.','選擇企業以查看證據。')}</p>`
    $('drawer').close()
    return
  }
  const field=(k,v)=>`<dt>${tr(k)}</dt><dd>${esc(v)}</dd>`
  const brief=researchBrief(r), out=pressed(r,'out'), prodQ=extraProductQuestion(r)
  const gate=evaluateGate(r,getChecks(r.id),zh), gaps=supplyLabels(r), blocked=!!r.supplyGaps?.length
  const short=pressed(r,'short'), hosts=new Set(r.evidence.map(s=>s.ref.split('/')[0])).size
  const head=`<div class="profile">${mark(r)}<div><h2 id="company">${esc(r.name)}</h2>
      <small>${label(types[r.type])} · ${esc(label(r.country))}</small></div>
      ${mobile.matches?`<button id="close" aria-label="${t('Close','關閉')}">${icon('close')}</button>`:''}</div>
    <div class="dossier-facts"><span class="fit">${badge(r)} <b>${tierText(tier(r.score))}</b></span>
      <span class="gate-chip gate-${gate.level}">${t('Checks','查核')} <b>${gate.done} / ${gate.total}</b></span></div>
    <div class="manage">${action(r,'short',tr(short?'remove':'add'),icon('short')+(short?t('Shortlisted','已加入候選'):tr('add')))}
      ${action(r,'star',tr('star'),icon('star'))}
      <button id="briefPrint">${t('Print / PDF','列印／PDF')}</button>
      ${action(r,'out',tr(out?'restore':'exclude'),tr(out?'restore':'exclude'))}</div>`
  const overview=`<dl class="now"><dt>${t('Ask next','下一問')} · ${tr('entry')}</dt><dd>${esc(askFor(r))}</dd>
      <dt>${t('Biggest gap','最大缺口')}</dt><dd>${esc(biggestGap(r,gate))}</dd>
      <dt>${t('Who handles it','由誰處理')}</dt><dd>${esc(t(`You check first: ${lower(tr(r.next))}. A manager approves before any outreach, quote or sample.`,`你先查：${tr(r.next)}。對外接洽、報價或寄樣前，先交主管核准。`))}</dd></dl>
    <div class="why ${blocked?'is-blocked':''}"><b>${t('Why it ranks here','為什麼排在這裡')}</b><p>${esc(whyHere(r,gaps))}</p></div>
    <div class="ai-note"></div>
    <details class="score-parts" data-fold="score"><summary>${t('Six score parts','六項分數')}</summary>
      <small>${esc([shown(brief.category),shown(r.query.country),r.query.type?label(types[r.query.type]):''].filter(Boolean).join(' · '))}</small>
      <div class="bars">${r.parts.map(p=>`<div>${tr(p.key)}<meter min="0" max="${p.weight||1}" value="${p.points}" aria-label="${tr(p.key)}"></meter><span>${p.factor===null?'?':Number(p.points.toFixed(1))} / ${p.weight}</span></div>`).join('')}</div>
      <small>${t('How well the record matches your search, not how well it is verified. Unknowns earn no points. ','這是和搜尋條件的符合程度，不代表已經查證。未知項不計分。')}${blocked?t('A supply conflict keeps the tier at C.','供貨有衝突時，等級最高只到 C。'):''}</small></details>
    <dl>${prodQ?field('productQuestion',prodQ):''}${field('opportunity',value(r))}${field('risk',risk(r))}</dl>
    <small>${tr('warning')}</small>`
  const evidence=`<h3>${t('What the record says','紀錄上寫了什麼')}</h3>
    <p>${r.observation?esc(label(r.observation)):t('Nothing on file. Verify the company and its range before anything else.','目前沒有紀錄。先核實公司主體和產品線，再做其他事。')}</p>
    <dl>${field('reason',[reason(r),...gaps].join(' · '))}
      <dt>${tr('category')}</dt><dd>${esc(category(r))} · ${label(r.channel)}</dd>
      <dt>${tr('site')} / ${tr('size')}</dt><dd>${esc(r.domain??tr('unknown'))} · ${r.size?esc(r.size)+' '+t('staff','人'):tr('unknown')}</dd></dl>
    <h3>${t('Where it comes from','線索從哪裡來')} <span>${r.evidence.length}</span></h3>
    ${r.evidence.length?`<ul class="source-list">${r.evidence.map(s=>`<li><b>${esc(label(s.label))}</b><span>${esc(s.ref)}</span><small>${t('Date not recorded','未記錄日期')}</small></li>`).join('')}</ul>
      <p class="source-note">${r.evidence.length>1&&hosts===1?t(`${r.evidence.length} records on one sample site. That is not ${r.evidence.length} independent sources.`,`${r.evidence.length} 筆紀錄都在同一個示範網站，不算 ${r.evidence.length} 個獨立來源。`):t('One record only. Find a second source that this company does not control.','只有一筆紀錄。請另找一個不是這家公司自己提供的來源。')}</p>`:
      `<p class="source-note">${t('No source on file. Start with the company register.','沒有任何來源。先從公司登記查起。')}</p>`}
    <h3>${t('Still missing','還缺什麼')}</h3>
    <ul class="missing">${[t('Date of each record','每筆紀錄的日期'),t('Operating since: check the company register','開始營運年份：核對公司登記'),t('Buying authority: ask who can issue a purchase order','採購權：確認誰有權下單'),t('Intent to buy: unknown','採購意願：未知'),...(r.domain?[]:[t('Company website','公司網站')])].map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
    <button type="button" class="research" data-own-list aria-haspopup="dialog">${t('Check my own companies the same way','用同樣方式看我的公司')}</button>`
  const qualification=`<label class="status">${tr('status')}<select id="stage">${options(['new','reviewing','hold'],state(r.id).status)}</select></label>
    ${renderGateMarkup(r,getChecks(r.id),zh)}
    ${renderAnatomyBlock(deriveAnatomy(r),zh)}`
  const contact=`<div class="lead-contact"><b>${t('First contact · demo only','第一聯絡窗口 · 示範')}</b>
      <strong>${esc(r.contact??t('No inbox on file','尚無信箱'))}</strong><p>${contactAdvice(r)}</p></div>
    <div class="colleague"></div>
    <button type="button" class="print-brief" data-print-brief>${t('Print this company · PDF','列印這家公司 · PDF')}</button>`
  // On a phone the company covers the page, so the way to step 4 comes along.
  const foot=mobile.matches&&!$('buyerCard').hidden&&!$('buyerCard').querySelector('button')?.disabled?
    `<button type="button" data-next-talk>${t('Next: practise with the buyer','下一步：和買家練習')}</button>`:''
  renderDossier(panel,r.id,head,{overview,evidence,qualification,contact},zh,foot)
  attachAssociate(panel,r,zh,category(r),askFor(r),refs(r),blocked,gate,verifiedProductQuestion(r))
}
const lower=s=>s.charAt(0).toLowerCase()+s.slice(1)
const contactAdvice=r=>r.type==='contractor'?t('Ask project procurement who issues the PO.','向專案採購確認誰簽發採購單。'):r.type==='retailer'?t('Ask the category buyer who approves new lines.','請品類買手確認誰能核准新品上架。'):t('Ask for the buyer who approves new suppliers.','請轉負責新供應商審批的採購主管。')
// One gap only, worst first: supply conflict, unknown identity, open check, thin evidence.
const biggestGap=(r,gate)=>r.supplyGaps?.length?supplyLabels(r).join(' · ')
  :r.score===null?tr('gap')
  :gate.open.length?t(`Check not ticked: “${gate.open[0]}”`,`查核未勾選：「${gate.open[0]}」`)
  :risk(r)
// The trial terms explain the order only while they are applied to this list.
function whyHere(r,gaps){
  if(view!=='all') return t('Saved record. The fit is the search score from when you saved it, without your current supply terms.','這是儲存的紀錄，匹配度是當時的搜尋分數，不含你現在的供貨條件。')
  const terms=currentTrialAssumption(query.product)
  if(r.supplyGaps?.length) return t('Conflicts with your supply terms: ','和你的供貨條件不合：')+gaps.join(' · ')+(terms?t('. Terms: ','。條件：')+terms:'')
  if(r.supplyUnmodeled) return gaps.join(' · ')+t('. Ranked by the search only.','，只依搜尋條件排名。')
  if(r.scenarioPreferred&&terms) return t('First route to check under your supply terms: ','依你的供貨條件，優先查證這條通路：')+terms
  return reason(r)
}

// Side-by-side holds four. The visitor picks which; until then it is the first four in the current order.
let walking=params.get('task')==='P', compareOn=false, comparePick=null, listMore=false
const leads=new Map()
// Easy view: the company whose dot was pressed, until the order changes.
let peek=null
// The two versions, side by side: in the title row, or under the products where the title row is full.
const viewPick=$('viewPick')
function placePick(){
  viewPick.setAttribute('aria-label',t('Which version','選擇版本'))
  viewPick.children[0].textContent=t('Simple','簡單版')
  viewPick.children[1].textContent=t('Standard','標準版')
  narrow.matches?$('marketsFoot').prepend(viewPick):$('hero').querySelector('.radar-actions').prepend(viewPick)
  const notes=document.querySelector('.field-launch.compact')
  if(notes)viewPick.after(notes)
}
narrow.addEventListener('change',placePick)
const dotSays=(r,routes)=>{
  const s=t('. ','。'), end=x=>/[。.]$/.test(x)?x:x+t('.','。'), who=label(types[r.type])
  if(r.score===null) return who+s+t('Too little on file to place it.','資料太少，還排不出來。')
  const gap=r.supplyGaps?.length?unmet(routes?.find(x=>x.buyer===r.id),offerNow(),zh)||supplyLabels(r).join(t(', ','、')):''
  return who+s+end(gap||tierText(tier(r.score))+t(': ','：')+reason(r))
}
const seenNames=new Map()
const comparePicks=()=>{
  const all=visible.map(r=>r.id), kept=comparePick?.filter(id=>all.includes(id))
  return kept??all.slice(0,4)
}
const deskHosts={ae:'wallDesk',de:'curtainDesk',us:'luggageDesk',sg:'supplyDesk',jp:'petDesk',uk:'umbrellaDesk',au:'flaskDesk','tools-us':'toolsDesk'}
// The visitor's own list loads only when asked for.
let ownList
async function openMyList(){
  try { ownList??=await import('./own-list.js?v=1') }
  catch { notify(t('Could not open. Check the connection and try again.','打不開，請確認網路後再試一次。')); return }
  if(!document.querySelector('#ownList')) ownList.openOwnList({zh,market:markets.find((m,i)=>matchesPreset(i))?.id})
}
const deskMarket=()=>Object.keys(deskHosts).find(k=>!$(deskHosts[k]).hidden)
function launchTrial(event,manual){
  if(event && (event.ctrlKey||event.metaKey||event.altKey||event.shiftKey))return
  event?.preventDefault()
  const market=markets.find((m,i)=>matchesPreset(i))
  if(market?.id==='au')return exploreFlask(zh,ids('out'))
  const lead=market&&leads.get(market.id)?.lead
  const current=(event||manual)&&listOpen&&view==='all'&&lead?{product:market.product,company:lead.name}:null
  if(manual&&!current)return
  openTrial({zh,current,manual})
}
const jumpToTerms=()=>{const k=deskMarket();if(k)(k==='sg'?$('supplyDesk').querySelector('.supply'):$(deskHosts[k])).scrollIntoView()}
// The answer card asks the same first question as the product's desk, so each company has one first question.
const deskQuestion={ae:'wall',de:'curtain',us:'luggage',sg:'pack',jp:'pet',uk:'umbrella',au:'flask','tools-us':'tools'}
const firstAsk=(id,lead)=>{const q=askOf(deskQuestion[id]);return q&&(!q.company||q.company===lead.name)?q.ask[zh?1:0]:approach(lead)}
// The company panel, the side-by-side view and the brief use that same question for the company the desk names,
// or, when the desk names none (the umbrella desk), for the company the answer card puts first.
const askFor=r=>{const id=deskMarket(), q=view==='all'&&askOf(deskQuestion[id]), who=q&&(q.company||leads.get(id)?.lead?.name);return who&&who===r.name?q.ask[zh?1:0]:approach(r)}
// The terms as they stand on the page, for the sentence that explains a change.
const offerNow=()=>{const v=id=>$(id)?.value;return {width:v('wallWidth'),moq:v({ae:'wallMoq',jp:'petMoq',sg:'moq'}[deskMarket()]),fabric:v('curtainMetres'),finished:v('curtainPieces'),price:v('price'),days:v('days')}}
function updateCardLink(id,lead,route,fit,journey){
  const el=$('cardLaunch')
  // Keep the first leads visible. The simple view hides the entire results column.
  if(easyWanted()) $('easyMore').before(el)
  else $('list').after(el)
  const quick=$('steps').querySelector('.quick-card')
  if(quick)quick.hidden=true
  el.hidden=!id||!lead
  if(el.hidden){el.replaceChildren();el.onclick=null;return}
  const terms=id==='uk'?document.querySelector('[data-umbrella-supply][aria-pressed=true]')?.textContent:currentTrialAssumption(query.product)
  if(!terms){el.hidden=true;el.onclick=null;return}
  const why=route?.use?label(route.use):id==='uk'?t('The catalogue pairs umbrellas with backpacks. Verify who sources each item.','型錄有傘和背包套組，兩項產品的採購窗口要分開核對。'):label(lead.observation)||reason(lead)
  el.innerHTML=`<div><b>${esc(lead.name)} · ${esc(label(lead.country))}</b><small>${t('Reason, first question and three checks','先查的原因、第一句問法和三件待辦')}</small></div>
    <a class="lot-link" href="?lang=${lang()}&product=${id}&trial=lot" aria-haspopup="dialog">${t('Check stock risk','試算未承購成本')} ↗</a>
    <button type="button" class="take-opportunity">${t('Get my export card','帶走海外商機卡')} ↓</button>`
  el.querySelector('.lot-link').onclick=event=>launchTrial(event,true)
  const show=()=>openCard({
    id,zh,where:label(lead.country),company:lead.name,terms,why,fit,journey,
    ask:firstAsk(id,lead),follow:route?.next?label(route.next):'',
    spares:$('luggageSpares')?.value,supply:$('curtainSupply')?.value,
    gift:document.querySelector('[data-umbrella-supply][aria-pressed=true]')?.dataset.umbrellaSupply
  })
  el.querySelector('button').onclick=show
  if(quick){quick.hidden=false;quick.onclick=show}
}

function terms() {
  const id=deskMarket(), uk=id==='uk'
  const routes=id==='sg'?supplyRows:id==='jp'?petRows:id==='ae'?wallRows:id==='de'?curtainRows:id==='us'?luggageRows:id==='au'?flaskRows:id==='tools-us'?toolsRows:null
  const applied=view==='all'&&(id==='sg'?linksSupply():id?matchesPreset(markets.findIndex(m=>m.id===id)):false)
  const gone=ids('out'), top=[...rows].sort(byFit)[0]
  // The list already carries the recommendation. Without one, hold, unless it was excluded or never modelled.
  const fits=routes?.some(r=>!r.gaps.length&&!gone.includes(r.buyer))
  const lead=uk?top:rows.find(r=>r.scenarioPreferred)??(fits?top:null)
  const nameOf=x=>seenNames.get(x)??x
  // Only the companies the desk really tested are counted. The umbrella's supply choice never changes the ranking, so it has no count.
  const tested=routes?.filter(r=>!r.buyer||!gone.includes(r.buyer)), fit=tested?.length?{ok:tested.filter(r=>!r.gaps.length).length,of:tested.length}:null
  // The backpack walkthrough keeps the controls inside its own desk until the list opens.
  const {why,brief,was}=renderTerms($('terms'),{market:listOpen?id:null,desk:id&&$(deskHosts[id]),zh,applied,complete:uk||!!routes,excluded:gone,nameOf,fit,
    lead:lead&&{id:lead.id},gapsOf:x=>unmet(routes?.find(r=>r.buyer?r.buyer===x:r.id===(x.startsWith('sg')?'sg':'ae')),offerNow(),zh)})
  if(termsChanged()) markStep(2,id)
  if(applied) {
    const abroad=id==='sg'&&lead&&!lead.id.startsWith('sg')
    const moved=abroad?t(' This case also compares the UAE, so the first company is there.',' 本案同時比較阿聯，所以第一家在阿聯。'):''
    const riskLine=id==='au'&&lead?flaskRisk(t):id==='tools-us'?toolsRisk(t):''
    // Every tested company, with what stands between it and your terms. The same rows and gaps the ranking used.
    const verdict={total:rows.length,routes:id==='sg',rows:(tested??[]).map(r=>{const row=rows.find(x=>x.id===r.buyer);return {
      name:r.buyer?nameOf(r.buyer)===r.buyer?r.company:nameOf(r.buyer):`${r.market[zh?0:1]} · ${r.name[zh?0:1]}`,mark:row?initials(row):'',ok:!r.gaps.length,lead:!!lead&&(r.buyer?r.buyer===lead.id:r.id===(lead.id.startsWith('sg')?'sg':'ae')),
      needs:needs(r,offerNow(),zh),regain:regain(r,zh),cap:r.gaps.join()==='moq'?r.qty??r.cap:null}})}
    leads.set(id,{verdict,complete:uk||!!routes,why:riskLine?[why,riskLine].filter(Boolean).join(' '):why&&why+moved,brief:riskLine||brief&&brief+moved,fit:fit&&{...fit,was},
      fits:uk?t('Its catalogue already pairs umbrellas with backpacks. The supply choice does not change the ranking.','它的型錄已經把傘和背包配成套組。供貨方式不影響排名。'):t('It fits every term you set.','符合你設定的每一項條件。')+moved,
      lead:lead?{id:lead.id,name:lead.name,where:label(lead.country),role:label(types[lead.type]),tier:tier(lead.score),tierText:tierText(tier(lead.score)),ask:firstAsk(id,lead)}:null})
  }
  // The answer belongs to the sample products. A custom search or the walkthrough has its own flow.
  const guided=listOpen&&(applied||(view!=='all'&&leads.has(id)))
  if(id) $('dealPath').dataset.market=id
  // Only the samples have an easy view. Anything else needs the list, so the full desk shows.
  const easy=guided&&easyWanted()&&view==='all'
  document.documentElement.classList.toggle('is-easy',easy)
  viewPick.hidden=!guided
  for(const b of viewPick.children) b.setAttribute('aria-pressed',String((b.dataset.view==='easy')===easy))
  $('toSteps').textContent=easy?t('↑ The answer','↑ 回到答案'):t('↑ Steps','↑ 回到步驟')
  const order=[...rows].map(r=>r.id+r.score).join()
  if(peek&&(peek.order!==order||peek.id===leads.get(id)?.lead?.id)) peek=null
  const dot=easy&&peek&&rows.find(r=>r.id===peek.id)
  const paused=gone.includes({ae:'ae1',de:'de8',us:'us8',sg:'sg0',jp:'pet0',uk:'uk0',au:'au0','tools-us':'hw-b1'}[id])
  renderSteps($('steps'),$('buyerCard'),{market:guided?id:null,zh,...leads.get(id),easy,fromStory:applied&&params.get('product')===id&&params.get('story')===({de:'xiu',uk:'qing',us:'zhe'})[id],peek:dot?{name:dot.name,text:dotSays(dot,routes)}:null,
    paused})
  renderDial($('steps'),guided?{market:id,focus:{uk:.85}[id],zh,lead:leads.get(id)?.lead?.id??null,
    product:label(markets.find(m=>m.id===id).product),img:$('markets').querySelector('[aria-pressed=true] img'),
    rows:applied?[...rows].sort(byFit).map(r=>({id:r.id,name:r.name,mark:initials(r),tier:tier(r.score),gap:!!r.supplyGaps?.length})):null,
    open:x=>{if(!easy) return $('list').querySelector(`[data-open="${x}"]`)?.click();peek={id:x,order};terms()}}:null)
  const sample=guided&&applied?id:null
  showProductStudy($('steps'),sample,zh,easy)
  const journey=corridorEntry($('steps'),zh,sample,wallRows,paused,
    sample?{lead:lead?.name,held:paused,terms:screeningChoice(id)}:null)
  updateCardLink(sample&&leads.get(id)?.complete?id:null,lead,routes?.find(r=>r.buyer===lead?.id),fit,journey)
  journey?.place(easy)
  // Keep the standard desk's first screen available for its company list.
  const followUp = $('followUp')
  if (easy) $('cardLaunch').before(followUp)
  else $('results').closest('.grid').after(followUp)
  const relay = $('orderRelay')
  const run = $('realRun')
  // The simple version keeps the answer and the take-away card in sight; the field notes and the discount check wait behind one line.
  let extras = $('easyExtras')
  if (easy) {
    if (!extras) {
      extras = document.createElement('details')
      extras.id = 'easyExtras'
      extras.className = 'easy-extras'
      extras.innerHTML = '<summary></summary><div class="easy-extras-body"></div>'
    }
    extras.querySelector('summary').innerHTML = `<b>${t('More practice','更多練習')}</b><span>${t('A real AI search and a discount check','AI 實查一次、讓價試算')}</span>`
    const body = extras.querySelector('.easy-extras-body')
    if ($('cardLaunch').nextElementSibling !== extras) $('cardLaunch').after(extras)
    if (run.parentElement !== body) body.append(run, relay)
    if (location.hash === '#orderRelay') extras.open = true
  } else {
    if (followUp.nextElementSibling !== run) followUp.after(run, relay)
    extras?.remove()
  }
  const guide=$('objectGuide')
  objectGuide(guide,sample,zh)
  if(sample){
    const anchor=easy?$('cardLaunch'):$('dealJourney')||$('cardLaunch')
    if(anchor.nextElementSibling!==guide)anchor.after(guide)
  }
  renderRealRun(run,{zh,on:easy})
  showRelay(relay,{id:guided&&applied&&lead&&!paused?id:null,zh,scope:flaskScope()})
  if (easy) extras.hidden = run.hidden && relay.hidden
  renderFollowUp(followUp, {
    market: guided && applied ? id : null, lead, t, esc, steps: $('steps'),
    showStage(stage) {
      const title = $('steps').querySelector('.ans-who dt > span:first-child')
      if (!title || !lead) return
      title.dataset.original ??= title.textContent
      title.textContent = stage ? t('Best fit · ', '條件最相符 · ') + stage : title.dataset.original
    },
    rows: applied ? [...rows].sort(byFit).map(r => ({
      id:r.id, name:r.name, fit:tier(r.score), grade:tier(r.score) + ' · ' + tierText(tier(r.score)),
      confidence: r.confidence==='paired' ? t('Multiple sources','多項來源') :
        r.confidence==='single' ? t('One source','單一來源') : t('Source pending','來源待查'),
      hold:state(r.id).status==='hold', unmodeled:r.supplyUnmodeled,
      gate:evaluateGate(r,getChecks(r.id),zh)
    })) : []
  })
  renderEasyMore($('easyMore'),{zh,on:easy,tried:triedMarkets(),total:markets.length,names:Object.fromEntries(markets.map(m=>[m.id,label(m.product)]))})
  showFieldNotes($('steps'), {
    id: guided && applied ? id : null, zh, easy,
    openLab: trial=>{
      const market=markets.find(m=>m.id===id)
      openResearch({zh,product:label(market.product),country:label(market.country),trial})
    }
  })
}

function render() {
  visible=rows.filter(r=>{
    if(filter==='high') return r.score>=80
    if(filter==='weak') return r.evidence.length<2
    return !filter || state(r.id).status===filter
  }).sort((a,b)=>sort==='name'?a.name.localeCompare(b.name):sort==='confidence'?
    b.evidence.length-a.evidence.length || byFit(a,b):byFit(a,b))
  if(!current()) selected=visible[0]?.id
  tools()
  const deck=$('compareDeck')
  const comparing=view==='short'&&compareOn&&visible.length>1
  if(view==='short') renderCompareDeck(deck,visible,{on:compareOn,picked:comparePicks(),zh,activeLens:lens,getChecks,approach:askFor,extraProductQuestion,risk,selectedId:selected})
  else { deck.hidden=true; deck.replaceChildren() }
  $('list').hidden=comparing
  list()
  terms()
  detail()
}
async function refresh() {
  const version=++refreshVersion
  const modelled=view==='all'?(linksSupply()?supplyRows:matchesPreset(pet)?petRows:matchesPreset(wall)?wallRows:matchesPreset(curtain)?curtainRows:matchesPreset(luggage)?luggageRows:matchesPreset(flask)?flaskRows:matchesPreset(toolsMarketIdx)?toolsRows:null):null
  // An excluded company cannot stay the recommendation, so the list follows the desk to the next route.
  const routes=modelled?.filter(r=>!r.buyer||!ids('out').includes(r.buyer))??null
  const cfg=lensConfig(lens)
  const nextReport=await discover(query,ids('out'),undefined,routes,cfg)
  if(version!==refreshVersion) return
  const nextRows=view==='all'?nextReport.rows:await Promise.all(ids(view).map(id=>resolveLead(id,pool[id].query,undefined,cfg)))
  if(version!==refreshVersion) return
  report=nextReport
  rows=nextRows
  for(const r of rows) seenNames.set(r.id,r.name)
  render()
}
// The guide's main button walks the four steps of the product already on screen, not another product.
async function walkFour(){
  const i=markets.findIndex((m,k)=>matchesPreset(k))
  if(i<0||!listOpen) await run(preset(i<0?0:i))
  const steps=$('steps')
  steps.scrollIntoView({block:'start'})
  steps.querySelector(easyWanted()?'[data-ez][aria-pressed=true]':'[aria-current=step]')?.focus({preventScroll:true})
}
async function run(q,walk=false) {
  listOpen=!walk
  walking=walk
  scene='sample'
  entry.hidden=true
  query=draft=q
  history.replaceState(null,'','?lang='+lang()+(walk?'&task=P':''))
  view='all'
  selected=undefined
  filter=''
  sort='score'
  save()
  shell()
  if(narrow.matches) $('filters').open=false
  await refresh()
  // A sample product stays at the top, where the steps say what to do; a search goes to its results.
  if(narrow.matches && !$('method').open) {
    if(walk) $('supplyDesk').scrollIntoView()
    else if(!markets.some((m,i)=>matchesPreset(i))) $('results').scrollIntoView()
  }
  $('panel').scrollTop=0
}

function download() {
  const columns=['demo','name','market','site','type','size','category','channel','fit','reason','contact','sources',
    'confidence','verification','next','status','star','short','out','product','risk','entry','productQuestion']
  const yn = b=>b?t('Yes','是'):t('No','否')
  const data=visible.map(r=>[tr('demo'),r.name,label(r.country),r.domain??tr('unknown'),label(types[r.type]),
    r.size??tr('unknown'),category(r),label(r.channel),r.score??tr('unknown'),[reason(r),...supplyLabels(r)].join(' · '),r.contact??tr('unknown'),
    label(r.observation)+' · '+refs(r),tr(r.confidence),tr('pending'),tr(r.next),tr(state(r.id).status),
    ...['star','short','out'].map(k=>yn(pressed(r,k))),shown(r.query.product),risk(r),askFor(r),verifiedProductQuestion(r)])
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([csv([columns.map(tr),...data])],{type:'text/csv;charset=utf-8'}))
  a.download=`TradeRadar-demo-${view}-${lang()}.csv`
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}

function changeLead(id,action,status) {
  const r=visible.find(item=>item.id===id)
  const next={query:r.query,...state(id)}
  // Keep one stable comparison basis per company across saved views.
  if(action==='status') next.status=status
  else next[action]=!next[action]
  const checks=normalizeChecks(next.checks)
  if(checks.length) next.checks=checks
  else delete next.checks
  if(!next.star && !next.short && !next.out && next.status==='new' && !checks.length) delete pool[id]
  else pool[id]=next
  save()
  if(action!=='status') notify(tr(action)+' · '+r.name+' '+(next[action]?'＋':'−'))
  if(action==='out' && !$('supplyDesk').hidden) refreshSupplyBuyer()
  if(action==='out' && !$('petDesk').hidden) mountPet()
  if(action==='out' && !$('wallDesk').hidden) mountWall()
  if(action==='out' && !$('curtainDesk').hidden) mountCurtain()
  if(action==='out' && !$('umbrellaDesk').hidden) mountUmbrella()
  if(action==='out' && !$('flaskDesk').hidden) mountFlask()
  if(action==='out' && !$('toolsDesk').hidden) mountTools()
  if(action==='out' && !$('luggageDesk').hidden) mountLuggage()
  if(view!=='all' || action==='out') $('drawer').close()
  return refresh()
}
function toggleCheck(id,checkKey) {
  const r=visible.find(item=>item.id===id)
  if(!r) return
  const next={query:r.query,...state(id)}
  const prev=new Set(getChecks(id))
  if(prev.has(checkKey)) prev.delete(checkKey)
  else prev.add(checkKey)
  const checks=normalizeChecks([...prev])
  if(id.startsWith('au')){
    if(checks.includes('terms'))next.flaskScope=flaskScope()
    else delete next.flaskScope
  }
  if(id.startsWith('hw-')){
    if(checks.includes('terms'))next.toolsScope=toolsScope()
    else delete next.toolsScope
  }
  if(checks.length) next.checks=checks
  else delete next.checks
  if(!next.star && !next.short && !next.out && next.status==='new' && !checks.length) delete pool[id]
  else pool[id]=next
  save()
  render()
}

$('search').oninput=()=>{
  const f=new FormData($('search'))
  draft={product:canon(f.get('product')),country:canon(f.get('country')),type:f.get('type'),strict:f.has('strict'),
    size:f.get('size'),limit:Number(f.get('limit')),extra:f.get('extra'),exclude:f.get('exclude')}
}
$('search').onsubmit=e=>{ e.preventDefault(); run(draft) }
let shareTimer=0
function shareUrl(){
  const u=new URL(location.origin+location.pathname)
  u.searchParams.set('lang',lang())
  if(diagnosticOpen) {
    u.searchParams.set('mode','engine')
    const industry = diagnosticDesk.getIndustry()
    if(industry !== 'hardware-us') u.searchParams.set('industry',industry)
    return u.href
  }
  if(!entry.hidden) {
    u.searchParams.set('case',scene)
    return u.href
  }
  if(!listOpen) u.searchParams.set('task','P')
  const market=markets.find(m=>m.product.includes(query.product)&&m.country.includes(query.country))
  if(market&&['jp','uk','de','us','sg','au','tools-us'].includes(market.id)) u.searchParams.set('product',market.id)
  return u.href
}
async function copyShareText(text){
  try{
    if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(text);return true}
  }catch{}
  try{
    const ta=document.createElement('textarea')
    ta.value=text;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0'
    document.body.append(ta);ta.select()
    const ok=document.execCommand('copy')
    ta.remove()
    return ok
  }catch{return false}
}
async function handleShare(){
  const url=shareUrl()
  if(await copyShareText(url)){
    const shareBtn=$('share'), shareLabel=$('shareLabel')
    if(shareBtn&&shareLabel){
      shareBtn.classList.add('is-copied')
      shareLabel.textContent=t('Copied','已複製')
      clearTimeout(shareTimer)
      shareTimer=setTimeout(()=>{
        shareBtn.classList.remove('is-copied')
        shareLabel.textContent=t('Share','分享')
      },2400)
    }
    notify(t('TradeRadar link copied. Paste it to share.','已複製 TradeRadar 連結，貼上即可分享。'))
    return
  }
  if(typeof navigator.share==='function'){
    try{await navigator.share({title:document.title,url});return}catch{}
  }
  notify(t('Could not copy automatically. Please copy from the address bar.','無法自動複製，請從網址列複製。'))
}
document.addEventListener('click',async e=>{
  const diagLink=e.target.closest('a#diagnosticHero')
  if(diagLink && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey){
    e.preventDefault()
    void setDiagnosticMode(!diagnosticOpen)
    return
  }
  const b=e.target.closest('button')
  if(!b) return
  if(b.closest('#research'))return
  if(b.closest('#diagnosticEngine'))return
  if(b.id==='diagnosticOpen'||b.hasAttribute('data-open-diagnostic')){void setDiagnosticMode(b.id==='diagnosticOpen'?!diagnosticOpen:true);return}
  if(b.id==='rd-resume'){openResearch({zh,resume:true});return}
  if(b.id==='director-open'||b.id==='executive-open'){
    const uk=markets.find(m=>m.id==='uk'&&m.product.includes(query.product)&&m.country.includes(query.country))
    if(matchesPreset(pet)){
      if(!petRows?.length){
        notify(petRows?t('Restore a lead before review.','請先還原至少一家企業。'):t('Enter a valid factory minimum.','請填寫有效的工廠起訂量。'))
        return
      }
      const jp={routes:petRows,moq:$('petMoq').value,mixed:$('petMixed').checked}
      openResearch({zh,jp,product:label(markets[pet].product),country:label(markets[pet].country),directorDemo:true,executive:b.id==='executive-open'})
      return
    }
    openResearch({zh,uk,product:uk?label(uk.product):t('Pet bowl','寵物水碗'),country:uk?label(uk.country):t('Japan','日本'),directorDemo:true,executive:b.id==='executive-open'})
    return
  }
  if(b.id==='rd-open'||b.id==='rd-live'){
    const ctx=apiBlueprintContext()
    const live=b.id==='rd-live'?liveSearchState.results:null
    openResearch({zh,product:live?.product??ctx.customProduct,country:live?.country??ctx.customCountry,trial:live?.trial??ctx.trialAssumption,live:live?.items})
    return
  }
  if(b.dataset.day)return runDay(b.dataset.day)
  if(b.dataset.co)return teach(b)
  if(b.dataset.case==='brief'){
    const box=entry.querySelector('.fo-prompt')
    box.hidden=false
    box.select()
    try{
      await navigator.clipboard.writeText(box.value)
      b.textContent=t('Copied · Edit below','已複製，可自行改寫')
    }catch{b.textContent=t('Select and copy below','請手動複製下方文字')}
    return
  }
  if(b.dataset.reply){
    reply=b.dataset.reply
    showCase()
    entry.querySelector('[data-reply][aria-pressed=true]').focus({preventScroll:true})
    return
  }
  if(b.dataset.kind){
    kind=b.dataset.kind
    showCase()
    entry.querySelector('[data-kind][aria-pressed=true]').focus({preventScroll:true})
    return
  }
  if(b.dataset.case)return caseAction(b.dataset.case)
  const {market,tab,open,action,id,lens:nextLens,compareOpen,compareRemove}=b.dataset
  if(nextLens && isLens(nextLens)) {
    lens=nextLens
    save()
    await refresh()
    document.querySelector(`[data-lens="${lens}"]`)?.focus({preventScroll:true})
    return
  }
  if(compareOpen) {
    resetDossier()
    selected=compareOpen
    render()
    $('panel').scrollTop=0
    if(mobile.matches) { $('drawer').showModal(); $('drawer').scrollTop=0 }
    return
  }
  if(compareRemove) {
    await changeLead(compareRemove,'short')
    return
  }
  if(b.dataset.compareMode) {
    compareOn=b.dataset.compareMode==='on'
    render()
    document.querySelector(`[data-compare-mode="${b.dataset.compareMode}"]`)?.focus({preventScroll:true})
    return
  }
  if(b.id==='openCompare') {
    compareOn=true
    view='short'
    selected=undefined
    filter=''
    await refresh()
    $('compareDeck')?.scrollIntoView({block:'start'})
    return
  }
  if(b.id==='comparePrint') {
    $('companyReport')?.remove()
    const picked=visible.filter(r=>comparePicks().includes(r.id))
    if(picked.length<2) return
    const target=document.createElement('article')
    target.id='companyReport'
    target.innerHTML=buildComparePrint(picked,{all:visible,zh,activeLens:lens,getChecks,approach,productQuestion:verifiedProductQuestion,risk})
    document.body.append(target)
    window.addEventListener('afterprint',()=>target.remove(),{once:true})
    window.print()
    return
  }
  if(market!==undefined) {
    pickedWallpaper = markets[Number(market)]?.id === 'ae'
    return run(preset(Number(market)))
  }
  if(tab) {
    view=tab
    compareOn=false
    selected=undefined
    filter=''
    await refresh()
    document.querySelector(`[data-tab="${tab}"]`).focus({preventScroll:true})
  }
  if(open) {
    markStep(3)
    terms()
    resetDossier()
    selected=open
    list()
    detail()
    $('panel').scrollTop=0
    document.querySelector(`[data-open="${open}"]`).focus({preventScroll:true})
    if(mobile.matches) { $('drawer').showModal(); $('drawer').scrollTop=0 }
  }
  if(action) {
    const inDrawer=$('drawer').open
    const inPanel=!!b.closest('aside')
    await changeLead(id,action)
    const target=`[data-id="${id}"][data-action="${action}"]`
    const parent=inDrawer && $('drawer').open?$('drawer'):inPanel?$('panel'):$('list')
    parent.querySelector(target)?.focus({preventScroll:true})
  }
  if('nextTalk' in b.dataset) {
    // Closing hands focus back to the row first; the talk takes over after that.
    $('drawer').addEventListener('close',()=>setTimeout(startTalk),{once:true})
    $('drawer').close()
    return
  }
  if('ownList' in b.dataset) { void openMyList(); return }
  if(b.id==='listMore') {
    listMore=!listMore
    tools()
    $('listMore').focus({preventScroll:true})
  }
  if(b.id==='briefPrint' || 'printBrief' in b.dataset) {
    $('companyReport')?.remove()
    const r=current()
    if(!r)return
    const target=document.createElement('article')
    target.id='companyReport'
    const gate=evaluateGate(r,getChecks(r.id),zh)
    const fields=[
      [t('Market / role','市場與角色'),label(r.country)+' · '+label(types[r.type])],
      [t('Website / inbox','網站與信箱'),[r.domain,r.contact].map(v=>v||tr('unknown')).join(' · ')],
      [t('Operating since','開始營運年份'),t('Unknown. Check the registry.','待核對公司登記及營運紀錄。')],
      [t('Products / channel','產品與通路'),category(r)+' · '+label(r.channel)],
      [t('Evidence','背景線索'),label(r.observation)],
      [t('Commercial fit','商業適配'),(r.score===null?tr('unknown'):tier(r.score)+' '+tierText(tier(r.score)))+' · '+reason(r)+' · '+tr(r.confidence)],
      [t('Six score parts','六項分數'),r.parts.map(p=>`${tr(p.key)} ${p.factor===null?'?':Number(p.points.toFixed(1))}/${p.weight}`).join(' · ')],
      [t('Why it ranks here','為什麼排在這裡'),whyHere(r,supplyLabels(r))],
      [t('Lead status','跟進狀態'),tr(state(r.id).status)],
      [t('Readiness gate','出手門檻'),`${gate.badge} (${gate.done}/${gate.total})` + (gate.open.length?` · ${t('Open: ','尚待確認：')}${gate.open.join(zh?'；':'; ')}`:'')],
      ...(gate.verified.length?[[t('Checked by hand','已人工核對'),gate.verified.join(zh?'；':'; ')]]:[]),
      [t('Ask a person','待人工確認'),anatomyQuestions(deriveAnatomy(r),zh).join(' ')],
      [t('Risk','待核實'),risk(r)+' '+t('Purchasing authority and intent remain unknown.','採購權與意願未知。')],
      [t('Who to contact','聯絡方向'),contactAdvice(r)],
      [tr('entry'),r.supplyGaps?.length?supplyLabels(r).join(' · ')+' · '+approach(r):askFor(r)],
      ...(extraProductQuestion(r)?[[tr('productQuestion'),extraProductQuestion(r)]]:[]),
      [t('Source references','資料出處'),refs(r)]
    ]
    target.innerHTML=`<b>TRADERADAR　/　${t('SYNTHETIC COMPANY BRIEF','企業背景簡報 · 合成示範')}</b><h1>${esc(r.name)}</h1>
      <p>${t('Research priority only. Example domains and contacts are not for outreach.','僅供研究排序。示範網域及信箱不可用於實際聯絡。')}</p>
      <dl>${fields.map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`
    document.body.append(target)
    window.addEventListener('afterprint',()=>target.remove(),{once:true})
    window.print()
  }
  if(b.id==='guideOpen'){ $('guide').showModal();$('guide').scrollTop=0 }
  if(b.id==='apiBlueprintOpen' || b.dataset.openApiBlueprint) {
    apiCustomProduct=undefined
    apiCustomCountry=undefined
    renderApiDialog($('apiDialog'), apiBlueprintContext())
    $('apiDialog').showModal()
    return
  }
  if(b.id==='apiClose') { $('apiDialog').close(); return }
  if(b.dataset.apiMode) {
    apiMode=b.dataset.apiMode
    renderApiDialog($('apiDialog'), apiBlueprintContext())
    $('apiDialog').querySelector(`[data-api-mode="${apiMode}"]`)?.focus({preventScroll:true})
    return
  }
  if(b.dataset.apiProvider) {
    apiProvider=b.dataset.apiProvider
    apiDevOpen=true
    renderApiDialog($('apiDialog'), apiBlueprintContext())
    $('apiDialog').querySelector(`[data-api-provider="${apiProvider}"]`)?.focus({preventScroll:true})
    return
  }
  if(b.id==='apiCopyPrompt') {
    const ctx=apiBlueprintContext()
    const brief=buildLiveSearchBrief({ ...ctx, shownProduct: ctx.customProduct, shownCountry: ctx.customCountry })
    const status=$('apiCopyStatus')
    try {
      await navigator.clipboard.writeText(brief.promptText)
      if(status) status.textContent=t('Prompt copied — paste into your AI chat','已複製！直接貼進 ChatGPT / Gemini / DeepSeek 即可')
      notify(t('Buyer-search prompt copied','已複製找買家指令'))
    } catch {
      if(status) status.textContent=t('Select and copy the text above','請手動複製上方文字')
    }
    return
  }
  if(b.id==='apiDownloadJson') {
    const ctx=apiBlueprintContext()
    const brief=buildLiveSearchBrief({ ...ctx, shownProduct: ctx.customProduct, shownCountry: ctx.customCountry })
    const blob=new Blob([JSON.stringify(brief.jsonSpec,null,2)],{type:'application/json;charset=utf-8'})
    const a=Object.assign(document.createElement('a'),{
      href:URL.createObjectURL(blob),
      download:`trade-radar-live-brief-${lang()}.json`,
    })
    a.click()
    URL.revokeObjectURL(a.href)
    const status=$('apiDevStatus')
    if(status) status.textContent=t('Brief JSON downloaded','已下載任務規格 JSON')
    notify(t('Live search brief JSON downloaded','已下載 API 任務規格 JSON'))
    return
  }
  if(b.id==='apiClearKey') {
    sessionGeminiKey=''
    liveSearchState={loading:false,error:'',results:null}
    renderApiDialog($('apiDialog'), apiBlueprintContext())
    notify(t('API key and live results cleared from memory','已從記憶體清除金鑰與搜尋結果'))
    return
  }
  if(b.id==='apiRunLive') {
    const ctx=apiBlueprintContext()
    liveSearchState={loading:true,error:'',results:null}
    renderApiDialog($('apiDialog'), apiBlueprintContext())
    try {
      const results=await runLiveGeminiSearch({
        apiKey: sessionGeminiKey,
        product: ctx.customProduct,
        country: ctx.customCountry,
        buyerType: ctx.buyerTypeLabel,
        strict: Boolean(query.strict),
        lens,
        mustInclude: query.extra,
        exclude: query.exclude,
        zh,
      })
      liveSearchState={loading:false,error:'',results:{...results,product:ctx.customProduct,country:ctx.customCountry,trial:ctx.trialAssumption}}
    } catch(err) {
      liveSearchState={loading:false,error:err?.message||t('Search failed','搜尋失敗'),results:null}
    }
    renderApiDialog($('apiDialog'), apiBlueprintContext())
    return
  }
  if(b.id==='apiExportLiveCsv') {
    const items=liveSearchState?.results?.items||[]
    if(!items.length) return
    const blob=new Blob([buildLiveCsv(items,zh)],{type:'text/csv;charset=utf-8'})
    const a=Object.assign(document.createElement('a'),{
      href:URL.createObjectURL(blob),
      download:`trade-radar-live-results-${lang()}.csv`,
    })
    a.click()
    URL.revokeObjectURL(a.href)
    notify(t('Live results CSV exported','已下載即時搜尋名單 CSV'))
    return
  }
  if(b.dataset.view) {
    if(b.getAttribute('aria-pressed')==='true') return
    const easy=b.dataset.view==='easy'
    setView(easy)
    if(easy&&view!=='all') { view='all'; filter=''; await refresh() } else terms()
    const to=$(easy?'steps':'results')
    to.scrollIntoView({block:'start'})
    to.querySelector(easy?'[data-ez][aria-pressed=true]':'[data-tab]')?.focus({preventScroll:true})
    return
  }
  if(b.id==='showList') { listOpen=true; gate(); terms(); $('results').scrollIntoView({block:'start'}) }
  if(b.id==='export') download()
  if(b.id==='share') { await handleShare(); return }
  if(b.id==='close') $('drawer').close()
  if(b.id==='language') {
    zh=!zh
    const jpActive=query.product===markets[pet].product[0]
    const nextSearch='?lang='+lang()+
      (diagnosticOpen
        ? '&mode=engine'+(diagnosticDesk.getIndustry() !== 'hardware-us'?'&industry='+diagnosticDesk.getIndustry():'')
        : (!entry.hidden?'&case='+scene:!listOpen?'&task=P':jpActive?'&product=jp'+(handoffScenario?'&handoff='+handoffScenario:''):query.product===markets[curtain].product[0]?'&product=de':matchesPreset(flask)?'&product=au':matchesPreset(toolsMarketIdx)?'&product=tools-us':matchesPreset(umbrella)?'&product=uk':query.product===markets[luggage].product[0]?'&product=us':matchesPreset(backpack)?'&product=sg':''))
    history.replaceState(null,'',nextSearch)
    shell()
    await refresh()
  }
  if(b.id==='reset' && confirm(t('Clear saved searches, lists and statuses in this demo?','清除這個示範工具的搜尋、名單與狀態？'))) {
    handoffScenario=null
    pool={}
    lens='balanced'
    clearBriefs()
    $('method').open=false
    resetSupply()
    resetPet()
    resetWall()
    resetCurtain()
    clearCurtainBuyer()
    resetUmbrella()
    resetLuggage()
    resetFlask()
    resetTools()
    showRelay($('orderRelay'),{id:null})
    forgetSteps()
    forgetDoors()
    ownList?.forgetOwnList()
    try { localStorage.removeItem(followUpKey); localStorage.removeItem(ruleKey) } catch { persisted=false; storage() }
    await run(preset(0))
    try { localStorage.removeItem(key) } catch { persisted=false; storage() }
    forgetView()
    notify(t('Demo reset','已重設示範'))
  }
})
document.addEventListener('change',async e=>{
  const pick=e.target.dataset?.comparePick
  if(pick) {
    const now=comparePicks()
    comparePick=now.includes(pick)?now.filter(id=>id!==pick):[...now,pick].slice(0,4)
    render()
    document.querySelector(`[data-compare-pick="${pick}"]`)?.focus({preventScroll:true})
    return
  }
  const checkKey=e.target.dataset?.gateCheck
  if(checkKey && selected) {
    const inDrawer=$('drawer').open
    toggleCheck(selected,checkKey)
    const host=inDrawer?$('drawer'):$('panel')
    host.querySelector(`[data-gate-check="${checkKey}"]`)?.focus({preventScroll:true})
    return
  }
  const id=e.target.id
  if(id==='filter') filter=e.target.value
  else if(id==='sort') sort=e.target.value
  else if(id==='stage') await changeLead(selected,'status',e.target.value)
  else return
  if(id!=='stage') render()
  $(id)?.focus({preventScroll:true})
})
$('apiDialog').addEventListener('input',e=>{
  const id=e.target.id
  if(id==='apiGeminiKey') { sessionGeminiKey=e.target.value; return }
  if(id==='apiCustomProduct') apiCustomProduct=e.target.value
  else if(id==='apiCustomCountry') apiCustomCountry=e.target.value
  else return
  const ctx=apiBlueprintContext()
  const brief=buildLiveSearchBrief({ ...ctx, shownProduct: ctx.customProduct, shownCountry: ctx.customCountry })
  const pEl=$('apiPreviewCode')
  if(pEl) pEl.textContent=brief.promptText
  const jEl=$('apiJsonSpecCode')
  if(jEl) jEl.textContent=JSON.stringify(brief.jsonSpec,null,2)
})
$('apiDialog').addEventListener('toggle',e=>{
  if(e.target?.id==='apiDevFold') apiDevOpen=Boolean(e.target.open)
},true)
const quickTerms=bindTerms($('terms'),jumpToTerms)
// The umbrella desk never re-ranks, so it has no refresh of its own.
$('terms').addEventListener('click',()=>{ if(deskMarket()==='uk') setTimeout(terms) })
$('terms').open=!narrow.matches
const stepActs={
  trial(){exploreFlask(zh,ids('out'))},
  products(){$('markets').scrollIntoView({block:'nearest'});$('markets').querySelector('[aria-pressed=true]')?.focus({preventScroll:true})},
  terms(change){
    if(change) return quickTerms.set(...change)
    $('terms').open=true
    $('terms').scrollIntoView({block:'nearest'})
    $('terms').querySelector('.desk-controls button,.desk-controls input')?.focus({preventScroll:true})
  },
  reset(){quickTerms.reset()},
  async open(evidence=false){
    const id=leads.get(deskMarket())?.lead?.id
    if(view!=='all'||(evidence&&filter)) { view='all'; filter=''; await refresh() }
    const row=$('list').querySelector(`[data-open="${id}"]`)??(evidence?null:$('list').querySelector('[data-open]'))
    row?.click()
    if(!mobile.matches) row?.scrollIntoView({block:'nearest'})
    if(evidence&&row){
      const tab=$(mobile.matches?'drawer':'panel').querySelector('[data-dossier="evidence"]')
      tab?.click()
      tab?.focus()
    }
  },
  next(){void run(preset((markets.findIndex(m=>m.id===deskMarket())+1)%markets.length))}
}
bindSteps($('steps'),stepActs)
bindEasy($('steps'),(term,value)=>{quickTerms.set(term,value);keepAnswerInView($('steps'))})
$('list').addEventListener('pointerover',e=>pointAt(e.target.closest('.lead')?.querySelector('[data-open]').dataset.open))
$('list').addEventListener('pointerleave',()=>pointAt(null))
// On a phone the talk is far below the list, so offer the way back while the steps are out of sight.
new IntersectionObserver(([x])=>{$('toSteps').hidden=$('steps').hidden||x.isIntersecting||x.boundingClientRect.top>0}).observe($('steps'))
$('toSteps').onclick=()=>{$('steps').scrollIntoView({block:'start'});$('steps').querySelector('[data-step-do]')?.focus({preventScroll:true})}
// Capture phase: the backpack desk stops its own button clicks from bubbling this far.
document.addEventListener('click',e=>{ if(e.target.closest?.('[data-rh=start]')) { markStep(4); setTimeout(terms) } },true)
bindSteps($('buyerCard'),stepActs)
bindDossier($('panel'))
bindDossier($('drawer'))
// Escape or the close button returns to the row, even after a refresh replaced it.
// Closing the window really clears the key, as the notice says.
$('apiDialog').addEventListener('close',()=>{sessionGeminiKey='';const k=$('apiGeminiKey');if(k) k.value=''})
$('drawer').addEventListener('close',()=>{
  if(selected && !document.querySelector('dialog[open]')) $('list').querySelector(`[data-open="${selected}"]`)?.focus({preventScroll:true})
})
mobile.onchange=()=>{
  $('drawer').close()
  $('drawer').innerHTML=$('panel').innerHTML=''
  render()
}
const factoryEntry=params.get('sourcing')==='factory' && !diagnosticOpen &&
  !['task','research','case','list','handoff','story','trial','guide'].some(k=>params.has(k))
// The homepage offers a wallpaper example even if a visitor last researched something else.
if(factoryEntry && params.get('product')==='ae')query=draft=preset(wall)
const dealEntry=!diagnosticOpen &&
  !['task','research','list','handoff','story','trial','guide','sourcing'].some(k=>params.has(k))
const hotelCase=dealEntry && params.get('case')==='corridor' && (!params.has('product')||params.get('product')==='ae')
if(hotelCase)query=draft=preset(wall)
if(params.get('product')==='jp'&&!params.has('task'))query=draft=preset(pet)
// Seed only the matching desk, once. Later edits and resets belong to the workbench.
if(params.get('product')==='de'&&!params.has('task')){
  query=draft=preset(curtain)
  if(params.get('story')==='xiu')resetCurtain(params.get('supply'),params.get('pieces'),params.get('wash'))
}
if(params.get('product')==='uk'&&!params.has('task')){
  query=draft=preset(umbrella)
  if(params.get('story')==='qing')resetUmbrella(params.get('supply'))
}
if(params.get('product')==='us'&&!params.has('task')){
  query=draft=preset(luggage)
  if(params.get('story')==='zhe')resetLuggage(params.get('spares'))
}
if((params.get('product')==='au'||params.get('trial')==='au'||params.get('research')==='au')&&!params.has('task'))query=draft=preset(flask)
if(params.get('product')==='tools-us'&&!params.has('task'))query=draft=preset(toolsMarketIdx)
if(params.get('product')==='sg'&&!params.has('task'))query=draft=preset(backpack)
if(params.get('task')==='P' && query.product!==markets[backpack].product[0]) query=draft=preset(backpack)
shell()
if(location.hash==='#method' && !$('method').hidden) { $('method').open=true; requestAnimationFrame(()=>$('method').scrollIntoView()) }
await refresh()
if(diagnosticOpen) await setDiagnosticMode(true)
if(params.get('guide')==='1') $('guide').showModal()
else if(dealEntry && params.get('table')==='1' && params.get('product')===deskMarket()){
  const {tableDesk}=await import('./negotiation/table-desk.js?v=auto')
  tableDesk(deskMarket(),zh,()=>$(hotelCase?'corridor-open':'deal-open')?.click())
}
else if(hotelCase)$('corridor-open')?.click()
else if(dealEntry && params.get('case')==='desk' && params.get('product')===deskMarket()) $('deal-open')?.click()
else if(params.get('case')==='freight'){
  example=await resolveLead(scenarioBuyers.sg,preset(backpack))
  scene='freight'
  showCase()
}
else if(params.get('case')==='sample')await caseAction('initial')
else if(params.get('case')==='coach'){
  scene='coach'
  showCase()
}else if(params.get('case')==='day'){
  await runDay('initial')
}

if(params.get('list')==='own')await openMyList()
if(params.get('research')==='executive')$('executive-open').click()
if (!document.querySelector('dialog[open]') && !['case','task','list','handoff'].some(key=>params.has(key))) {
  if(params.get('research')==='au') openResearch({zh,...researchTask(zh,params.get('route'))})
  else if(!params.has('research')&&['au','lot'].includes(params.get('trial')))launchTrial(null,params.get('trial')==='lot')
}
if(params.get('research')==='director')$('director-open').click()
if(params.get('research')==='demo'){openResearch({zh,product:'Wallpaper',country:'UAE'});$('rd-demo').click()}

if(factoryEntry && !document.querySelector('dialog[open]') && !$('steps').hidden) {
  $('tradeStudy')?.click()
  document.querySelector('.study-sheet [data-factory]')?.click()
  const here=new URL(location.href)
  here.searchParams.delete('sourcing')
  history.replaceState(null,'',here)
}

function updateResume(){const b=$('rd-resume');if(b)b.hidden=!recentCount()}
window.addEventListener('radar-history',updateResume)
window.addEventListener('storage',updateResume)

mobileGuide(()=>{
  const target=document.querySelector('#dealJourney .tp-more summary')
  if(!target||!easyWanted()||!$('steps').querySelector('.ans-who'))return null
  const pos=$('steps').getBoundingClientRect()
  if(pos.top>innerHeight*.65||pos.bottom<0)return null
  return {anchor:$('steps').querySelector('.ez-top'),key:'lead-'+deskMarket(),target,also:[$('deal-open'),$('corridor-open')],text:t('See the deal & brief','看交易與主管簡報')}
})
