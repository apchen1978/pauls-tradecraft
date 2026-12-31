import {ledger,number} from '../before-sailing/order-funding.js?v=auto'

export function readFx(v,l){
  const fx={base:number(v.base,200,4,.0001),rate:number(v.rate,200,4,.0001),
    cut:number(v.cut,100),target:number(v.target,1e9,0),floating:number(v.floating,l.due?l.payable/100:0)}
  if(!l.open&&fx.cut!==0)return null
  return Object.values(fx).includes(null)?null:fx
}
// Advances, paid or locked costs and interest use base FX. Only open invoices are stressed.
export function settle(packet,v,x){
  const l=ledger(packet,v,x.cut)
  const exposure=l.open-Math.round(x.floating*100)
  const net=exposure-l.cut
  const gross=Math.round((l.sales-l.spend)*x.base/100)
  const funded=Math.round((l.sales-l.spend-l.interest)*x.base/100)
  const raw=(l.sales-l.spend-l.interest)*x.base+exposure*(x.rate-x.base)
  const stressed=Math.round(raw/100)
  const value=Math.round((raw-l.cut*x.rate)/100)
  return {gross,funded,stressed,value,exposure,net,l}
}
function first(lo,hi,ok){
  if(!ok(hi))return null
  while(lo<hi){
    const m=Math.floor((lo+hi)/2)
    if(ok(m))hi=m
    else lo=m+1
  }
  return lo
}
function last(lo,hi,ok){
  if(!ok(lo))return null
  while(lo<hi){
    const m=Math.ceil((lo+hi)/2)
    if(ok(m))lo=m
    else hi=m-1
  }
  return lo
}
export function protection(packet,v,x){
  const r=settle(packet,v,x)
  const ok=(a,b)=>settle(packet,a,b).value>=x.target
  // Rates are displayed to four decimals. Negative exposure has a ceiling.
  const fxOk=n=>ok(v,{...x,rate:n/10000})
  const bound=!r.net?null:(r.net>0?first:last)(1,2000000,fxOk)
  const discount=r.l.open?last(0,10000,n=>ok(v,{...x,cut:n/100})):null
  const quote=first(1,packet.terms.price,n=>ok({...v,quote:n/100},x))
  return {...r,quote,discount:discount===null?null:discount/100,bound:bound===null?null:bound/10000}
}