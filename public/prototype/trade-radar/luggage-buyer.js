// Ray Coleman: the simulated buyer for the US luggage trial, tied to the synthetic account Aster Reach (us8).
import {compareLuggage,luggageRoutes} from './luggage-routes.js?v=1'
import {luggageConversation} from './luggage-dialogue.js?v=1'
import {createBuyerPanel} from './buyer-panel.js?v=3'

const ACCOUNT='us8'
const route=luggageRoutes.find(r=>r.buyer===ACCOUNT)

// Pure: Ray only reads Aster Reach's own route, whatever the radar recommends.
export function luggageBuyerReaction(offer,excluded=[]){
  if(excluded.includes(ACCOUNT)) return {state:'excluded'}
  const mine=compareLuggage(offer)?.find(r=>r.buyer===ACCOUNT)
  if(!mine) return {state:'invalid'}
  // One worry at a time: does it fit, was it tested, then what happens when it breaks.
  const key=mine.gaps.includes('size')?'size':mine.gaps.includes('test')?'test':mine.gaps.includes('spares')?offer.spares:'fits'
  return {state:mine.gaps.length?'skeptical':'open',key,gaps:mine.gaps,terms:`${offer.size}|${offer.test}|${offer.spares}`}
}

function notes(re,t){
  const check=[]
  if(re.gaps.includes('size')) check.push(t('Measure again with wheels and handle included. The published limit is 22 × 14 × 9 in.','重新量一次，輪子和把手都要算。公布的上限是 22 × 14 × 9 吋。'))
  if(re.gaps.includes('test')) check.push(t('Ask a lab which wheel, handle and drop tests apply, how long they take and what they cost.','問實驗室有哪些輪子、拉桿和摔落測試，要多久、多少錢。'))
  if(re.gaps.includes('spares')) check.push(t('Ask the factory for a price on spare wheels and handles, and where they would be kept.','問工廠輪子和拉桿備品的價格，以及放在哪裡。'))
  check.push(t('Agree who pays to ship a replacement part, and for how long.','談好換零件的運費由誰付、保多久。'))
  return {check,unknown:[
    t('How many spare parts to supply (agree with the buyer)','備品要附多少（需和買方議定）'),
    t('Warranty length and cover (to ask)','保固期間與範圍（待問）'),
    t('Which wheel test the buyer accepts (to ask)','買方接受哪一種輪子測試（待問）'),
    t('Who gives final approval (unverified)','最終核准權（待查）'),
    t('Actual buying intent (unknown; a rehearsal is not an order)','實際採購意願（未知；預演不代表會下單）')
  ],basis:[
    [t('Channel assumption','通路假設'),t('Carry-on size, a wheel and handle test report, and spare parts shipped with the goods (synthetic, unverified)','登機尺寸、輪子和拉桿測試報告、備品隨貨附上（合成假設，未核實）')],
    [t('Known clue','已知線索'),t(...route.observation)]
  ]}
}

// ctx: {zh, offer, excluded, best}
export const luggageBuyer=createBuyerPanel({
  titleId:'luggageRehearsalTitle', liveId:'luggageRehearsalLive', account:'Aster Reach',
  // Portraits by Astra (2026-12-23): coleman-{neutral,skeptical,open}-{480,800}.webp, loaded only inside this desk.
  door:'us', portrait:'coleman', portraitReady:true, altLang:()=>'en',
  text:t=>({
    name:'Ray Coleman', altName:'', initials:'RC',
    role:t('Sourcing director, private-label luggage · United States','美國 · 自有品牌行李箱採購總監'),
    authority:t('Can propose an order. Final approval: unverified.','可提案；最終核准權待查。'),
    intro:t('Before you quote, rehearse what this buyer is likely to ask first under the supply terms above.','報價前，先用上方供貨條件，預演這位買手可能先問什麼。')
  }),
  react:ctx=>luggageBuyerReaction(ctx.offer,ctx.excluded),
  talk:luggageConversation,
  notes,
  excluded:t=>t('Aster Reach is excluded, so the rehearsal is paused. Restore it from Excluded to rehearse again.','Aster Reach 已被排除，預演暫停。從排除名單還原後可重新預演。'),
  invalid:t=>t('Choose valid supply terms to continue the rehearsal.','請先選擇有效的供貨條件，預演暫停。'),
  compare:({best},t)=>!best?t('Still talking to Aster Reach (private label). No route fits these terms yet.','對象仍是 Aster Reach（自有品牌）。目前條件下沒有符合的通路。')
    :best.buyer===ACCOUNT?'':t(`Still talking to Aster Reach (private label). Under these terms the radar’s first check is ${best.company}; this rehearsal does not speak for that company.`,`對象仍是 Aster Reach（自有品牌）。目前條件下，雷達優先查證的是 ${best.company}；本預演不代表那家公司。`),
  handoff:(ctx,t)=>t('To brief the research, open Aster Reach in the list and use the task brief.','要交辦查證，請在名單打開 Aster Reach，使用「交辦草稿」。')
})
