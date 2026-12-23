// Layla Haddad: the simulated buyer for the UAE wallpaper trial, tied to the synthetic account Dune Meridian (ae1).
import {wallConversation} from './wallpaper-dialogue.js?v=1'
import {createBuyerPanel} from './buyer-panel.js?v=2'

const ACCOUNT='ae1'

// Pure: rows come from compareWall (null when the quantity is invalid). Layla only reads her own route.
export function wallBuyerReaction(rows,offer,excluded=[]){
  if(excluded.includes(ACCOUNT)) return {state:'excluded'}
  const mine=rows?.find(r=>r.buyer===ACCOUNT)
  if(!mine) return {state:'invalid'}
  // One worry at a time: the report, then the width, then the quantity.
  const key=['fire','width','moq'].find(k=>mine.gaps.includes(k))??'fits'
  return {state:mine.gaps.length?'skeptical':'open',key,gaps:mine.gaps,moq:offer.moq,limit:mine.qty,width:offer.width,
    terms:`${offer.moq}|${offer.width}|${offer.fire}`}
}

function notes(re,t){
  const check=[]
  if(re.gaps.includes('fire')) check.push(t('Match the report to the article, width and date before sending it. Ask the consultant which test the project accepts.','寄出前，先核對報告的型號、寬度和日期。請顧問確認這個案子接受哪一種測試。'))
  if(re.gaps.includes('width')) check.push(t('Ask the factory whether the pattern can be made at 106 cm with the same embossing.','問工廠能否用同樣的壓紋做 106 公分。'))
  if(re.gaps.includes('moq')) check.push(t(`Ask the factory whether ${re.limit} rolls per colour or fewer is possible.`,`問工廠每色能不能做到 ${re.limit} 卷以內。`))
  check.push(t('Before shipping, open rolls from the start, middle and end of the batch and photograph them side by side.','出貨前，從同一批的前、中、後各開一卷，並排拍照。'))
  return {check,unknown:[
    t('Which fire test the project accepts (consultant to confirm)','這個案子接受哪一種防火測試（待顧問確認）'),
    t('How the factory compares shade between rolls (to check)','工廠怎麼比對各卷色差（待查）'),
    t('Who gives final approval (unverified)','最終核准權（待查）'),
    t('Actual buying intent (unknown; a rehearsal is not an order)','實際採購意願（未知；預演不代表會下單）')
  ],basis:[
    [t('Channel assumption','通路假設'),t(`106 cm width, a fire test report, up to ${re.limit} rolls per colour (synthetic, unverified)`,`106 公分寬、需防火測試報告、每色上限約 ${re.limit} 卷（合成假設，未核實）`)],
    [t('Known clue','已知線索'),t('An exhibitor profile mentions hospitality wallcovering supply. Width and fire requirements are not stated.','展商簡介提到飯店壁布供貨，未寫寬度和防火要求。')]
  ]}
}

// ctx: {zh, offer, rows, excluded, best}
export const wallBuyer=createBuyerPanel({
  titleId:'wallRehearsalTitle', liveId:'wallRehearsalLive', account:'Dune Meridian',
  // Portraits by Astra (2026-12-23): haddad-{neutral,skeptical,open}-{480,800}.webp, loaded only inside this desk.
  door:'ae', portrait:'haddad', portraitReady:true, altLang:()=>'en',
  text:t=>({
    name:'Layla Haddad', altName:'', initials:'LH',
    role:t('Hotel project manager · Dubai','杜拜 · 飯店專案經理'),
    authority:t('Can propose a supplier. Final approval: unverified.','可提案供應商；最終核准權待查。'),
    intro:t('Before you quote, rehearse what this buyer is likely to ask first under the supply terms above.','報價前，先用上方供貨條件，預演這位買手可能先問什麼。')
  }),
  react:ctx=>wallBuyerReaction(ctx.rows,ctx.offer,ctx.excluded),
  talk:wallConversation,
  notes,
  excluded:t=>t('Dune Meridian is excluded, so the rehearsal is paused. Restore it from Excluded to rehearse again.','Dune Meridian 已被排除，預演暫停。從排除名單還原後可重新預演。'),
  invalid:t=>t('Enter a valid quantity (1 to 1,000,000) to continue the rehearsal.','請先輸入有效的數量（1 到 1,000,000），預演暫停。'),
  compare:({best},t)=>!best?t('Still talking to Dune Meridian (hotel projects). No route fits these terms yet.','對象仍是 Dune Meridian（飯店工程）。目前條件下沒有符合的通路。')
    :best.buyer===ACCOUNT?'':t(`Still talking to Dune Meridian (hotel projects). Under these terms the radar’s first check is ${best.company}; this rehearsal does not speak for that company.`,`對象仍是 Dune Meridian（飯店工程）。目前條件下，雷達優先查證的是 ${best.company}；本預演不代表那家公司。`),
  handoff:(ctx,t)=>t('To brief the research, open Dune Meridian in the list and use the task brief.','要交辦查證，請在名單打開 Dune Meridian，使用「交辦草稿」。')
})
