import {readBoard,decisionNote} from './decision-model.js?v=auto'
import {parse} from './triangle-model.js?v=auto'

export const modes=['pack','assembly','batch','cost']
export const amounts=['qty','cap','days','a','b','ma','mb','ea','eb','da','db','ta','tb','x','y','z']
export function numbers(mode,v){
 if(!modes.includes(mode))return null
 const d={}
 for(const k of amounts){
   if(['x','y','z'].includes(k)&&!(mode==='pack'&&k!=='z'||mode==='assembly'||mode==='batch'&&k==='x')){d[k]=1;continue}
   const money=['cap','a','b','ea','eb','z'].includes(k)
   if(!['string','number'].includes(typeof v?.[k]))return null
   const text=String(v[k]??'').trim()
   if(!text||!(money?/^\d{1,7}(\.\d{1,2})?$/:/^\d{1,6}$/).test(text))return null
   d[k]=parse(money?(k==='cap'?'price':'extra'):'make',text)
   if(!Number.isSafeInteger(d[k])||(!d[k]&&!['ea','eb','ta','tb','da','db','z'].includes(k)))return null
 }
 if(mode==='batch'&&(d.qty%d.x!==0||Math.max(d.ma,d.mb)*d.x>999999))return null
 if(mode==='batch'&&d.x>999)return null
 const lot=mode==='batch'?d.x:1
 const build=(k,n)=>{
   const moq=d['m'+k]*lot,units=Math.max(d.qty,moq)
   const outside=d['e'+k]+(mode==='assembly'&&k==='b'?d.z*d.qty:0)
   const base=units*d[k]
   return {moq,units,base,outside,total:base+outside,arrival:d['d'+k]+d['t'+k],
     volume:mode==='pack'?Math.ceil(units/d[n]):mode==='assembly'?units*d[n]:null}
 }
 const A=build('a','x'),B=build('b','y')
 if(Math.max(A.outside,B.outside)>999999999)return null
 return {A,B,d,threshold:B.base-A.base,saving:A.outside-B.outside,delta:A.total-B.total}
}
export const usd=n=>(n<0?'−':'')+'US$'+(Math.abs(n)/100).toLocaleString('en-US',{maximumFractionDigits:2})
export function resultText(r,t){
 const {threshold,saving,delta}=r
 const line=delta===0?t('兩案同額','Tie'):(delta>0?'B':'A')+t(' 少付 ',' costs ')+usd(Math.abs(delta))+t('',' less')
 if(!threshold)return line+' · '+t('貨款相同，差別在另費。','Goods cost the same. Compare extras.')
 const high=threshold>0?'B':'A',low=threshold>0?'A':'B'
 if((threshold>0?saving:-saving)<0)return line+' · '+t(high+' 貨款與另費都較高。先重談貨款。',high+' costs more in both goods and extras. Revisit unit cost.')
 return line+' · '+t(high+' 的貨款較高，另費要比 '+low+' 少超過 '+usd(Math.abs(threshold))+' 才反超。目前省下 ',high+' must save more than '+usd(Math.abs(threshold))+' in extras versus '+low+' to win. Current saving ')+usd(threshold>0?saving:-saving)
}
export function toTable(r,spec){
 const {d,A,B}=r
 return {order:{qty:d.qty,price:d.cap/100,days:d.days,spec},bids:[A,B].map((row,i)=>{
   const k=i?'b':'a'
   return {moq:row.moq,unit:d[k]/100,extra:row.outside/100,make:d['d'+k],transit:d['t'+k],basis:true,proof:'unknown',offer:spec}
 })}
}
const safe=v=>typeof v==='string'&&v.trim().length>0&&v.length<=220&&!/[<>\u0000-\u001f]/.test(v)
export function readRisks(raw,ref,days=new Date().toISOString().slice(0,10)){
 const fail=()=>{throw Error('format')}
 if(typeof raw!=='string'||raw.length>15000)fail()
 const data=JSON.parse(raw.trim().replace(/^```(?:json)?\s*|\s*```$/gi,''))
 if(data?.ref!==ref||!Array.isArray(data.risks)||data.risks.length<1||data.risks.length>5)fail()
 const seen=new Set()
 return data.risks.map(row=>{
   const out={}
   for(const k of ['risk','assumption','counter','evidence','question','procurement','finance','quality']){
     if(!safe(row?.[k]))fail()
     out[k]=row[k].trim()
   }
   if(safe(row.alternative))out.alternative=row.alternative.trim()
   if(seen.has(out.risk))fail()
   seen.add(out.risk)
   if(['UNKNOWN','待查'].includes(row.url)&&row.date===row.url)return out
   if(typeof row.url!=='string'||row.url.length>500||!/^https:\/\//i.test(row.url)||/[\s<>]/.test(row.url))fail()
   const u=new URL(row.url)
   if(u.username||u.password||!u.hostname.includes('.')||typeof row.date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(row.date)||row.date>days||new Date(row.date).toISOString().slice(0,10)!==row.date)fail()
   return {...out,url:u.href,date:row.date}
 })
}
// Persist the arithmetic basis only. Pasted research, keys and reviewer decisions are never restored.
export function trace(source,table){
 if(!source||!modes.includes(source.mode))return null
 const inputs={}
 for(const k of amounts){
  const value=source.inputs?.[k]??''
  if(!['number','string'].includes(typeof value)||!/^[0-9.]{0,12}$/.test(String(value)))return null
  inputs[k]=String(value)
 }
 const r=numbers(source.mode,inputs)
 if(!r)return null
 const decision=readBoard(source.decision)
 if(source.decision&&(!decision||decision.deadline!==r.d.days||decision.hard&&r[decision.lane].arrival+decision.buffer>decision.deadline))return null
 const check=toTable(r,table.order.spec)
 return ['qty','days','price'].every(k=>+table.order[k]===check.order[k])&&check.bids.every((row,i)=>['unit','moq','extra','make','transit'].every(k=>String(table.bids[i][k]??'')!==''&&+table.bids[i][k]===row[k]))?{inputs,mode:source.mode,...(decision?{decision}:{}),risk:safe(source.risk)?source.risk.slice(0,55):''}:null
}
export function summary(industry,x,spend,t,days){
 if(!industry)return ''
 const r=numbers(industry.mode,industry.inputs)
 if(!r)return ''
 const board=industry.decision
 if(board&&board.lane===x.lane){
  const [a,b]=board.original
  const diff=Math.min(a,b)-spend
  return decisionNote(board,days,t)+t(' · 原報價 ',' · Original ')+usd(a)+' / '+usd(b)+t(' · 較原最低支出 ',' · vs lowest ')+(diff>0?'−':diff===0?'':'+')+usd(Math.abs(diff))+t(' · 另費待核',' · Check fees')
 }
 const other=x.lane==='A'?'B':'A'
 const diff=r[other].total-spend
 return t('轉折','Turning point')+' · '+industry.risk+' · '+t('原 A／B ','Original A/B ')+usd(r.A.total)+' / '+usd(r.B.total)+' · '+
  (diff===0?t('現案與另一案同額','Now tied'):t('現案比原 '+other+(diff>0?' 少付 ':' 多付 '),'Now vs original '+other+' '+(diff>0?'−':'+'))+usd(Math.abs(diff)))+t('。規格與另費待核。','. Recheck spec and extras.')
}

// Solve a single editable condition on its actual grid (cents or whole units).
export function lever(mode,r,t){
 const {A,B,d}=r
 const key=mode==='assembly'?'z':mode==='batch'?'ma':r.delta>=0?'ea':'eb'
 const labels={z:t('B 每張安裝費','B assembly / unit'),ma:t('A 每款起訂量','A minimum / variant'),ea:t('A 整批另費','A extras'),eb:t('B 整批另費','B extras')}
 const fmt=key==='ma'?String:usd
 const limit=key==='ma'?Math.floor((B.total-1-d.ea)/(d.a*d.x)):
  key==='z'?Math.floor((A.total-1-B.base-d.eb)/d.qty):key==='ea'?B.total-1-A.base:A.total-1-B.base
 const min=key==='ma'?d.qty/d.x:0
 const max=key==='ma'?Math.floor(999999/d.x):key==='z'?Math.floor((999999999-d.eb)/d.qty):999999999
 const side=key==='eb'||key==='z'?'B':'A'
 if(limit<min||limit>=max)return null
 const value=d[key]<=limit?limit+1:limit
 return {key,side,label:labels[key],limit:fmt(limit),test:fmt(value),value:key==='ma'?value:value/100}
}