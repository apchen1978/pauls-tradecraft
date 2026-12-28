import {createJourney} from '../wallpaper-seven-days/journey.js?v=auto'
import {MOCK_PRODUCTS} from '../trade-radar/services/dataConnectors/mock-provider.js?v=auto'
import {evaluateTariffMargin} from '../trade-radar/engine/tariff-margin-engine.js?v=auto'
import {DEFAULT_OWNER_THRESHOLDS} from '../trade-radar/services/dataConnectors/interfaces.js?v=auto'

export const acts=[
  {choices:['all','extra','included']},
  {choices:['grant','protect','reopen'], defaults:{fx:29.5}, inputs:{fx:[32,30.5,29.5]}},
  {choices:['box','all','sku']},
  {choices:['reserve','partner','conditional']},
  {choices:['accept','counter','walk'],
   defaults:{deposit:10,lag:30,days:90,share:50,principal:10000,term:90,apr:6,
     credit:false,cover:false,pricing:false,promo:false,service:false},
   inputs:{deposit:[10,20,30],lag:[15,30,45],days:[30,60,90],share:[0,50,100],
     principal:[0,5000,10000,15000,20000],term:[30,60,90,120,135],apr:[4,6,8],
     credit:[true,false],cover:[true,false],pricing:[true,false],promo:[true,false],service:[true,false]}}
]
export const {fresh,revise,canEnter}=createJourney(acts)
const base=MOCK_PRODUCTS.find(item=>item.skuId==='socket-wrench-set')
const cents=n=>Math.round(n*100)/100
export const floor=DEFAULT_OWNER_THRESHOLDS.minContributionRatePct

// The buyer's reimbursement is a commercial offset, not a second customs charge.
export function quote(choice,fx=base.baselineFxRate){
  const baseOnly=base.baseDutyPct,extra=base.extraDutyPct
  const shares={all:50,extra:100*(baseOnly+extra/2)/(baseOnly+extra),included:100}
  if(!Object.hasOwn(shares,choice)||!acts[1].inputs.fx.includes(fx))throw Error('Invalid comparison')
  const input={...base,sellerDutySharePct:shares[choice],fxRateTwdPerUsd:fx}
  const v=evaluateTariffMargin(input,DEFAULT_OWNER_THRESHOLDS).active
  return {rate:v.adjustedContributionRatePct,contribution:v.orderContributionUsd,
    duty:v.sellerDutyUsd,refund:v.buyerDutyUsd,buffer:cents(v.orderContributionUsd-v.orderRevenueUsd*floor/100)}
}

export function comparison(choice){
  const saving={box:65,all:220,sku:0}[choice]
  return {saving:saving/100,gap:choice==='sku'?null:(200-saving)*base.moq/100}
}

// New proposal only. The cash example has no costed SKU or approved credit limit.
export function terms(x){
  for(const [key,allowed] of Object.entries(acts[4].inputs))if(!allowed.includes(x[key]))throw Error(key)
  const sales=1000*26,deposit=sales*x.deposit/100
  const required=['credit',...(x.days===90?['cover']:[]),'pricing','promo','service']
  return {sales,deposit,balance:sales-deposit,due:x.lag+x.days,launch:sales*0.02,
    fee:1000*1.50*x.share/100,interest:cents(x.principal*x.apr/100*x.term/365),
    missing:required.filter(key=>!x[key])}
}
