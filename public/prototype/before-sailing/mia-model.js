import {funding, minimumDeposit} from './treasury.js?v=auto'
import {routes, bottleTrial} from '../trade-radar/trial-model.js?v=auto'

export function validLot(d){
  return d?.v===1 && d.id==='au' && ['A','B'].includes(d.base) && [0,5,10].includes(d.cut)
    && [40,80,120].includes(d.cents) && [300,500,1000].includes(d.qty) && [0,1].includes(d.maker)
}

export function quote(d,{cash,rate,days,extra,lids,pct}){
  if(!validLot(d)||![cash,rate,days,extra,pct].every(Number.isFinite)||
    [cash,extra].some(x=>x<0||x>1000000||!Number.isInteger(x))||
    !Number.isInteger(days)||days<1||days>365||rate<0||rate>100||
    pct<0||pct>100||!Number.isInteger(pct*10)||typeof lids!=='boolean')return null
  // One complete bottle already includes its lid. Charge all sleeve stock to lot one.
  const goods=300*routes.stock.costCents/100, sleeves=d.qty*d.cents/100
  const old=lids?bottleTrial('lids',300).heldCost/100:0
  const sales=300*11*(100-d.cut)/100, spend=goods+sleeves+old+extra
  const m={sales,net:sales-spend,flows:[{day:0,n:-spend,kind:'out'},{day:days,n:sales,kind:'in'}]}
  const calc=n=>funding(m,cash,rate,n)
  return {goods,sleeves,old,sales,spend,net:m.net,base:calc(0),trial:calc(pct),min:minimumDeposit(m,cash)}
}