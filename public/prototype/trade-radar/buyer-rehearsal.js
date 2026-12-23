// Haruka Sato: the simulated buyer for the Japan pet-bowl trial, tied to the synthetic account Pebble Paw
// Select (pet0). She only reads pet0's assumed lot limit and mixed-colour need, plus the current trial terms.
import {petRoutes} from './pet-routes.js'
import {conversation} from './buyer-dialogue.js?v=2'
import {createBuyerPanel} from './buyer-panel.js?v=2'

const ACCOUNT='pet0'
const route=()=>petRoutes.find(r=>r.buyer===ACCOUNT)

// Pure: what Sato's reaction is for the given terms. Numbers come from pet-routes.js, never hard-coded.
export function petBuyerReaction(moq,mixed,excluded=[]){
  const r=route()
  if(!r) return {state:'missing'}
  if(excluded.includes(ACCOUNT)) return {state:'excluded',route:r}
  if(!Number.isInteger(moq)||moq<1||moq>1000000) return {state:'invalid',route:r}
  const gaps=[...(moq>r.qty?['moq']:[]),...(r.mixed&&!mixed?['mix']:[])]
  return {state:gaps.length?'skeptical':'open',gaps,route:r,moq,limitQty:r.qty,mixed:Boolean(mixed),terms:`${moq}|${Boolean(mixed)}`}
}

function notes(re,t){
  const q=re.route.qty, check=[], unknown=[]
  if(re.state==='open') check.push(t('Check the per-colour minimum and restock cycle with the factory before sending samples.','先向工廠確認每色最低量與補貨週期，再決定是否寄樣。'))
  if(re.gaps.includes('moq')){
    check.push(t('Ask the factory whether split shipments are possible and at what cost. Do not promise the buyer a split until it is confirmed.','先問工廠能否分批出貨、是否另計費用；確認前不對買方承諾拆批。'))
    unknown.push(t('Whether the factory can split the lot (to check)','工廠能否拆批（待核）'))
  }
  if(re.gaps.includes('mix')) check.push(t('Ask the factory for its single-colour minimum and work out how many units a two-colour trial needs before replying.','先問工廠單色最低量，算出兩色試賣需要幾件，再回覆買方。'))
  unknown.push(
    t('Minimum per colour (to check)','每色最低量（待核）'),
    t('Who gives final approval (unverified)','最終核准權（待查）'),
    t('Actual buying intent (unknown; a rehearsal is not an order)','實際採購意願（未知；預演不代表會下單）')
  )
  const basis=[
    [t('Channel assumption','通路假設'),t(`First lot up to about ${q} units${re.route.mixed?', mixed colours needed':''} (synthetic, unverified)`,`首批上限約 ${q} 件${re.route.mixed?'、需可混色':''}（合成假設，未核實）`)],
    [t('Known clue','已知線索'),t(...re.route.observation)]
  ]
  return {check,unknown,basis}
}

// ctx: {zh, moq, mixed, excluded, best, conflictHref}
const panel=createBuyerPanel({
  titleId:'petRehearsalTitle', liveId:'petRehearsalLive', account:'Pebble Paw Select',
  // Portraits by Codex (2026-12-22): sato-{neutral,skeptical,open}-{480,800}.webp, loaded only inside the Japan bowl desk.
  door:'jp', portrait:'sato', portraitReady:true, altLang:zh=>zh?'en':'ja',
  text:t=>({
    name:t('Haruka Sato','佐藤 遥'), altName:t('佐藤 遥','Haruka Sato'), initials:t('HS','佐藤'),
    role:t('Category buyer · Pet boutique, Tokyo','東京 · 寵物選物店品類買手'),
    authority:t('Can propose an order. Final approval: unverified.','可提案；最終核准權待查。'),
    intro:t('Before you quote, rehearse what this buyer is likely to ask first under the trial terms above.','報價前，先用上方試算條件，預演這位買手可能先問什麼。')
  }),
  react:ctx=>petBuyerReaction(ctx.moq,ctx.mixed,ctx.excluded),
  talk:(re,picks)=>conversation({gaps:re.gaps,moq:re.moq,limit:re.route.qty},picks),
  notes,
  excluded:t=>t('Pebble Paw Select is excluded, so the rehearsal is paused. Restore it from Excluded to rehearse again.','Pebble Paw Select 已被排除，預演暫停。從排除名單還原後可重新預演。'),
  invalid:t=>t('Enter a valid factory MOQ (1 to 1,000,000) to continue the rehearsal.','請先輸入有效的工廠最低訂量（1 到 1,000,000），預演暫停。'),
  compare:({best},t)=>!best?t('Still comparing Pebble Paw Select (pet boutique). No route fits these terms yet.','對照對象仍是 Pebble Paw Select（寵物選物店）。目前條件下沒有符合的通路。')
    :best.buyer===ACCOUNT?'':t(`Still comparing Pebble Paw Select (pet boutique). Under these terms the radar’s first check is ${best.company}; this rehearsal does not speak for that company.`,`對照對象仍是 Pebble Paw Select（寵物選物店）。目前條件下，雷達優先查證的是 ${best.company}；本預演不代表那家公司。`),
  handoff:({conflictHref},t)=>`${t('Brief research with “Prepare AI brief” below, or see the ','交辦查證用下方「產生 AI 查證任務」，或看')}<a href="${conflictHref.replace(/&/g,'&amp;')}">${t('bowl MOQ conflict handoff','水碗起訂量衝突交接單')}</a>${t('.','。')}`
})

export const clearRehearsal=panel.clear
export const renderRehearsal=panel.render
export const rehearsalClick=panel.click
