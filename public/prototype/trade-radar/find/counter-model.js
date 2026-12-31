import {effectiveDeadline} from './decision-model.js?v=auto'
import {buyer,factory,project} from './counter-wire.js?v=auto'
import {ledger,readFunding} from '../../before-sailing/order-funding.js?v=auto'
import {readNumber} from './match-model.js?v=auto'

export const tag=i=>String.fromCharCode(67+i)
export const maxVersions=24
export function baseRow(p,f){
 const c=p.terms
 return {moq:c.moq,unit:c.unit,make:c.make,credit:f.credit,setup:0,spec:0,days:c.days,deposit:Math.round(f.deposit*100),collection:f.collection}
}
export function propose(base,picked){
 if(picked.code==='credit')return {...base,credit:picked.credit}
 if(picked.code==='advance')return {...base,deposit:Math.round(picked.deposit*100)}
 return {...base,unit:picked.unit,moq:picked.moq}
}
export function combine(a,b){return {...project('factory',a),...project('buyer',b)}}
export function evaluate(p,f,row){
 const fac=project('factory',row),customer=project('buyer',row)
 if(!fac||!customer||!readFunding(f,p.terms.price))return null
 const {moq,unit,setup,make,days,deposit,credit,collection}=row
 const {qty}=p.ticket
 const terms={...p.terms,moq,unit,extra:p.terms.extra+setup,make,days}
 const funding={...f,deposit:deposit/100,credit,collection}
 const l=ledger({...p,terms},funding)
 return {spend:l.spend,bank:l.bank,tied:Math.max(0,moq-qty)*unit,slack:effectiveDeadline(p.industry?.decision,days)-make-terms.transit,
   net:l.sales-l.spend-l.interest,interest:l.interest,arrival:make+terms.transit,
   proof:row.spec?'changed':p.ticket.proof,terms,funding}
}
export function redlines(m,g){
 const blocked=[]
 if(!m)return ['invalid']
 for(const k of ['bank','net','slack','tied']){
   if(!String(g[k]??'').trim())continue
   const n=readNumber(g[k],k!=='slack',true)
   if(n===null)return ['invalid']
   if(k==='net'||k==='slack'?m[k]<n:m[k]>n)blocked.push(k)
 }
 if(m.proof==='fail'||m.proof==='changed'||(g.quality&&m.proof!=='pass'))blocked.push('proof')
 if(m.slack<0&&!blocked.includes('slack'))blocked.push('slack')
 return blocked
}
export function bookFor(p,f){
 return {rows:[{terms:baseRow(p,f),type:'base'}],left:0,right:0}
}
const same=(a,b,keys)=>keys.every(k=>a[k]===b[k])
// Validate the lineage, not just the range of a number in an imported draft.
export function restoreBook(s){
 if(!s||!Array.isArray(s.rows)||!s.rows.length||s.rows.length>maxVersions)return null
 const rows=[]
 const ok=n=>Number.isInteger(n)&&n>=0&&n<rows.length
 for(const row of s.rows){
   if(!project('factory',row?.terms)||!project('buyer',row.terms))return null
   const terms=combine(row.terms,row.terms)
   if(!rows.length){
     if(row.type!=='base'||terms.setup||terms.spec)return null
     rows.push({terms,type:'base'});continue
   }
   const {parent,side,type,partner,move,source}=row
   if(!ok(parent))return null
   if(type==='revision'){
     const version=moved(rows[parent],parent,row.action,row.value)
     if(!version||!same(terms,version.terms,[...buyer,...factory]))return null
     rows.push(version);continue
   }
   if(type==='both'){
     if(!ok(partner)||!same(rows[parent].terms,terms,factory)||!same(rows[partner].terms,terms,buyer))return null
     rows.push({terms,type,parent,partner});continue
   }
   if(!['buyer','factory'].includes(side)||!['ask','reply'].includes(type)||
      !same(rows[parent].terms,terms,side==='buyer'?factory:buyer))return null
   if(type==='reply'&&(rows[parent].type!=='ask'||rows[parent].side!==side||
      !['promise','check','trade','unclear'].includes(move)||!['guided','external'].includes(source)))return null
   rows.push({terms,type,side,parent,...(type==='reply'?{move,source}:{})})
 }
 if(!ok(s.left)||!ok(s.right))return null
 return {rows,left:s.left,right:s.right}
}
export function matchesRoot(s,p,f){return s&&same(s.rows[0].terms,baseRow(p,f),[...buyer,...factory])}
export function delta(a,b){
 return {spend:a.spend-b.spend,bank:a.bank-b.bank,tied:a.tied-b.tied,slack:b.slack-a.slack,net:b.net-a.net}
}
export function moved(parent,from,action,value){
 const terms={...parent.terms}
 if(!Number.isFinite(value)||value<0||!Number.isInteger(value))return null
 if(action==='credit'&&value<=365)terms.credit=value
 else if(action==='deposit'&&value<=10000)terms.deposit=value
 else if(!(action==='cut'&&value<=10000))return null
 return {type:'revision',parent:from,action,value,terms}
}
