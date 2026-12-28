// The case file: one object that every stop reads and writes. Money and dates are worked out here, never by AI.
// An input keeps where it came from: found (a source is listed), assumed (nobody confirmed it) or yours.
import { judge, rank } from '../trade-radar/own-rules.js?v=1'

export const SCHEMA='trade-case/1'
export const STOPS=['find','contact','sample','deal','make','ship']
const num=x=>typeof x==='number'&&Number.isFinite(x)
export const val=(c,k)=>c.inputs[k]?.v

// Factories charge less per unit on larger orders. A price the visitor typed in stays as typed.
export function goodsPrice(c,qty=val(c,'qty')){
  const i=c.inputs.goods
  if(!i.tiers||i.basis==='yours') return i.v
  return (i.tiers.filter(([from])=>qty>=from).at(-1)??i.tiers[0])[1]
}

export function check(c){
  const errors=[]
  if(c?.schema!==SCHEMA) return ['schema']
  for(const k of ['product','market','inputs','companies','routes','open','sources']) if(!c[k]) errors.push(k)
  if(errors.length) return errors
  const ids=new Set(c.sources.map(s=>s.id))
  for(const [k,i] of Object.entries(c.inputs)){
    if(!num(i.v)||i.v<0) errors.push('inputs.'+k)
    if(i.tiers&&!(Array.isArray(i.tiers)&&i.tiers.length&&i.tiers.every((t,k)=>Array.isArray(t)&&t.every(num)&&t[1]>=0&&(!k||t[0]>i.tiers[k-1][0])))) errors.push('tiers.'+k)
    if(!['found','assumed','yours'].includes(i.basis)) errors.push('basis.'+k)
    if(i.basis==='found'&&!ids.has(i.src)) errors.push('source.'+k)
  }
  // A company without a source does not get in.
  for(const x of c.companies) if(!x.facts?.length||x.facts.some(f=>!ids.has(f.src))) errors.push('company.'+x.name)
  for(const s of c.sources) if(!/^https:\/\//.test(s.url)) errors.push('url.'+s.id)
  if(!c.companies.length) errors.push('companies')
  if(!c.routes.some(r=>r.id===c.choices?.route)) errors.push('route')
  return errors
}

// Same tier: the company with the fewest answers missing comes first, then the easier one to reach.
const tiers=['ENGAGE','VERIFY','HOLD','EXCLUDE']
export const ranked=c=>rank(c.companies).map(r=>({...r,x:c.companies[r.at]})).sort((a,b)=>tiers.indexOf(a.tier)-tiers.indexOf(b.tier)||a.why.length-b.why.length)
export const picked=c=>c.companies.find(x=>x.name===c.choices.company)??null
export const blocking=x=>x?judge(x).why:[]
export const route=c=>c.routes.find(r=>r.id===c.choices.route)

// What one lot leaves. The price includes sea freight to the port; duty and Japanese tax are the buyer's.
export function money(c,change={}){
  const g=k=>change[k]??val(c,k),r=change.route?c.routes.find(x=>x.id===change.route):route(c)
  const qty=g('qty'),goods=change.goods??goodsPrice(c,qty),cbm=qty*g('cbmPerUnit'),billed=Math.max(1,cbm)
  const lines=[['goods',qty*goods],['packing',qty*(g('packing')+(r.perUnit??0))],['setup',change.repeat?0:r.setup],['freight',billed*g('freightPerCbm')],['papers',g('papers')],['test',g('test')]]
  const cost=lines.reduce((s,l)=>s+l[1],0),sales=qty*g('price')
  const perUnit=g('price')-goods-g('packing')-(r.perUnit??0)
  return {qty,sales,lines,cost,left:sales-cost,cbm,billed,share:sales?(sales-cost)/sales:0,perUnit}
}
export function breakEven(c){
  if(money(c,{qty:200000}).perUnit<=0) return null
  for(let q=1;q<=200000;q=q<2000?q+1:q+50) if(money(c,{qty:q}).left>=0) return q
  return null
}
// The most the buyer could pay per unit and still sell at this shelf price.
export function ceiling(c,shelf=val(c,'shelf')){
  const net=shelf/(1+val(c,'tax')/100)*(1-val(c,'shopShare')/100)*(1-val(c,'importerShare')/100)
  return net/(1+val(c,'duty')/100)/val(c,'fx')
}
export function days(c){
  const r=route(c)
  const legs=[['mould',r.mouldDays],['sample',r.sampleDays],['approve',val(c,'approveDays')],['make',r.makeDays],['sea',val(c,'seaDays')]].filter(l=>l[1]>0)
  return {legs,total:legs.reduce((s,l)=>s+l[1],0)}
}
// Compare routes on the same current order without changing its selected route.
export const compareRoutes=c=>c.routes.map(r=>({
  id:r.id,
  left:money(c,{route:r.id}).left,
  total:days({...c,choices:{...c.choices,route:r.id}}).total
}))
// Runtime-only checks belong to the selected buyer and route, never to an imported case file.
const extraItems = new WeakMap()
export function setExtraItems(c,items) {
  extraItems.set(c,items)
}
export const caseItems=c=>[...c.open,...(extraItems.get(c) || [])]
export const openItems=c=>caseItems(c).filter(o=>o.blocked || !c.choices.closed.includes(o.id))

// Below what the factory will make in one order.
export const short=c=>c.product.moq>0&&val(c,'qty')<c.product.moq

// An approval belongs to one buyer, sample method and production route.
function scope(c){
  const {company,sample,route:id}=c.choices
  if(!picked(c)||!sample||!c.sample.ways.some(w=>w.id===sample)||!route(c)) return null
  return {caseId:c.id,company,sample,route:id}
}
export function approved(c){
  const now=scope(c),saved=c.choices.approval
  return c.choices.approved===true && !!now && !!saved && Object.keys(now).every(k=>saved[k]===now[k])
}
export function setApproval(c,on){
  const proof=on?scope(c):null
  c.choices.approved=!!proof
  c.choices.approval=proof
  c.choices.recheck=!!on&&!proof
}
export function reconcile(c){
  if(c.choices.approved&&!approved(c)){
    setApproval(c,false)
    c.choices.recheck=true
  }
}

// The single next thing to do, in the order a deal really moves.
export function next(c){
  const x=picked(c),m=money(c),open=openItems(c)
  if(!x) return {stop:'find',key:'pick'}
  const why=blocking(x)
  if(judge(x).tier==='HOLD'||judge(x).tier==='EXCLUDE') return {stop:'find',key:'other',x}
  if(why.length) return {stop:'find',key:'ask',x,why}
  if(!c.choices.contact) return {stop:'contact',key:'contact',x}
  if(!c.choices.sample) return {stop:'sample',key:'sample',x}
  if(short(c)) return {stop:'deal',key:'moq',m}
  if(m.left<0) return {stop:'deal',key:'loss',m}
  const before=open.filter(o=>o.stop!=='ship')
  if(before.length) return {stop:before[0].stop,key:'open',o:before[0],n:before.length}
  if(!approved(c)) return {stop:'make',key:'approve'}
  if(open.length) return {stop:'ship',key:'open',o:open[0],n:open.length}
  return {stop:'ship',key:'done'}
}
