import { quote } from '../own-model.js?v=auto'

// All amounts in USD cents. Only the additional replacement shipments differ.
// No incident probability is inferred from the quality sample.
const terms = {product:'Steel lunch boxes',market:'Canada',unit:'set',qty:'2000',price:'12',cut:'0'}
const original = quote({...terms,cost:'8.50'})
const alternate = quote({...terms,cost:'8.20'})
export const saving = alternate.now-original.now
export const shipping = Object.freeze({warehouse:400, direct:2800})
export const handling = 200

export function assess({route,extra,rebate,quality,capacity}, strict=false){
  if(!Object.hasOwn(shipping,route) || !Number.isInteger(extra) || extra<0 || extra>2000 ||
    !['none','verbal','signed'].includes(rebate) || typeof quality!=='boolean' || typeof capacity!=='boolean'){
    throw new Error('Incomplete scenario')
  }
  const freight=shipping[route]
  const offset=rebate==='signed'?Math.min(freight,2000):0
  const unit=freight+handling-offset
  const expense=extra*unit
  const revised=quote({...terms,cost:'8.20',traits:{warranty:true},service:(expense/100).toFixed(2)})
  const delta=revised.now-original.now
  const checks=[]
  if(!quality)checks.push('quality')
  if(delta<=0)checks.push('cost')
  if(strict && route==='direct' && !capacity)checks.push('capacity')
  return {freight,offset,unit,expense,delta,base:original.now,revised:revised.now,
    limit:Math.ceil(saving/unit),checks,review:checks.length===0}
}

export const opening=()=>({route:'warehouse',extra:24,rebate:'none',quality:false,capacity:false})
export const countercases=[
  {...opening(),quality:true,route:'direct',rebate:'signed'},
  {...opening(),quality:true,route:'direct',capacity:true,rebate:'verbal'},
  {...opening(),quality:true,route:'direct',capacity:true,rebate:'signed'},
  {...opening(),quality:false,route:'warehouse',extra:0},
  {...opening(),quality:true,route:'direct',capacity:true,extra:20}
]
