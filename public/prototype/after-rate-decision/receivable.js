// USD trading simulations. Paid costs, converted deposits and the existing
// financing charge stay at the baseline. Only the residual invoice reprices.
export function firstLot(id,s,r,input,stage){
  if(!r||!['ae','sg','uk','de','jp','us'].includes(id))return null
  return {id,stage,city:s.city,name:s.name,qty:s.qty,sales:r.sales,spent:r.spent,
    collected:r.advance,earmarked:s.advance,interest:r.interest,hold:s.hold,
    bank:r.bank,apr:input.apr,stress:input.stress,third:s.stressUnits*input.cost||0,
    service:id==='us'?s.risk+(input.stress?s.stressCost:0):0}
}
export function sydney(lot,q,s){
  if(!q)return null
  return {id:'au',city:'Sydney',name:'Mia Lawson',qty:300,sales:q.sales,spent:q.spend,
    collected:q.sales*s.pct/100,interest:q.trial.interest,bank:q.trial.bank,apr:s.rate,
    earmarked:0,cut:lot.cut,hold:false}
}
export function eventFor(d){
  // An extra charge at collection, except the incremental cost of carrying
  // the delayed Dubai payment (the original loan interest is already paid).
  switch(d.id){
    case 'ae':return {fixed:d.bank*d.apr/100*30/365}
    case 'jp':return {usd:d.stress?0:d.third}
    case 'uk':return {usd:d.stress?0:1500}
    case 'de':return {usd:Math.min(d.sales-d.collected,d.sales*.05)}
    case 'sg':return {usd:120}
    case 'us':return {usd:5*12}
    case 'au':return {usd:Math.min(d.sales-d.collected,d.sales*.02)}
  }
}
const pct=n=>Number.isFinite(n)&&n>=0&&n<=100&&Math.abs(n*100-Math.round(n*100))<1e-6
export function simulate(d,{base,fx,discount,target,event}){
  if(!d||![base,fx].every(n=>pct(n)&&n>=10)||!pct(discount)||!Number.isSafeInteger(target)||
     target<0||target>1e9||typeof event!=='boolean'||![d.sales,d.spent,d.collected,d.interest].every(v=>Number.isFinite(v)&&v>=0)||
     d.sales<=0||d.collected>d.sales+1e-8)return null
  const open=Math.max(0,d.sales-d.collected)
  const shock=eventFor(d)
  if(!shock)return null
  const fixed=event?(shock.fixed||0):0,extra=event?(shock.usd||0):0
  // Buyer deductions cannot exceed unpaid money; USD expenses may exceed it.
  const debit=event&&['de','au'].includes(d.id)?extra:0
  const free=Math.max(0,open-debit)
  const baseProfit=Math.round((d.sales-d.spent-d.interest)*base)
  const settle=(rate,cut)=>baseProfit+Math.round(open*(rate-base)-(fixed*base+extra*rate)-free*cut/100*rate)
  const profit=settle(fx,discount)
  const afterFX=baseProfit+Math.round(open*(fx-base))
  const afterEvent=settle(fx,0)
  const net=open-extra-free*discount/100
  // Monotone search on the actual whole-NTD result. No extrapolated FX floor
  // for a zero or negative net USD position.
  let maximum=null,minimum=null
  if(free>1e-8&&afterEvent>=target){
    let lo=0,hi=10000
    while(lo<hi){
      const mid=Math.ceil((lo+hi)/2)
      if(settle(fx,mid/100)>=target)lo=mid
      else hi=mid-1
    }
    maximum=lo/100
  }
  if(net>1e-8&&settle(100,discount)>=target){
    let lo=1000,hi=10000
    while(lo<hi){
      const mid=Math.floor((lo+hi)/2)
      if(settle(mid/100,discount)>=target)hi=mid
      else lo=mid+1
    }
    minimum=lo/100
  }
  const offer=d.hold||maximum===null?null:profit>=target?discount:Math.floor(maximum)
  return {baseProfit,afterFX,afterEvent,profit,open,free,net,fixed,extra,maximum,minimum,
    delta:profit-baseProfit,offer,adjusted:offer===null?null:settle(fx,offer)}
}