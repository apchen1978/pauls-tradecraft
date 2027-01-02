// The sums and the rules. No AI here: the same settings always give the same answer.
import {TODAY} from './files.js?v=auto'
import {more,FOUND} from './more.js?v=auto'

export const defaults={rise:12,weight:65,rate:7,target:'amount',cash:false}
// Yearly sales in US dollars, gross margin, and the days a payment really takes.
export const customers=[
  {id:'A',name:'禾川連鎖茶飲',rev:2400000,gm:.09,terms:45,late:0},
  {id:'B',name:'Norrvik Kaffe',rev:860000,gm:.22,terms:60,late:0},
  {id:'C',name:'Solenne Foods',rev:1100000,gm:.16,terms:120,late:23},
  {id:'D',name:'小樹手作冰',rev:38000,gm:.07,terms:30,late:0},
  {id:'E',name:'Harbour & Pine Supply',rev:1500000,gm:.15,terms:90,late:0},
  ...more
]
// Intelligence that can move a customer. fact is its place in the AI's answer, link its place among the links.
export const signals=[
  {id:'clause',kind:'clause',who:'A',fact:0,label:'合約重議條款',deadline:'2027-03-24'},
  {id:'base',kind:'base',who:'A',fact:2,label:'佔淡季產能 25%'},
  {id:'complaint',kind:'complaint',who:'B',fact:4,label:'客訴未結'},
  {id:'locked',kind:'locked',who:'B',fact:6,label:'被模具綁住'},
  {id:'launch',kind:'launch',who:'C',fact:9,label:'正在談高毛利新品'},
  {id:'link',kind:'link',who:'D',link:0,label:'可能成為禾川的採購窗口'},
  {id:'offer',kind:'offer',who:'E',fact:13,label:'主動提預付換凍漲'},
  ...FOUND.map((f,i)=>({id:f.who+'-'+f.kind,kind:f.kind,who:f.who,found:i,label:f.claim,until:f.until}))
]
export const active=(c,rejected=[])=>signals.filter(s=>s.who===c.id&&!rejected.includes(s.id))
export const buckets=[
  ['now','立即談','期限或數字不等人'],
  ['cond','帶條件談','漲價搭配其他條件'],
  ['swap','換條件','先不硬漲，換別的回來'],
  ['hold','暫不動','先處理別的事，訂好重談日'],
  ['check','先查證','缺一個會改變決定的答案']
]
// A rumour about another customer is settled within 48 hours.
export const verifyBy=new Date(Date.parse(TODAY)+48*36e5).toISOString().slice(0,10)
export const daysLeft=end=>Math.round((Date.parse(end)-Date.parse(TODAY))/864e5)

// Paul's order. The first rule that applies places the customer; the rest stay visible.
export const rules=[
  {id:'legal',name:'合約與法律',push:(c,on)=>on('fixed')?'wait':'raise',bucket:(c,on)=>on('fixed')?'hold':'now',test:(c,on)=>on('fixed')||on('clause')&&daysLeft('2027-03-24')>=0,why:(c,on)=>on('fixed')?`合約鎖價到 ${on('fixed').until}，先準備續約條款`:`重議期限剩 ${daysLeft('2027-03-24')} 天，逾期鎖價到年底`},
  {id:'link',name:'跨客戶關聯／先查證',push:'wait',bucket:'check',test:(c,on)=>on('link'),why:(c,on)=>on('link').found===undefined?'可能影響禾川這張大單，48 小時內確認真偽':'可能牽涉另一家客戶，48 小時內確認真偽'},
  {id:'complaint',name:'未結客訴',push:'wait',bucket:'hold',test:(c,on)=>on('complaint'),why:()=>'此時開口，等於逼對方轉單'},
  {id:'base',name:'產能基石',push:'wait',bucket:'swap',test:(c,on)=>on('base'),why:()=>'淡季靠它養線，不硬漲'},
  {id:'launch',name:'新品策略',push:'wait',bucket:'swap',test:(c,on)=>on('launch'),why:()=>'凍漲可以當成換取獨供的籌碼'},
  {id:'credit',name:'信用與帳期',push:'raise',bucket:'cond',test:(c,on)=>c.terms+c.late>=90||on('credit'),why:(c,on)=>on('credit')?'有信用惡化的跡象，先保護貨款':`實際 ${c.terms+c.late} 天才收到錢`},
  {id:'scale',name:'毛利與規模',push:'raise',bucket:'now',test:(c,on)=>c.gm<.1&&c.rev<100000||on('locked'),why:c=>c.rev<100000?'低毛利、小額，優先調整':'換廠成本高，優先談'}
]
export function place(c,rejected=[]) {
  const mine=active(c,rejected), on=kind=>mine.find(s=>s.kind===kind), get=(v)=>typeof v==='function'?v(c,on):v
  const fired=rules.filter(r=>r.test(c,on)).map(r=>({id:r.id,name:r.name,push:get(r.push),bucket:get(r.bucket),why:r.why(c,on)}))
  const bucket=fired[0]?.bucket??'cond'
  const pushes=new Set(fired.map(r=>r.push))
  if(on('offer'))pushes.add('wait')
  // quiet: nobody left any news, so the rules may decide it together with others like it.
  // outside: there is news, and none of the seven rules covers it.
  return {bucket,fired,conflict:pushes.size>1,outside:!!on('other'),quiet:!mine.length&&pushes.size<2}
}

