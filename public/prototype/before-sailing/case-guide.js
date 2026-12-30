import {caseNote,mobileGuide,metricLabel} from '../trade-radar/deal-guide.js?v=auto'
import {note} from '../trade-radar/evidence-notes.js?v=auto'
import {summary} from '../trade-radar/negotiation/deal-ticket.js?v=auto'
import {brief} from '../trade-radar/negotiation/briefs.js?v=auto'

const cash=n=>'US$'+n.toLocaleString('en-US',{maximumFractionDigits:2})
const local=n=>(n<0?'−':'')+'NT$'+Math.abs(n).toLocaleString('en-US')
export function guideFor(t,review){
  const refresh=mobileGuide(()=>{
    const fx=document.getElementById('openBrief')
    const target=fx||document.getElementById('fxDesk')
    if(!target)return null
    return {anchor:document.getElementById('fund-file'),target,also:[document.querySelector('.dj-forward')],key:fx?'fx':'cash',
      text:fx?t('06　查看一頁主管簡報','06　Find the brief'):t('05　看匯率與讓價','05　Find the FX test')}
  })
  return function update(id,stage,lot,stress){
    const hero=document.querySelector('#desk .hero,#desk .oh-lead')
    if(!hero)return
    let host=document.getElementById('fund-file')
    if(!host){
      host=document.createElement('div')
      host.id='fund-file'
      hero.after(host)
    }
    const zh=t(true,false)
    const contact=id==='au'?{buyer:'Mia Lawson',firm:'Wattle Dispatch'}:brief(id,t)
    const room=review()?.room
    const lead=room&&summary(id,room[room.primary],t)
    const rows=[
      [t('模擬買家','Buyer'),contact.firm+' · '+contact.buyer],
      lead&&[t('談判主案','Lead plan'),(room.A?room.primary+' · ':'')+lead.label+' · '+metricLabel(id,lead.value,t)],
      [t('方案 C','Plan C'),lot.line]
    ]
    if(lot.valid){
      rows.push([t('資金試算','Funding'),lot.term+' · '+t('缺口 ','Gap ')+cash(lot.gap)])
      if(stress)rows.push([t('匯率試算','FX test'),stress])
    }
    rows.push([t('交接狀態','Handoff'),t('本分頁試算，未核准。保留原分頁才能帶回教練。','Trial only. Keep the original tab open to return to the coach. No approval.')])
    const shock=document.getElementById('mk-event')
    const next=stage===4?{
      label:t('查看試談條件','Find the proposed terms'),
      find:()=>document.querySelector('#pct,.pick button[aria-pressed=true]')
    }:shock&&!shock.disabled?{
      label:t('查看這項風險試算','Find this risk scenario'),find:()=>shock
    }:{
      label:t('試改收款匯率','Try a collection rate'),
      find:()=>document.querySelector('#mk-fx,#oh-fx')
    }
    caseNote(host,{id,stage,zh,action:next,identity:contact.buyer+' · C',
      headline:!lot.valid?t('條件待補，暫停試算','Check missing inputs'):stage===5?lot.headline:lot.term+' · '+cash(lot.sales),
      rows,proof:note(id,stage,zh)})
    refresh()
  }
}

export function fxNote(update,current){
  return (result,state)=>{
    const lot=current()
    const value=result?.result?.profit??result?.profit
    const valid=Number.isFinite(value)&&lot.valid
    update(lot.id,5,{...lot,valid,headline:valid?'USD/TWD '+state.fx.toFixed(2)+' · '+local(value):''},
      valid?state.fx.toFixed(2)+' · '+state.discount+'% → '+local(value):'')
  }
}