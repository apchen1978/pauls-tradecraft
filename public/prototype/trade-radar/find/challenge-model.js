import {readFunding,ledger,minimum,number} from '../../before-sailing/order-funding.js?v=auto'

// Compare one change at a time on exactly the same payment calendar.
export function alternatives(packet,raw,price){
 const {ticket:{qty},terms}=packet
 const input=readFunding(raw,terms.price)
 if(!input)return null
 const unit=number(price,9999999.99,2,0.01)
 function run(code,b=terms,f=input){
   const p={ticket:{qty},terms:b}
   const l=ledger(p,f)
   return {code,spend:l.spend,bank:l.bank,min:minimum(p,f),interest:l.interest,deposit:f.deposit,
     unit:b.unit,moq:b.moq,credit:f.credit,tied:Math.max(0,b.moq-qty)*b.unit,
     contribution:l.sales-l.spend-l.interest}
 }
 const base=run('base'),rows=[]
 if(base.min!==null&&base.min>input.deposit)rows.push(run('advance',terms,{...input,deposit:base.min}))
 if(terms.moq>qty){
   rows.push(run('lot',{...terms,moq:qty}))
   if(unit!==null)rows.push(run('premium',{...terms,moq:qty,unit:Math.round(unit*100)}))
 }
 const delay=terms.transit+input.collection+1
 if(delay<=365&&delay>input.credit&&input.supplier<100)rows.push(run('credit',terms,{...input,credit:delay}))
 return {base,rows,input,qty,breakEven:terms.moq>qty?Math.floor(terms.moq*terms.unit/qty):null}
}