import {createJourney} from './journey.js?v=auto'
// Synthetic training figures only. Costs and purchases use whole USD.
// No settlement, award or release of liability is inferred by this model.
export const facts = {
  days:7, rolls:500, installed:80, retain:60, clean:300, public:200, local:140,
  extraRun:40, remakeDays:30, costs:[8000,6000,3000,1000],
  materialOffer:8000, cash:8000, credit:10000, support:15000,
  target:1000000, booked:700000, pipeline:150000,
  cancelled:40000, reduced:20000, delayed:40000, market:50000
}
const f=facts
export const windows={
  60:{recovered:25000, fresh:10000},
  75:{recovered:40000, fresh:30000},
  90:{recovered:40000, fresh:50000}
}

export const acts=[
  {id:'site',art:'inspection',choices:['stop','wait','finish'],defaults:{}},
  {id:'rooms',art:'rooms',choices:['lobby','rooms','remake'],defaults:{signed:false},
    inputs:{signed:[true,false]},resetOn:{choice:['signed']}},
  {id:'cost',art:'support',choices:['front','partial','defer'],defaults:{records:false,help:'video'},
    inputs:{records:[true,false],help:['video','site']}},
  {id:'offer',art:'terms',choices:['cash','credit','support'],defaults:{payable:10000,increment:0,usable:15000},
    inputs:{payable:[0,6000,10000],increment:[0,5000,15000],usable:[0,6000,15000]}},
  {id:'year',art:'opening',choices:['lower','exclude','extend'],defaults:{proof:'direct',days:60,newSales:false},
    inputs:{proof:['none','direct','all'],days:[60,75,90],newSales:[true,false]},
    resetOn:{days:['newSales'],choice:['newSales']}}
]

export const {fresh,canEnter,revise}=createJourney(acts)

export function stock(site,rooms){
  // The extra work uses suspect rolls already in the original 500.
  const hung=f.installed+(site.choice==='finish'?f.extraRun:0)
  const remove=hung-f.retain
  const quarantine=f.rolls-hung-f.clean
  const need=f.rolls-f.retain
  const publicNeed=f.public-f.retain
  const publicOriginal=rooms.choice==='rooms'?0:publicNeed
  const guestOriginal=f.clean-publicOriginal
  const released=rooms.choice==='lobby' && rooms.signed===true ? f.local : 0
  const short=need-f.clean-released
  return {hung,remove,quarantine,need,publicOriginal,guestOriginal,released,short,
    lobbyGap:publicNeed-publicOriginal, guestGap:f.rolls-f.public-guestOriginal-released,
    overrun:f.remakeDays-f.days}
}

export function funding(cost){
  const total=f.costs.reduce((sum,n)=>sum+n,0)
  const advance=cost.choice==='front'?total:cost.choice==='partial'?f.costs[0]:0
  return {total,advance,unfunded:total-advance,claim:total-f.materialOffer}
}
export function compensation(offer){
  const {payable,increment,usable}=offer
  if(![0,6000,10000].includes(payable)||![0,5000,15000].includes(increment)||![0,6000,15000].includes(usable))throw Error('Invalid scenario')
  const applied=Math.min(payable,f.credit)
  const marketing=Math.min(f.support,increment,usable)
  const direct=offer.choice==='cash'?f.cash:offer.choice==='credit'?applied:0
  return {applied,unused:f.credit-applied,marketing,direct,
    gap:funding({}).claim-direct, marketingOnly:offer.choice==='support'?marketing:0}
}

export function annual(year){
  const {choice,days,proof,newSales}=year
  if(!['none','direct','all'].includes(proof)||!Object.hasOwn(windows,days)||typeof newSales!=='boolean')throw Error('Invalid terms')
  const extension=choice==='extend'
  const original=f.booked+f.pipeline
  const direct=proof==='none'?0:f.cancelled+f.reduced
  const deferred=proof==='all'?f.delayed:0
  const recovered=extension?windows[days].recovered:0
  const fresh=extension&&newSales?windows[days].fresh:0
  const eligible=direct+Math.max(0,deferred-recovered)
  // Lower the denominator OR grant a performance allowance, never both.
  const target=choice==='lower'?f.target-eligible:f.target
  const allowance=choice==='exclude'||extension?eligible:0
  const purchases=original+recovered+fresh
  const assessed=purchases+allowance
  return {original,direct,deferred,eligible,recovered,fresh,target,allowance,purchases,assessed,
    gap:Math.max(0,target-assessed),rate:assessed/target,days:extension?Number(days):0}
}

export function review(a){
  const [site,rooms,cost,offer,year]=a
  const inventory=stock(site,rooms)
  const funds=funding(cost)
  return {inventory,funds,terms:compensation(offer),performance:annual(year),
    evidence:site.choice==='stop' && cost.records===true,
    recoveryPlan:inventory.short===0 && funds.unfunded===0}
}
