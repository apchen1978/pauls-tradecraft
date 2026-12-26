// UK umbrella desk: print on stock, or make a new umbrella? The choice only sets up the conversation with the
// simulated buyer Eleanor Shaw (synthetic account Alder Quay Gifts, uk0). It never changes scores or the ranking.
import {clearNext,nextHtml,nextClick} from './next-answer.js?v=2'
import {createBuyerPanel} from './buyer-panel.js?v=3'
import {ENQUIRY,SUPPLIES,umbrellaConversation} from './umbrella-dialogue.js?v=1'

const ACCOUNT='uk0'
const state={supply:'unsure'}

export function umbrellaBuyerReaction(supply,excluded=[]){
  if(excluded.includes(ACCOUNT)) return {state:'excluded'}
  if(!SUPPLIES.includes(supply)) return {state:'invalid'}
  return {state:'open',supply,terms:supply}
}

function notes(re,t){
  const check=[
    re.supply==='stock'?t('Check whether the stock umbrella really has the amber trim and zipped sleeve.','核對現貨傘是否真的有琥珀滾邊和拉鍊傘套。')
      :re.supply==='made'?t('Ask the factory for the minimum per colour, the sample cost and the sample time.','向工廠確認每色底量、樣品費與打樣時間。')
      :t('Decide which parts can be printed on stock and which need a new run.','分清哪些能用現貨加印，哪些要新做。'),
    t('Work back from the event date, one timeline for each product.','從活動日往回推，兩項產品各排一條時程。')
  ]
  return {check,unknown:[
    t('Event date (to ask)','活動日期（待問）'),
    t('Who approves the backpack (to check)','背包由誰核准（待查）'),
    t('Minimum per colour and sample cost (to check)','每色底量與樣品費（待核）'),
    t('Who gives final approval (unverified)','最終核准權（待查）'),
    t('Actual buying intent (unknown; a rehearsal is not an order)','實際採購意願（未知；預演不代表會下單）')
  ],basis:[
    [t('Known clue','已知線索'),t('The catalogue pairs folding umbrellas with laptop backpacks. That shows a set, not who buys each part.','型錄把摺疊傘和電腦背包配成套組。這只證明有套組，不代表知道各由誰採購。')],
    [t('Scenario','情境設定'),t(`An enquiry for ${ENQUIRY} umbrellas. She reviews umbrellas and a colleague reviews bags (synthetic, unverified)`,`詢問 ${ENQUIRY} 把傘。她評估雨傘，另一位同事審背包（合成設定，未核實）`)]
  ]}
}

const buyer=createBuyerPanel({
  titleId:'umbrellaRehearsalTitle', liveId:'umbrellaRehearsalLive', account:'Alder Quay Gifts',
  // Portraits by Astra (2026-12-23): shaw-{neutral,skeptical,open}-{480,800}.webp, loaded only inside this desk.
  door:'uk', portrait:'shaw', portraitReady:true, altLang:()=>'en',
  text:t=>({
    name:'Eleanor Shaw', altName:'', initials:'ES',
    role:t('Corporate merchandise buying manager · London','倫敦 · 企業禮贈品採購經理'),
    authority:t('Reviews umbrellas. Final approval: unverified.','評估雨傘；最終核准權待查。'),
    intro:t('Choose what you can really supply, then rehearse what this buyer is likely to ask first.','先選你真正能供的方式，再預演這位買手可能先問什麼。')
  }),
  react:ctx=>umbrellaBuyerReaction(ctx.supply,ctx.excluded),
  talk:(re,picks)=>umbrellaConversation(re.supply,picks),
  notes,
  excluded:t=>t('Alder Quay Gifts is excluded, so the rehearsal is paused. Restore it from Excluded to rehearse again.','Alder Quay Gifts 已被排除，預演暫停。從排除名單還原後可重新預演。'),
  invalid:t=>t('Choose a supply route to continue.','請先選擇供貨方式。'),
  compare:()=>'',
  handoff:(ctx,t)=>t('To brief the research, open Alder Quay Gifts in the list and use the task brief.','要交辦查證，請在名單打開 Alder Quay Gifts，使用「交辦草稿」。')
})

export const clearUmbrellaBuyer=buyer.clear
export function resetUmbrella(supply){
  state.supply=SUPPLIES.includes(supply)?supply:'unsure'
  buyer.clear();clearNext('umbrella')
}

export function umbrellaDesk(el,zh,excluded=[]){
  const t=(en,cn)=>zh?cn:en
  const choices={
    unsure:t('Not sure yet','還沒分清楚'),
    stock:t('Print on stock','現貨加印'),
    made:t('Make a new umbrella','新做整把傘')
  }
  el.innerHTML=`<div class="supply">
    <small>${t('Synthetic data · UK · No live buyer search','全合成資料 · 英國 · 未連接即時買家搜尋')}</small>
    <div class="heading"><h2>${t('Print on a stock umbrella, or make a new one?','替現貨印標，還是新做一把傘？')}</h2></div>
    <p>${t(`A client wants ${ENQUIRY} umbrellas and laptop backpacks as one welcome gift. Two products, two samples, one event date.`,`客戶想用 ${ENQUIRY} 把傘搭配電腦背包，做成歡迎禮。兩項產品、兩份樣品，只有一個活動日。`)}</p>
    <img class="umbrella-art" src="umbrella-1200.webp?v=3" srcset="umbrella-800.webp?v=3 800w, umbrella-1200.webp?v=3 1200w" sizes="(max-width:800px) 100vw, 530px" width="1200" height="1200" alt="${t('White Horse folding umbrella, open and in its travel sleeve','白馬商務摺疊傘，展開與收納示意')}">
    <div class="desk-controls"><div class="presets" role="group" aria-label="${t('What can you supply?','你能供什麼？')}">${SUPPLIES.map(id=>`<button type="button" data-umbrella-supply="${id}">${choices[id]}</button>`).join('')}</div></div>
    <section class="buyer-rehearsal" id="umbrellaRehearsal" aria-labelledby="umbrellaRehearsalTitle"></section>
    <p class="rh-live" id="umbrellaRehearsalLive" aria-live="polite"></p>
    <div id="umbrellaNext"></div>
    <p class="fine">${t('This choice only changes the conversation, not the scores or the list. The enquiry and roles are synthetic.','這組選項只影響對話，不改分數或名單。詢單數量與職務分工皆為合成設定。')}</p>
  </div>`
  const controls=el.querySelector('.desk-controls')
  function draw(){
    for(const b of controls.querySelectorAll('[data-umbrella-supply]')) b.setAttribute('aria-pressed',String(b.dataset.umbrellaSupply===state.supply))
    buyer.render(el.querySelector('#umbrellaRehearsal'),{zh,supply:state.supply,excluded})
    el.querySelector('#umbrellaNext').innerHTML=nextHtml('umbrella',{},zh)
  }
  el.onclick=e=>{
    if(buyer.click(e.target)||nextClick(e.target,'umbrella',{},zh,draw,el)) return
    const next=e.target.closest('[data-umbrella-supply]')?.dataset.umbrellaSupply
    if(!next) return
    state.supply=next
    draw()
  }
  draw()
}
