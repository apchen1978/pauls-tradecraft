import {funding} from './treasury.js?v=auto'

export function number(raw,max,places=2,min=0){
  const text=String(raw??'').trim()
  if(!/^\d{1,10}(?:\.\d{1,4})?$/.test(text)||(text.split('.')[1]?.length||0)>places)return null
  const n=Number(text)
  return n>=min&&n<=max?n:null
}
export function readFunding(v,cap){
  const input={
    quote:number(v.quote,cap/100,2,.01),cash:number(v.cash,10000000),
    deposit:number(v.deposit,100),supplier:number(v.supplier,100),
    credit:number(v.credit,365,0),collection:number(v.collection,365,0),apr:number(v.apr,100)
  }
  return Object.values(input).includes(null)?null:input
}
// USD cents. Day zero advance arrives before payments. Other receipts follow payments.
export function ledger({ticket,terms:b},v,discount=0){
  const sales=Math.round(v.quote*100)*ticket.qty
  const goods=Math.max(ticket.qty,b.moq)*b.unit
  const advance=Math.round(sales*v.deposit/100),upfront=Math.round(goods*v.supplier/100)
  const payable=goods-upfront,open=sales-advance,cut=Math.round(open*discount/100)
  const due=b.make+v.credit,collect=b.make+b.transit+v.collection
  const flows=[
    {day:0,id:'advance',n:advance,kind:'in'},
    {day:0,id:'upfront',n:-upfront,kind:'out'},
    {day:b.make,id:'extra',n:-b.extra,kind:'out'},
    {day:due,id:'payable',n:-payable,kind:'out'},
    {day:collect,id:'collect',n:open-cut,kind:'in'}
  ].sort((a,b)=>a.day-b.day)
  const spend=goods+b.extra
  const r=funding({flows,sales,net:sales-cut-spend},Math.round(v.cash*100),v.apr)
  return {sales,spend,advance,open,cut,payable,due,collect,flows,peak:r.peak,bank:r.bank,
    days:r.days,interest:Math.round(r.interest),residual:Math.max(0,spend+cut-sales)}
}
export function minimum(packet,v){
  let lo=0,hi=10000
  if(ledger(packet,{...v,deposit:100}).bank>0)return null
  while(lo<hi){
    const mid=Math.floor((lo+hi)/2)
    if(ledger(packet,{...v,deposit:mid/100}).bank)lo=mid+1
    else hi=mid
  }
  return lo/100
}