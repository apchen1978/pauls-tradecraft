// Identical in Radar and Well Said. Whitelist one table; only explicitly disclosed numbers travel.
export const factory=['moq','unit','setup','make','credit','spec']
export const buyer=['deposit','days','collection']
export const fields64={moq:['起訂量','Minimum lot'],unit:['工廠單價 USD','Unit USD'],setup:['新增費用 USD','Added fee USD'],make:['備貨天數','Production days'],credit:['出貨後付款天數','Days to pay'],spec:['規格變更','Spec change'],deposit:['買方預付 %','Advance %'],days:['到貨期限（天）','Delivery days'],collection:['到貨後收款天數','Days to collect']}
const range={moq:[1,999999],unit:[1,999999999],setup:[0,999999999],make:[0,999999],credit:[0,365],spec:[0,1],deposit:[0,10000],days:[1,999999],collection:[0,365]}
const frac=k=>['unit','setup','deposit'].includes(k)
export function readTerm(k,v){
 const s=String(v??'').trim()
 if(!(frac(k)?/^\d{1,7}(?:\.\d{1,2})?$/:/^\d{1,6}$/).test(s))return null
 const n=frac(k)?Math.round(+s*100):+s
 return valid(k,n)?n:null
}
function valid(k,v){return Number.isSafeInteger(v)&&v>=range[k][0]&&v<=range[k][1]}
export const printTerm=(k,n)=>frac(k)?(n/100).toFixed(2):String(n)
export function project(side,values,hidden=false){
 if(!['factory','buyer'].includes(side))return null
 const copy={}
 for(const k of side==='factory'?factory:buyer){
   if(hidden&&k==='unit')continue
   if(!valid(k,values?.[k]))return null
   copy[k]=values[k]
 }
 return copy
}
export function checkOffer(d){
 if(!d||!['custom','hotel','bath','tea'].includes(d.kind)||typeof d.hidden!=='boolean'||!valid('moq',d.qty))return null
 const ask=project(d.side,d.ask,d.hidden)
 if(!ask)return null
 return {side:d.side,kind:d.kind,hidden:d.hidden,qty:d.qty,ask}
}
export function checkReply(d,side){
 const terms=project(side,d?.terms)
 if(!terms||!['promise','check','trade','unclear'].includes(d.move)||!['guided','external'].includes(d.source))return null
 return {terms,move:d.move,source:d.source}
}