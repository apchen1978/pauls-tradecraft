import {createBuyerPanel} from './buyer-panel.js?v=auto'
import {flaskConversation, questions} from './flask-dialogue.js?v=auto'
import {bottleTrial} from './trial-model.js?v=auto'

export function flaskReaction({offer,excluded}){
  if(excluded.includes('au0'))return {state:'excluded'}
  const {route,firm}=offer
  if(!bottleTrial(route,firm))return {state:'invalid'}
  const key=!firm?'forecast':route==='stock'?'stock':firm===1200?'annual':route
  return {state:key==='stock'?'skeptical':'open',terms:route+'|'+firm,key,route,firm}
}
export const flaskBuyer=createBuyerPanel({
  titleId:'flaskRehearsalTitle',liveId:'flaskRehearsalLive',account:'Wattle Dispatch',portrait:'lawson',portraitReady:true,altLang:()=>'en',door:'au',
  text:t=>({
    name:'Mia Lawson',altName:'',initials:'ML',role:t('Sydney · Merchandise procurement manager','雪梨 · 企業禮贈品採購主管'),
    authority:t('Can propose a programme. Authority over surplus stock is unverified.','可提採購方案，承接剩餘庫存的權限待核。'),
    intro:t('Show Mia what happens to the balance after the first 300.','試著向 Mia 說明第一批 300 支之後，剩下的怎麼辦。'),
    mood:{neutral:t('Listening','專注聆聽'),review:t('Checking the figures','低頭核對數字'),skeptical:t('Questions the commitment','挑眉追問'),open:t('Ready to discuss details','願意細談')}
  }),
  react:flaskReaction,
  talk:flaskConversation,
  notes:(re,t)=>({
    check:[t(...questions[re.key]),t('Request written approval for the specification and any leftover stock.','取得規格與餘貨責任的書面核准。')],
    basis:[[t('First release','首批提貨'),t('300 requested, '+re.firm+' firm in the scenario.','假設首提 300 支，承購 '+re.firm+' 支。')]],
    unknown:[t('Actual orders, new factory approval, storage fees and cancellation liability','實際訂單、新廠准入、倉租及取消責任')]
  }),
  excluded:t=>t('Restore Wattle Dispatch to resume practice.','先還原 Wattle Dispatch 才能繼續預演。'),
  invalid:t=>t('Check your terms first.','先檢查條件。'),
  compare:({best},t)=>best?.buyer==='au0'?'':t('Mia represents Wattle Dispatch only, independently of the shortlist.','這是 Wattle Dispatch 的獨立預演，Mia 不代表其他公司。'),
  handoff:(_,t)=>t('Open Wattle Dispatch in the list to brief the research.','打開名單中的 Wattle Dispatch，交辦查證。')
})
