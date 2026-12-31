import {trace} from './industry-model.js?v=auto'
import {cleanReview} from '../../before-sailing/final-model.js?v=auto'
import {restoreBook} from './counter-model.js?v=auto'
import {readTicket,amounts,parse,fields} from './triangle-model.js?v=auto'
import {reviewRows} from '../factory.js?v=auto'

const fail=()=>{throw Error('Invalid deal file')}
const str=(v,n)=>{
 if(typeof v!=='string'||v.length>n||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v))fail()
 return v
}
const ordinal=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max?v:fail()
const bool=v=>typeof v==='boolean'?v:fail()
function terms(row,names){
 const result={}
 for(const k of names){
   const v=row[k]
   if(v===undefined)continue
   if(typeof v!=='number'&&typeof v!=='string')fail()
   const s=str(String(v),15)
   if(s&&!/^\d{0,10}(?:\.\d{0,4})?$/.test(s))fail()
   result[k]=s
 }
 return result
}
function party(row,list){
 if(row.party===undefined||row.party==='')return {}
 if(typeof row.party!=='string'||!/^\d{1,4}$/.test(row.party)||!list[row.party])fail()
 return {party:row.party}
}
function table(d,leads,external){
 if(!d||!Array.isArray(d.bids)||d.bids.length!==2)fail()
 const order={...terms(d.order,['price','days','qty']),...party(d.order,leads.buy),spec:str(d.order.spec??'',320)}
 const bids=d.bids.map(b=>({...terms(b,['moq','unit','extra','make','transit']),...party(b,leads.sell),offer:str(b.offer??'',160),
   basis:b.basis===true,proof:['pass','fail'].includes(b.proof)&&!(external&&b.proof==='pass')?b.proof:'unknown'}))
 if(bids[0].party&&bids[0].party===bids[1].party)fail()
 return {order,bids}
}
function checkedBook(value){
 const book=restoreBook(value)
 if(!book)fail()
 if(value.review)book.review=cleanReview(value.review,book.rows.length)||fail()
 return book
}
function plan(d,current,external){
 if(!d)return null
 const ticket=readTicket(d.ticket),c=amounts(d.terms)
 if(!ticket||!c)fail()
 const bid=current.bids[ticket.lane==='A'?0:1],order=current.order
 if(!bid.basis||ticket.qty!==parse('qty',order.qty)||fields.some(k=>ticket.base[k]!==parse(k,(k==='price'||k==='days'?order:bid)[k])))fail()
 if(external)ticket.proof=ticket.proof==='fail'||bid.proof==='fail'?'fail':'unknown'
 let finance=null
 if(d.finance){
   const {v,stage,demo,edited,challenge,last}=d.finance
   finance={book:d.finance.book?(checkedBook(d.finance.book)):null,last:last&&['deposit','credit','cut'].includes(last.key)?{key:last.key,from:str(last.from,15),fx:bool(last.fx)}:null,challenge:challenge&&['advance','credit','lot','premium'].includes(challenge.code)?{code:challenge.code,price:str(challenge.price,14)}:null,v:terms(v,['cash','quote','deposit','supplier','credit','collection','apr','base','rate','cut','floating','target']),
     stage:[4,5,6].includes(stage)?stage:fail(),demo:bool(demo),edited:bool(edited)}
 }
 return {ticket,terms:c,finance}
}
// Whitelist both directions. Never persist the model key, report, correspondence or approval.
export function checkedDraft(d,external=true){
 if(d?.version!==1||!Number.isSafeInteger(d.time)||d.time<1||d.time>Date.now()+60000)fail()
 const form={product:str(d.form.product,80),market:str(d.form.market,40),special:str(d.form.special,120),origin:str(d.form.origin,40)}
 const raw=d.raw.map(s=>str(s,12000))
 if(raw.length!==2)fail()
 const out={version:1,time:d.time,form,raw,choice:ordinal(d.choice,2),angle:ordinal(d.angle,3),maker:bool(d.maker)}
 const m=d.match
 if(m){
   const leads={buy:reviewRows(raw[0]).rows,sell:reviewRows(raw[1]).rows}
   const real=table(m.real,leads,external),demo=table(m.demo,{buy:[],sell:[]},external),trial=bool(m.trial)
   const quick={}
   for(const k of ['A','B']){
     const q=m.quick?.[k]
     if(q)quick[k]={book:checkedBook(q.book),inputs:terms(q.inputs,['quote','cash','deposit','apr'])}
   }
   out.match={real,demo,trial,...(m.industry&&m.idx===3?{industry:trace(m.industry,demo)||fail()}:{}),idx:ordinal(m.idx,3),plan:plan(m.plan,trial?demo:real,external),quick}
 }
 return out
}
export function encodeDraft(d){
 const json=JSON.stringify(checkedDraft(d,false))
 if(/(?:sk-[\w-]{12,}|AIza[\w-]{20,}|-----BEGIN .*PRIVATE KEY|Bearer\s+[\w.-]{16,})/i.test(json))fail()
 return json
}
export function decodeDraft(raw,external=true){
 const d=JSON.parse(str(raw,150000))
 return checkedDraft(JSON.parse(encodeDraft(d)),external)
}