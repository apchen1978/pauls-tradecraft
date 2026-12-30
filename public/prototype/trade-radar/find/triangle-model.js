// Shared by the two sites. Integer cents, the same lot and arrival basis as Deal Match.
const money=['price','unit','extra']
export const fields=['price','days','unit','moq','extra','make','transit']
export function parse(k,value){
 const s=String(value??'').trim(),cash=money.includes(k)
 if(!(cash?/^\d{1,7}(?:\.\d{1,2})?$/:/^\d{1,6}$/).test(s))return null
 const [a,b='']=s.split('.'),n=cash?Number(a)*100+Number(b.padEnd(2,'0')):Number(a)
 return n||['extra','make','transit'].includes(k)?n:null
}
export function decimal(k,v){return money.includes(k)?(v/100).toFixed(2):String(v)}
export function amounts(raw){
 const out={}
 for(const k of fields){
   const n=raw?.[k]
   if(!Number.isSafeInteger(n)||parse(k,decimal(k,n))!==n)return null
   out[k]=n
 }
 return out
}
export function readTicket(x){
 const base=amounts(x?.base)
 if(!base||!Number.isInteger(x.qty)||x.qty<=0||x.qty>999999||!['A','B'].includes(x.lane)||
    !['hotel','tea','bath','custom'].includes(x.kind)||!['pass','fail','unknown'].includes(x.proof)||
    ![x.label,x.spec,x.offer].every(v=>typeof v==='string'&&v.trim()&&v.length<=160&&!/[<>\u0000-\u001f]/.test(v)))return null
 return {base,qty:x.qty,lane:x.lane,kind:x.kind,proof:x.proof,label:x.label,spec:x.spec,offer:x.offer}
}
export function calc(qty,b){
 const excess=Math.max(b.moq-qty,0),arrival=b.make+b.transit
 return {arrival,slack:b.days-arrival,tied:excess*b.unit,balance:b.price*qty-(qty+excess)*b.unit-b.extra}
}
export const usd=n=>(n<0?'−':'')+'$'+(Math.abs(n)/100).toLocaleString('en-US',{maximumFractionDigits:2})
export const fieldNames={price:['買方單價上限','Buyer cap'],days:['到貨期限（天）','Deadline (days)'],unit:['工廠單價','Factory price'],moq:['起訂量','Minimum lot'],extra:['整批另付','Lot extras'],make:['備貨天數','Production days'],transit:['運輸天數','Transit days']}
export function risks(ticket,b,t){
 const m=calc(ticket.qty,b),r=[]
 if(ticket.proof!=='pass')r.push(ticket.proof==='fail'?t('規格不符，先重選或改規格','Spec mismatch. Revisit the offer.'):t('仍缺同款規格證據','Matching evidence still needed'))
 if(m.slack<=0)r.push(m.slack<0?t('晚 '+(-m.slack)+' 天',-m.slack+' days late'):t('沒有驗貨緩衝','No inspection buffer'))
 if(m.tied)r.push(t('餘貨占款 ','Excess stock ')+usd(m.tied))
 if(m.balance<=0)r.push(t('差額未轉正','No positive balance'))
 return r.length?r.join(' · '):t('向雙方取得書面條件，再送主管核准。','Get both offers in writing for review.')
}