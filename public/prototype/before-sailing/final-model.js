import {deadlineBreach} from '../trade-radar/find/decision-model.js?v=auto'
import {evaluate,redlines,tag} from '../trade-radar/find/counter-model.js?v=auto'
import {readFunding,ledger,number,minimum} from './order-funding.js?v=auto'
import {protection,readFx} from '../after-rate-decision/order-fx.js?v=auto'

// Keep a compact record of the selected branch. Compute results from the terms afresh.
export function cleanReview(value,size){
 if(!value||![value.base,value.chosen].every(i=>Number.isInteger(i)&&i>=0&&i<size)||![3,4,5,6].includes(value.stage))return null
 const raw={}
 for(const key of ['quote','supplier','cash','apr','rate','base','target','floating','cut']){
   const v=value.raw?.[key]
   if(v===undefined)continue
   if(!['string','number'].includes(typeof v)||!/^\d{0,10}(?:\.\d{0,4})?$/.test(String(v)))return null
   raw[key]=String(v)
 }
 return {base:value.base,chosen:value.chosen,stage:value.stage,raw,sample:value.sample===true,recheck:value.recheck===true}
}
export function trail(rows,index){
 const seen=new Set()
 function visit(i){
   if(seen.has(i)||i===undefined)return
   const r=rows[i]
   if(!r)return
   visit(r.parent);visit(r.partner)
   if(r.type!=='ask'||i===index)seen.add(i)
 }
 visit(index)
 return [...seen].sort((a,b)=>a-b).map(tag).join(' → ')
}
export function discountAt(rows,i){
 // Buyer concessions follow the buyer branch, not the supplier half of a combination.
 while(i!==undefined){
   const r=rows[i]
   if(r.type==='revision'&&r.action==='cut')return r.value/100
   i=r.type==='both'?r.partner:r.parent
 }
 return null
}
export function computePlan(packet,values,rows,i,raw,limits={}){
 const order=rows[i].terms
 const f=readFunding({...values,...raw},packet.terms.price)
 if(!f)return null
 const m=evaluate(packet,f,order)
 if(!m)return null
 const deal={...packet,terms:m.terms}
 const funding=m.funding
 const cash=ledger(deal,funding)
 const cut=discountAt(rows,i)
 const fx=readFx({...raw,cut:cash.open?(cut??raw.cut):0},cash)
 const result=fx?protection(deal,funding,fx):null
 const l=result?.l||cash
 const issues=redlines({...m,bank:l.bank,net:l.sales-l.cut-l.spend-l.interest},limits)
 const changed=m.proof==='changed'
 const flags={
  terms:m.tied?'inventory':'ok',
  funding:l.residual?'loss':l.bank?'funding':'ok',
  fx:!fx?'missing':result.value<fx.target?'short':'ok',
  delivery:deadlineBreach(packet.industry?.decision,m.arrival)?'fixed':m.slack<0?'late':m.slack<3?'buffer':'ok',
  proof:changed?'changed':m.proof==='pass'?'ok':m.proof==='fail'?'fail':'evidence'
 }
 const hold=deadlineBreach(packet.industry?.decision,m.arrival)||issues.length>0||['changed','fail'].includes(flags.proof)||l.residual>0||flags.fx==='short'||m.slack<0
 const status=!fx?'incomplete':hold?'hold':Object.values(flags).every(s=>s==='ok')?'review':'conditional'
 return {i,order,m,deal,f:funding,cash,l,fx,result,flags,issues,status,min:minimum(deal,funding),cut}
}
export function pointSeries(l){
 let balance=0
 return l.flows.map(({day,n,id})=>{
   balance+=n
   return {day,need:Math.max(0,-balance),n,id}
 })
}
export function proposed(plan,action){
 if(action==='credit')return Math.min(365,Math.max(plan.f.credit+5,plan.m.terms.transit+plan.f.collection+1))
 if(action==='deposit')return Math.min(100,Math.max(plan.f.deposit+5,Math.ceil((plan.min??100)/5)*5))
 const limit=plan.result?.discount
 if(limit==null||!plan.fx)return null
 return Math.min(Math.floor(limit*2)/2,Math.max(0,plan.fx.cut-.5))
}
export function parseMove(action,s){
 const n=number(s,action==='credit'?365:100,action==='credit'?0:2)
 return n===null?null:action==='credit'?n:Math.round(n*100)
}