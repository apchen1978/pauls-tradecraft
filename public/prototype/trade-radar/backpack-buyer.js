// Marcus Tan: the simulated buyer for the Singapore backpack trial, tied to the synthetic account Quay Trail (sg0).
import {compare} from './supply.js'
import {backpackConversation} from './backpack-dialogue.js?v=1'
import {createBuyerPanel} from './buyer-panel.js?v=2'

const ACCOUNT='sg0', ROUTE='sg'

// Pure: Marcus only reads the Singapore gift route, with whatever limits the visitor set for it.
export function backpackBuyerReaction(offer,briefs,excluded=[]){
  if(excluded.includes(ACCOUNT)) return {state:'excluded'}
  const mine=compare(offer,briefs)?.find(r=>r.id===ROUTE)
  if(!mine) return {state:'invalid'}
  // One worry at a time: quantity, then time, then price.
  const key=['moq','days','price'].find(k=>mine.gaps.includes(k))??'fits'
  return {state:mine.gaps.length?'skeptical':'open',key,gaps:mine.gaps,
    qty:mine.qty,moq:offer.moq,days:offer.days,price:offer.price,capDays:mine.days,capPrice:mine.cap,
    // The audit report means nothing to him, so changing it does not restart the conversation.
    terms:[offer.moq,offer.price,offer.days,mine.cap,mine.days].join('|')}
}

function notes(re,t){
  const check=[]
  if(re.gaps.includes('moq')) check.push(t(`Ask the factory whether ${re.qty} pieces are possible on an existing bag, and at what price.`,`問工廠用現有的包能否做 ${re.qty} 件，價格多少。`))
  if(re.gaps.includes('days')) check.push(t('Ask the factory which stage can be shortened, and what that costs.','問工廠哪一段能縮短，要加多少費用。'))
  if(re.gaps.includes('price')) check.push(t('Split the price into bag, logo and packing.','把價格拆成包、印標、包裝三項。'))
  check.push(t('Add sampling and shipping to the factory days before you give an arrival date.','給到貨日期之前，先把打樣和運送加進出廠天數。'))
  return {check,unknown:[
    t('Sampling time and shipping time (to check)','打樣時間與運送時間（待核）'),
    t('The client’s delivery date (to ask)','客戶要拿到的日期（待問）'),
    t('Whether Quay Trail buys small lots overseas (to check)','Quay Trail 是否會向海外下小單（待查）'),
    t('Who gives final approval (unverified)','最終核准權（待查）'),
    t('Actual buying intent (unknown; a rehearsal is not an order)','實際採購意願（未知；預演不代表會下單）')
  ],basis:[
    [t('Channel assumption','通路假設'),t(`${re.qty} pieces, up to US$${re.capPrice} ex-works, up to ${re.capDays} days after sample approval (synthetic, unverified)`,`${re.qty} 件，出廠價 US$${re.capPrice} 以內，樣品確認後 ${re.capDays} 天內出廠（合成假設，未核實）`)],
    [t('Known clue','已知線索'),t('The dealer catalogue offers branded laptop backpacks. Overseas order sizes are unknown.','經銷型錄有可印標誌的電腦背包。海外訂量待核。')]
  ]}
}

// ctx: {zh, offer, briefs, excluded, best}
export const backpackBuyer=createBuyerPanel({
  titleId:'backpackRehearsalTitle', liveId:'backpackRehearsalLive', account:'Quay Trail',
  // Portraits by Astra (2026-12-23): tan-{neutral,skeptical,open}-{480,800}.webp, loaded only inside this desk.
  door:'sg', portrait:'tan', portraitReady:true, altLang:()=>'en',
  text:t=>({
    name:'Marcus Tan', altName:'', initials:'MT',
    role:t('Business development, corporate gifts · Singapore','新加坡 · 企業禮贈品業務開發'),
    authority:t('Can propose an order. Final approval: unverified.','可提案；最終核准權待查。'),
    intro:t('Before you quote, rehearse what this buyer is likely to ask first under the supply terms above.','報價前，先用上方供貨條件，預演這位買手可能先問什麼。')
  }),
  react:ctx=>backpackBuyerReaction(ctx.offer,ctx.briefs,ctx.excluded),
  talk:backpackConversation,
  notes,
  excluded:t=>t('Quay Trail is excluded, so the rehearsal is paused. Restore it from Excluded to rehearse again.','Quay Trail 已被排除，預演暫停。從排除名單還原後可重新預演。'),
  invalid:t=>t('Enter valid supply terms to continue the rehearsal.','請先輸入有效的供貨條件，預演暫停。'),
  compare:({best},t)=>!best?t('Still talking to Quay Trail in Singapore. No route fits these terms yet.','對象仍是新加坡的 Quay Trail。目前條件下沒有符合的通路。')
    :best.id===ROUTE?'':t(`Still talking to Quay Trail in Singapore. Under these terms the first route to check is ${best.market[1]} · ${best.name[1]}.`,`對象仍是新加坡的 Quay Trail。目前條件下，優先查證的通路是${best.market[0]} · ${best.name[0]}。`),
  handoff:(ctx,t)=>t('To brief the research, open Quay Trail in the list and use the task brief.','要交辦查證，請在名單打開 Quay Trail，使用「交辦草稿」。')
})
