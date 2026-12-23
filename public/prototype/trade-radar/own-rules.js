// Rules for a list the visitor brings. Moved from the Overseas Lead Discovery demo and kept the same:
// no weights, no score, the worst answer wins, and an answer nobody could find is never read as a yes.
// Pure functions: nothing here searches, stores or sends.
export const UNKNOWN='UNKNOWN'
export const MAX=20
export const TIERS=['ENGAGE','VERIFY','HOLD','EXCLUDE']
export const OPTIONS={
  buyer:['YES','PARTIAL','NO',UNKNOWN],
  category:['STRONG','PARTIAL','WEAK',UNKNOWN],
  imports:['YES','NO',UNKNOWN],
  asia:['YES','NO',UNKNOWN],
  source:['YES',UNKNOWN],
  barrier:['LOW','MEDIUM','HIGH',UNKNOWN],
  supplierChange:['YES','NO',UNKNOWN],
  peopleChange:['YES','NO',UNKNOWN],
  need:['BUNDLE','UPDATE','BOTH',UNKNOWN]
}
// The five that set the order, then the ones that only help a person open the talk.
export const DECIDING=['buyer','category','imports','asia','source']
export const ANGLE=['supplierChange','peopleChange','need']

export function company(raw={}){
  const c={name:String(raw.name??'').trim().slice(0,80),sanctioned:raw.sanctioned===true}
  for(const [k,list] of Object.entries(OPTIONS)) c[k]=list.includes(raw[k])?raw[k]:UNKNOWN
  return c
}

// Which answers stop a company, by the tier they send it to.
export function judge(raw){
  const c=company(raw)
  const out=[],hold=[],verify=[]
  if(c.sanctioned) out.push('sanctioned')
  if(c.buyer==='NO') out.push('buyer')
  if(c.imports==='NO') out.push('imports')
  if(c.category==='WEAK') hold.push('category')
  if(c.asia==='NO') hold.push('asia')
  if(['PARTIAL',UNKNOWN].includes(c.buyer)) verify.push('buyer')
  if(['PARTIAL',UNKNOWN].includes(c.category)) verify.push('category')
  if(c.imports===UNKNOWN) verify.push('imports')
  if(c.asia===UNKNOWN) verify.push('asia')
  if(c.source!=='YES') verify.push('source')
  if(out.length) return {tier:'EXCLUDE',why:out}
  if(hold.length) return {tier:'HOLD',why:hold}
  if(verify.length) return {tier:'VERIFY',why:verify}
  return {tier:'ENGAGE',why:[]}
}

const door={LOW:0,MEDIUM:1,HIGH:2}
// Tier first, then how easy the company is to reach, then the order it was entered.
export function rank(list){
  return list.slice(0,MAX).map((c,at)=>({at,c:company(c),...judge(c)})).sort((a,b)=>
    TIERS.indexOf(a.tier)-TIERS.indexOf(b.tier)||(door[a.c.barrier]??3)-(door[b.c.barrier]??3)||a.at-b.at)
}

// Names typed or pasted one per line. Repeats and anything past the limit are left out and counted.
export function addNames(list,text){
  const seen=new Set(list.map(c=>c.name.toLowerCase())),next=[...list]
  let repeated=0,over=0
  for(const line of String(text).split(/\r?\n/)){
    const name=line.trim().slice(0,80)
    if(!name) continue
    if(seen.has(name.toLowerCase())){repeated++;continue}
    if(next.length>=MAX){over++;continue}
    seen.add(name.toLowerCase());next.push(company({name}))
  }
  return {list:next,added:next.length-list.length,repeated,over}
}

// Synthetic companies, so the first screen already holds an answer.
export const samples=zh=>[
  {name:zh?'範例經銷商 B':'Sample Distributor B',buyer:'YES',category:'STRONG',imports:'YES',barrier:'LOW',source:'YES'},
  {name:zh?'範例進口商 A':'Sample Importer A',buyer:'YES',category:'STRONG',imports:'YES',asia:'YES',barrier:'MEDIUM',source:'YES',supplierChange:'YES',need:'BUNDLE'},
  {name:zh?'範例工廠 C':'Sample Maker C',buyer:'NO',category:'STRONG',imports:'NO',asia:'NO',barrier:'HIGH',source:'YES'}
].map(company)
