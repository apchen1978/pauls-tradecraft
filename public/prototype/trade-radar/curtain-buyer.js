// Jens Albrecht: the simulated buyer for the Germany curtain trial, tied to the synthetic account Havel Day (de8).
import {compareCurtain,curtainRoutes} from './curtain-routes.js?v=1'
import {curtainConversation} from './curtain-dialogue.js?v=1'
import {createBuyerPanel} from './buyer-panel.js?v=2'

const ACCOUNT='de8'
const route=curtainRoutes.find(r=>r.buyer===ACCOUNT)

// Pure: Jens only reads Havel Day's own route, whatever the radar recommends.
export function curtainBuyerReaction(offer,excluded=[]){
  if(excluded.includes(ACCOUNT)) return {state:'excluded'}
  const mine=compareCurtain(offer)?.find(r=>r.buyer===ACCOUNT)
  if(!mine) return {state:'invalid'}
  // The fabric quantity means nothing to him, so changing it does not restart the conversation.
  const terms=mine.gaps.includes('form')?'form':`${offer.pieces}|${offer.wash}`
  return {state:mine.gaps.length?'skeptical':'open',gaps:mine.gaps,pieces:offer.pieces,limit:route.caps.finished,terms}
}

function notes(re,t){
  const check=[], unknown=[]
  if(re.gaps.includes('form')) check.push(t('Find out whether you or a partner can supply finished curtains, and who answers for defects.','先確認自家或配合廠能否供成品，以及瑕疵由誰負責。'))
  if(re.gaps.includes('moq')){
    check.push(t(`Ask the factory whether ${re.limit} pieces per colour is possible and at what cost. Do not agree before it is confirmed.`,`先問工廠能否做每色 ${re.limit} 片、成本差多少；確認前不答應。`))
    unknown.push(t('Whether the factory accepts the smaller lot (to check)','工廠能否接受較小的量（待核）'))
  }
  if(re.gaps.includes('wash')) check.push(t('Book a wash test on a finished sample. Record the method, date, and the change in length and width.','用成品樣品排洗滌測試，記下方法、日期、長度與寬度的變化。'))
  if(re.state==='open') check.push(t('Check that the tested sample is the same article you will ship.','核對報告上的樣品，和要出貨的是不是同一款。'))
  unknown.push(
    t('Shrinkage limit (demo target: within 3%; depends on the fibre and the buyer)','縮率上限（示範目標 3% 以內；依材質與買方要求確認）'),
    t('Who gives final approval (unverified)','最終核准權（待查）'),
    t('Actual buying intent (unknown; a rehearsal is not an order)','實際採購意願（未知；預演不代表會下單）')
  )
  return {check,unknown,basis:[
    [t('Channel assumption','通路假設'),t(`Finished curtains only, up to ${route.caps.finished} pieces per colour, wash report first (synthetic, unverified)`,`只收成品，每色上限約 ${route.caps.finished} 片，需先看洗滌報告（合成假設，未核實）`)],
    [t('Known clue','已知線索'),t(...route.observation)]
  ]}
}

// ctx: {zh, offer, excluded, best}
export const curtainBuyer=createBuyerPanel({
  titleId:'curtainRehearsalTitle', liveId:'curtainRehearsalLive', account:'Havel Day',
  // Portraits by Codex (2026-12-23): albrecht-{neutral,skeptical,open}-{480,800}.webp, loaded only inside this desk.
  door:'de', portrait:'albrecht', portraitReady:true, altLang:()=>'de',
  text:t=>({
    name:'Jens Albrecht', altName:'', initials:'JA',
    role:t('Category manager, curtains · Berlin','柏林 · 窗簾品類經理'),
    authority:t('Can propose an order. Final approval: unverified.','可提案；最終核准權待查。'),
    intro:t('Before you quote, rehearse what this buyer is likely to ask first under the supply terms above.','報價前，先用上方供貨條件，預演這位買手可能先問什麼。')
  }),
  react:ctx=>curtainBuyerReaction(ctx.offer,ctx.excluded),
  talk:curtainConversation,
  notes,
  excluded:t=>t('Havel Day is excluded, so the rehearsal is paused. Restore it from Excluded to rehearse again.','Havel Day 已被排除，預演暫停。從排除名單還原後可重新預演。'),
  invalid:t=>t('Enter a valid quantity (1 to 1,000,000) to continue the rehearsal.','請先輸入有效的數量（1 到 1,000,000），預演暫停。'),
  compare:({best},t)=>!best?t('Still comparing Havel Day (private label). No route fits these terms yet.','對照對象仍是 Havel Day（自有品牌）。目前條件下沒有符合的通路。')
    :best.buyer===ACCOUNT?'':t(`Still comparing Havel Day (private label). Under these terms the radar’s first check is ${best.company}; this rehearsal does not speak for that company.`,`對照對象仍是 Havel Day（自有品牌）。目前條件下，雷達優先查證的是 ${best.company}；本預演不代表那家公司。`),
  handoff:(ctx,t)=>t('To brief the research, open Havel Day in the list and use the task brief.','要交辦查證，請在名單打開 Havel Day，使用「交辦草稿」。')
})