export const costUp=s=>s.rise/100*s.weight/100
export function squeeze(c,s) {
  const up=costUp(s), eroded=(1-c.gm)*up
  return {
    up,before:c.rev*c.gm,after:c.rev*(c.gm-eroded),afterGm:c.gm-eroded,lost:c.rev*eroded,
    // To keep the dollars, pass on the extra cost. To keep the percentage, prices must follow the whole cost.
    need:c.rev*(s.target==='percent'?up:eroded),ask:s.target==='percent'?up:eroded,
    exposure:c.rev*(c.terms+c.late)/365
  }
}
export const blank=c=>({price:0,days:c.terms,freeze:0,lighter:0,risk:false})
export function plan(c,s,t) {
  const q=squeeze(c,s), real=c.terms+c.late
  const price=c.rev*t.price/100*(12-t.freeze)/12
  // Days are bought back only if the terms change; habitual lateness goes with the old terms.
  const term=t.days<c.terms?c.rev*s.rate/100*(real-t.days)/365:0
  const lighter=c.rev*(1-c.gm)*s.weight/100*(1+s.rise/100)*t.lighter/100
  const total=price+term+lighter, left=c.gm-(1-c.gm)*q.up
  const alone=term>0&&!t.price&&!t.lighter
  const shield=t.risk||s.cash
  return {
    ...q,price,term,lighter,total,cover:total/q.need,gap:Math.max(0,q.need-total),
    newAfter:q.after+total,
    // How much volume may leave before raising the price does worse than leaving it alone.
    canLose:t.price?(left>0?1-left/(left+t.price/100):1):0,
    warning:alone&&total<q.need&&!shield?'term':alone&&shield?'shield':t.lighter?'lighter':null
  }
}
// Why a decided customer is still short. Only the months of a freeze given for capacity or a new product count as a strategic cost.
export function shortfall(c,s,t,rejected) {
  const p=plan(c,s,t)
  if(!p.need||p.cover>=.99)return {strategic:0,complaint:0,contract:0,open:0}
  const ids=place(c,rejected).fired.map(r=>r.id), frozen=Math.min(p.gap,c.rev*t.price/100*t.freeze/12)
  const contract=active(c,rejected).some(s=>s.kind==='fixed')?frozen:0
  const strategic=!contract&&(ids.includes('base')||ids.includes('launch'))?frozen:0
  const complaint=!contract&&!strategic&&ids.includes('complaint')?frozen:0
  return {strategic,complaint,contract,open:p.gap-strategic-complaint-contract}
}
// A starting point, worked out from the same rules. The director changes it from here.
export function suggest(c,s,rejected=[]) {
  const p=place(c,rejected), on=id=>active(c,rejected).find(x=>x.kind===id), has=id=>p.fired.some(f=>f.id===id)
  const risk=!!on('credit'), fixed=on('fixed')
  const days=on('offer')||risk?0:has('credit')&&!fixed?(c.terms>=120?90:c.terms>60?60:c.terms):c.terms
  const freeze=fixed?Math.min(6,Math.ceil(daysLeft(fixed.until)/30.5)):has('base')||has('launch')?3:has('complaint')?2:0
  const t={...blank(c),days,freeze,risk}, need=plan(c,s,t)
  const price=Math.min(15,Math.round((freeze?need.need:Math.max(0,need.need-need.term))/c.rev*1000)/10)
  const date=p.bucket==='check'?verifyBy:fixed?fixed.until:has('complaint')?'2027-05-15':freeze||!price?'2027-06-15':''
  return {terms:{...t,price},date}
}
// A choice that leaves the rules, rests on news they do not cover, or trades days for a freeze without cause, needs a written reason.
export function needsReason(c,s,t,bucket,rejected) {
  const p=place(c,rejected)
  return p.outside||bucket!==p.bucket||plan(c,s,t).warning==='term'
}
export const needsDate=(t,bucket)=>bucket==='hold'||bucket==='check'||t.freeze>0||!t.price
