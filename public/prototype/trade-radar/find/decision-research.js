import {readRisks,amounts,modes} from './industry-model.js?v=auto'
import {boardDefaults} from './decision-model.js?v=auto'
const fields=['risk','assumption','counter','evidence','question','procurement','finance','quality','url','date','alternative']
const labels=['風險','假設','反證','證據','下一問','採購','財務','品管','網址','日期','替代方案']
const name=k=>fields.includes(k)?k:fields[labels.indexOf(k)]
const pair=/^([^:：]+)[:：]\s*(.*)$/
export function unpack(raw,ref,t){
 if(!raw.trim()||raw.length>15000)throw Error(t('請貼入 1–5 條結果。','Paste 1–5 results.'))
 const lines=raw.replace(/\*\*/g,'').trim().split(/\r?\n/).map(v=>v.trim()).filter(Boolean)
 let data
 const start=raw.indexOf('{')
 if(start!==-1){
   try{data=JSON.parse(raw.slice(start,raw.lastIndexOf('}')+1))}catch{throw Error(t('格式不完整，請複製下方補正指令。','Incomplete JSON. Copy the repair prompt below.'))}
 }else{
   const header=lines.find(x=>x.includes('|')&&/risk|風險/i.test(x))
   const id=lines.find(x=>/^ref\s*[:：]/i.test(x))?.match(pair)?.[2]?.trim()
   const risks=[]
   if(header){
     const split=x=>x.replace(/^\||\|$/g,'').split('|').map(v=>v.trim())
     const cols=split(header).map(x=>name(x.toLowerCase()))
     for(const line of lines.slice(lines.indexOf(header)+1)){
       if(!line.includes('|')||/^[-:| ]+$/.test(line))continue
       const cells=split(line)
       if(cells.length!==cols.length)throw Error(t('表格欄數不一致，請保留空白欄。','Table column counts differ. Keep empty cells.'))
       risks.push(Object.fromEntries(cols.map((k,j)=>[k,cells[j]])))
     }
   }else{
     for(const line of lines){
       const m=line.match(pair)
       if(!m)continue
       const key=name(m[1].trim().toLowerCase())
       if(key==='risk')risks.push({})
       if(key&&risks.length)risks.at(-1)[key]=m[2].trim()
     }
   }
   data={ref:id,risks}
 }
 if(data?.ref!==ref)throw Error(t('產品識別碼不符或遺漏。請用本次指令重新研究。','Reference missing or stale. Run the current brief again.'))
 if(!Array.isArray(data.risks)||!data.risks.length||data.risks.length>5)throw Error(t('每次請提供 1–5 條。','Supply 1–5 rows.'))
 const good=[],bad=[]
 data.risks.forEach((r,i)=>{
   const at=t('第 '+(i+1)+' 條 · ','Row '+(i+1)+' · ')
   const missing=fields.slice(0,10).flatMap((k,j)=>typeof r?.[k]!=='string'||!r[k].trim()||r[k].length>220&&j<8?[t(labels[j],k)]:[])
   if(missing.length)return bad.push(at+missing.join(' / '))
   try{
     const [row]=readRisks(JSON.stringify({ref,risks:[r]}),ref)
     if(good.some(o=>o.risk===row.risk))return bad.push(at+t('風險重複','Repeated risk'))
     good.push(row)
   }catch{bad.push(at+t('請核對 HTTPS 網址、查閱日、字元和長度。','Check source URL, date, length and characters.'))}
 })
 return {good,bad}
}

const key='traderadar.insider.session.1'
const text=(x,n)=>typeof x==='string'&&x.length<=n&&!/[<>\u0000-\u001f]/.test(x)
const pick=(o,keys)=>Object.fromEntries(keys.map(k=>[k,String(o?.[k]??'')]).filter(([,x])=>/^[0-9.]{0,12}$/.test(x)))
export function remember(s,index,scope,zh){
 const {product,market,spec,origin='',chosen,stage,mode,board:g}=s
 const risks=s.risks.map(r=>Object.fromEntries(fields.map(k=>[k,r[k]??(['url','date'].includes(k)?'UNKNOWN':'')]).filter(([,v])=>v!=='')))
 const raw=JSON.stringify({scope,zh,index,ref:s.ref,product,market,spec,origin,chosen,stage,mode,values:pick(s.values,amounts),risks,imported:s.imported,board:{...pick(g,['buffer','save','rush','unit','fee','days']),hard:g.hard,proof:g.proof,choice:g.choice,lane:g.lane,reason:g.reason},block:s.block})
 if(raw.length>24000||/sk-[\w-]{12,}|AIza[\w-]{20,}|Bearer\s+\S+|PRIVATE KEY/i.test(raw))throw Error()
 sessionStorage.setItem(key,raw)
}
export function recoverResearch(scope,zh,desks){
 try{
  const v=JSON.parse(sessionStorage.getItem(key))
  if(!v||v.scope!==scope||v.zh!==zh||!Number.isInteger(v.index)||!desks[v.index]||![0,1,2].includes(v.stage)||!modes.includes(v.mode))return
  const s=desks[v.index]
  if(!text(v.product,80)||!text(v.market,40)||!text(v.spec,120)||!text(v.origin,40)||!Array.isArray(v.risks))return
  if(v.index!==3&&(s.product!==v.product||s.market!==v.market))return
  const risks=v.risks.map(r=>readRisks(JSON.stringify({risks:[r],ref:'local'}),'local')[0])
  if(risks.length>6)return
  const g=v.board
  const board={...boardDefaults(false),...pick(g,['buffer','save','rush','unit','fee','days']),hard:g.hard!==false,proof:!!g.proof,choice:['A','B','C','D'].includes(g.choice)?g.choice:'',lane:g.lane==='B'?'B':'A',reason:['time','quality','cost','backup'].includes(g.reason)?g.reason:''}
  if(typeof v.ref==='string'&&/^[0-9a-f-]{12}$/.test(v.ref))s.ref=v.ref
  Object.assign(s,{product:v.product,market:v.market,spec:v.spec,origin:v.origin,chosen:Number.isInteger(v.chosen)&&risks[v.chosen]?v.chosen:0,stage:v.stage,mode:v.mode,values:pick(v.values,amounts),risks,board,block:!!v.block,imported:v.imported===true,aligned:false})
  return v.index
 }catch{return}
}
export function clearResearch(){try{sessionStorage.removeItem(key)}catch{}}
