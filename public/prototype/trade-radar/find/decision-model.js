import {numbers,usd} from './industry-model.js?v=auto'

export function lanyards(t){
 return {mode:'cost',product:t('展會識別證掛繩','Conference lanyards'),market:t('英國','United Kingdom'),spec:t('雙面印刷 · 第 30 天展會開幕','Double-sided print · event opens on day 30'),
 values:{qty:2000,cap:1.4,days:30,a:0.72,b:0.82,ma:1000,mb:1000,ea:150,eb:200,da:24,db:21,ta:10,tb:7},
 risks:[
  {risk:t('錯過開幕日','Missing opening day'),assumption:t('省下的貨款足以買回五天。','The price gap can buy back five days.'),counter:t('快遞時效可能只到機場，未含清關和進場排隊。','Airport service may exclude clearance and venue queues.'),evidence:t('場館收貨時段、承運商到場報價與簽樣日。','Venue slot, door-to-venue quote and proof approval date.'),alternative:t('當地採購空白掛繩，改在會場附近印刷。向原廠索取整案承包價，另核印廠色樣及進場責任。','Ask for a full quote using local blank stock and a printer near the venue. Check proof approval and site access.'),question:'Can you confirm a delivery slot at the venue before day 30?',procurement:t('加急能送到場館嗎？','Does express include the venue?'),finance:t('等價時，哪家留下更多緩衝？','At equal spend, which leaves more time?'),quality:t('到場後還來得及複驗嗎？','Is there time to reinspect?')},
  {risk:t('雙面印刷色差','Print colour mismatch'),assumption:t('螢幕稿足以放行。','A screen proof is enough.'),counter:t('織帶底色影響成色。','The webbing can change the colour.'),evidence:t('雙面實樣與指定簽核人。','Physical proof and named approver.'),question:'Who will sign off the printed sample on both sides?',procurement:t('哪天能拿到實樣？','When can we see the proof?'),finance:t('重印的費用怎麼分？','Who pays for reprints?'),quality:t('同批織帶的正反面都核過嗎？','Were both sides checked on the same lot?')}
 ]}
}
export function boardDefaults(event){
 return {hard:true,buffer:'0',proof:false,choice:'',rush:event?'200':'',save:event?'5':'',unit:'',fee:'',days:'',lane:'A',reason:''}
}
const integer=(s,min=0)=>/^\d{1,6}$/.test(String(s))&&Number(s)>=min
const cash=s=>/^\d{1,7}(\.\d{1,2})?$/.test(String(s))
export function evaluateBoard(mode,inputs,g){
 const base=numbers(mode,inputs)
 if(!base||!integer(g.buffer)||+g.buffer>365||+g.buffer>base.d.days)return null
 const limit=base.d.days-Number(g.buffer)
 const cheap=base.delta>0?'B':'A'
 const alt=g.lane==='B'?'B':'A',k=alt.toLowerCase()
 const routes={}
 function build(id,lane,v){
   const r=numbers(mode,v)
   if(!r)return
   const row=r[lane],slack=limit-row.arrival
   routes[id]={...row,id,lane,inputs:v,slack,eligible:!(g.hard&&slack<0)&&!g.proof}
 }
 build('A','A',inputs);build('B','B',inputs)
 if(cash(g.rush)&&integer(g.save,1)&&+g.save<=base.d['t'+k]){
   build('C',alt,{...inputs,['e'+k]:(base.d['e'+k]+Math.round(Number(g.rush)*100))/100,['t'+k]:base.d['t'+k]-Number(g.save)})
 }
 if(cash(g.unit)&&cash(g.fee)&&integer(g.days)){
   build('D',alt,{...inputs,[k]:g.unit,['e'+k]:g.fee,['d'+k]:g.days})
 }
 const listed=Object.values(routes)
 const sorted=listed.filter(o=>o.eligible).sort((a,b)=>a.total-b.total||b.slack-a.slack)
 const best=sorted[0],picked=routes[g.choice||best?.id]
 const other=alt==='A'?'B':'A'
 return {base,cheap,alt,other,limit,listed,best,picked,routes,budget:base[other].total-base[alt].total,required:Math.max(0,-routes[alt].slack)}
}
export function timeRule(r,g,t){
 const n=r.required
 return (n?t('至少縮短 '+n+' 天。','Save at least '+n+' days. '):t('目前已留足設定天數。','Requested buffer met. '))+
 (r.budget>=0?t('加急另付 '+usd(r.budget)+' 時與 '+r.other+' 同價。','An extra '+usd(r.budget)+' ties '+r.other+'.'):t('原案已比 '+r.other+' 多付 '+usd(-r.budget)+'。','Already '+usd(-r.budget)+' above '+r.other+'.'))
}
export function metadata(r,g){
 const p=r.picked
 if(!p?.eligible)return null
 return {choice:p.id,lane:p.lane,hard:g.hard,buffer:+g.buffer,original:[r.base.A.total,r.base.B.total],arrival:[r.base.A.arrival,r.base.B.arrival],deadline:r.base.d.days,reason:g.reason||'auto'}
}
export function readBoard(v){
 const pair=(a,n)=>Array.isArray(a)&&a.length===2&&a.every(k=>Number.isSafeInteger(k)&&k>=0&&k<=n)
 if(!v||!['A','B','C','D'].includes(v.choice)||!['A','B'].includes(v.lane)||('AB'.includes(v.choice)&&v.choice!==v.lane)||typeof v.hard!=='boolean'||!Number.isInteger(v.buffer)||v.buffer<0||v.buffer>365||!integer(v.deadline,1)||!pair(v.original,1e15)||!pair(v.arrival,1999998)||!['auto','time','cost','quality','backup'].includes(v.reason))return null
 return {choice:v.choice,lane:v.lane,hard:v.hard,buffer:v.buffer,original:v.original,arrival:v.arrival,deadline:Number(v.deadline),reason:v.reason}
}
export function reasons(t){
 return {auto:t('可行性與成本','Feasibility & cost'),time:t('保留交期緩衝','Delivery buffer'),cost:t('控制總成本','Total spend'),quality:t('保留複驗時間','Reinspection'),backup:t('備援供應','Supply continuity')}
}
export function effectiveDeadline(board,negotiated){
 return board?.hard?Math.min(negotiated,board.deadline-board.buffer):negotiated
}
export function deadlineBreach(board,days){
 return !!board?.hard&&days+board.buffer>board.deadline
}
export function decisionNote(board,days,t){
 if(!board)return ''
 const short=days+board.buffer-board.deadline
 const cheapest=board.original[0]<=board.original[1]?0:1
 const late=board.arrival[cheapest]+board.buffer-board.deadline
 const cause=board.hard&&late>0?t('原'+('AB'[cheapest])+'晚'+late+'天 · ','Original '+('AB'[cheapest])+' late '+late+'d · '):''
 return cause+t('會議選案 ','Room ')+board.choice+({C:t(' 加急',' Express'),D:t(' 重報',' Requote')}[board.choice]||'')+' · '+reasons(t)[board.reason]+t('。原限 D',' · Due D')+board.deadline+
 t('，預留 ',' less ')+board.buffer+t(' 天，現案 D','d · Now D')+days+
 (short>0?(board.hard?t('，超限暫緩',' · Hold'):t('，需重談',' · Revisit')):t('，到貨待核',' · ETA unverified'))
}