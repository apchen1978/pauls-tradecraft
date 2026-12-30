import {calculate,protectMargin,invalidOrder} from './model.js?v=auto'

// The first-lot ledger has already funded the factory. Freeze its TWD equivalent
// at payment. Only the outstanding USD receivable moves in this exercise.
export function exposure(s,r,input,stage){
  if(!s||!r||s.name!=='Dave Miller'||s.qty!==500||![0,1,2].includes(stage)||
     r.value!==s.terms[stage]||r.sales!==s.qty*r.value||r.advance!==0||
     ![29.5,30.5,32].includes(s.settlement)||!Number.isFinite(input.fees)||
     Math.abs(r.spent-s.qty*s.cost-input.fees)>1e-6)return null
  const fx=s.settlement
  const order={fx,usdSales:r.sales,localCosts:Math.round(r.spent*fx),debt:Math.round(r.bank*fx),
    days:r.days,loan:input.apr,target:60000}
  if(invalidOrder(order).length)return null
  return {order,stage,unit:r.value,fees:input.fees,locked:s.locked,short:r.bank>0,extras:s.extras}
}
const tick=n=>Number.isFinite(n)&&Math.abs(n*100-Math.round(n*100))<1e-6
export function stressTest(deal,{fx,discount,target,self}){
  if(!deal||!tick(fx)||fx<10||fx>100||!tick(discount)||discount<0||discount>100||
     !Number.isSafeInteger(target)||target<0||target>1e9||typeof self!=='boolean')return null
  const order={...deal.order,target}
  if(self){order.days=0;order.debt=0}
  if(invalidOrder(order).length)return null
  const scenario={order,fx,discount,loan:order.loan,share:0,tariff:0,growth:0,pe:30}
  const result=calculate(scenario),guard=protectMargin(scenario)
  const margin=(result.revenue-order.localCosts)/Math.max(1,result.revenue)
  // Keep the pre-interest 15% exercise separate from the TWD target.
  const approved=n=>{
    const v=calculate({...scenario,discount:n})
    return v.profit>=target && v.revenue>0 && 100*(v.revenue-order.localCosts)>=15*v.revenue
  }
  const max=guard.discount.status==='ok'?guard.discount.value:null
  let offer=null
  if(max!==null&&approved(0)){
    let a=0,b=Math.floor(Math.min(max,discount)*100+1e-7)
    while(a<b){
      const m=Math.ceil((a+b)/2)
      if(approved(m/100))a=m
      else b=m-1
    }
    // Offer whole percentage points below the hard limit if the request fails.
    offer=approved(discount)?discount:Math.floor(a/100)
  }
  const revised=offer===null?null:calculate({...scenario,discount:offer})
  return {result,guard,offer,revised,margin,passes:approved(discount),order}
}