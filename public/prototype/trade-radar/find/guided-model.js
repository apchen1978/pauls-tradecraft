import {parse,fields,readTicket} from './triangle-model.js?v=auto'

// Exactly the same numeric and specification constraints as the Well Said handoff.
export function nextMatch({order,bids}){
 const missing=['spec','qty','price','days'].find(k=>k==='spec'?!order.spec?.trim()||order.spec.length>160||/[<>\u0000-\u001f]/.test(order.spec):parse(k,order[k])===null)
 if(missing)return {step:2,missing}
 const ready=bids.findIndex((bid,i)=>{
   const base=Object.fromEntries(fields.map(k=>[k,parse(k,(k==='price'||k==='days'?order:bid)[k])]))
   return bid.basis===true&&readTicket({base,qty:parse('qty',order.qty),spec:order.spec,offer:bid.offer,
     kind:'custom',lane:i?'B':'A',label:'Order',proof:bid.proof||'unknown'})
 })
 return ready<0?{step:2,missing:'bid'}:{step:3,ready}
}

// No company, price basis evidence or inferred industry data is copied into the example.
export function trialOrder(spec,t){
 const description=spec?.trim().slice(0,150)||t('樣品規格待確認','Sample specification pending')
 return {order:{qty:500,price:20,days:35,spec:description},
  bids:[[600,14,400,22,10],[500,15,300,29,10]].map(([moq,unit,extra,make,transit])=>
   ({moq,unit,extra,make,transit,offer:description,basis:true,proof:'unknown'}))}
}