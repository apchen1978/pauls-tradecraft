// A read-only worked example using the live calculators, never the visitor's notes.
import {initial} from './corridor-model.js?v=auto'
import {opening} from './deal-model.js?v=auto'
import {checkedRoom} from './negotiation/deal-ticket.js?v=auto'
import {scenario,calculate} from '../before-sailing/routes.js?v=auto'
import {quote} from '../before-sailing/mia-model.js?v=auto'
import {firstLot,sydney,simulate} from '../after-rate-decision/receivable.js?v=auto'
import {exposure,stressTest} from '../after-rate-decision/ohio-model.js?v=auto'
import {decisionData} from '../before-sailing/decision-data.js?v=auto'
import {sheet} from '../before-sailing/decision-brief.js?v=auto'

export function sample(id,t){
  const A=id==='ae'?initial():opening(id)
  const room=checkedRoom(id,{version:1,id,primary:'A',A,B:id==='ae'?{...A,mill:1}:{...A,maker:1-A.maker}})
  const p=room.A,stage=2
  const au=id==='au',tools=id==='tools-us'
  const ticket=au?{id,base:'A',v:1,cut:p.a*5,maker:p.maker,cents:80,qty:500}:
    {id,base:'A',v:1,type:'route:lot',p,x:id==='uk'?7:id==='jp'?0:1,y:id==='uk'?4:1}
  const s=au?null:scenario(ticket,t)
  const input=au?{cash:1500,rate:5,days:60,pct:15,extra:0,lids:false}:
    {cash:s.cash,days:s.days,price:s.price,cost:s.cost,fees:0,apr:5,stress:false}
  const r=au?quote(ticket,input):calculate(s,input)[stage]
  const deal=au?sydney(ticket,r,input):tools?exposure(s,r,input,stage):firstLot(id,s,r,input,stage)
  const state=tools?{fx:29,discount:2,target:60000,self:false}:
    {base:32,fx:30.5,discount:3,target:Math.round(deal.sales*3.2),event:true}
  const result=tools?stressTest(deal,state):simulate(deal,state)
  const data=decisionData({ticket,input,stage,reply:au,review:{room},fx:{state,result}},t)
  return {...data,origin:'TradeRadar',status:t('範例假設，並非本次談判結果。','Illustration only. Your terms may differ.')}
}

export function preview(id,zh,start){
  const dialog=document.createElement('dialog')
  dialog.id='eb-preview'
  dialog.className='dj-preview'
  function draw(){
    const t=(z,e)=>zh?z:e
    dialog.lang=t('zh-Hant','en')
    dialog.setAttribute('aria-label',t('主管簡報完成範例','Executive brief example'))
    dialog.innerHTML=`<div class="eb-nav"><button data-close autofocus>← ${t('返回','Back')}</button>
      <b>${t('完成範例 · 示範數字','Example · Sample figures')}</b>
      <button data-language>${t('EN','中文')}</button>
      <button data-start>${t('試做這一案','Try this case')} →</button></div>
      ${sheet(sample(id,t),t,t('完成範例','EXAMPLE'))}`
    dialog.scrollTop=0
    dialog.querySelector('[data-close]').onclick=()=>dialog.close()
    dialog.querySelector('[data-language]').onclick=()=>{zh=!zh;draw();dialog.querySelector('[data-language]').focus()}
    dialog.querySelector('[data-start]').onclick=()=>{dialog.close();start()}
  }
  draw()
  document.body.append(dialog)
  dialog.onclose=()=>dialog.remove()
  dialog.showModal()
}