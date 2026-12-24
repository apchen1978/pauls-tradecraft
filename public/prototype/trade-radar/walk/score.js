// The six corners. Plain rules, written in advance. A corner nobody has asked about has no score: it is drawn empty
// and never counted as good. No AI and no forecast of an order.
export const DIMS=[
  {id:'fit',name:['產品合不合','Product fit'],five:['規格和文件都對得上','Spec and documents match'],one:['要的不是同一種東西','They want something else'],ask:['請對方說清楚：要看哪一份文件？','Ask which document they need to see.']},
  {id:'volume',name:['量對不對','Order size'],five:['客戶要的量，你剛好做得到','They want what you can make'],one:['差太多，沒有辦法湊','Too far apart to bridge'],ask:['問第一次想做多少。','Ask how much they want at first.']},
  {id:'power',name:['能不能決定','Who decides'],five:['知道誰拍板，也見得到','You know who decides and can reach them'],one:['找錯人','The wrong person'],ask:['問「除了您，還有誰會看樣品？」','Ask “Besides you, who else will look at the sample?”']},
  {id:'pay',name:['付錢穩不穩','Payment'],five:['先付款，或信用查過','Paid first, or credit checked'],one:['沒查就讓客戶晚付','Late payment, unchecked'],ask:['先談第一單怎麼付。','Settle how the first order is paid.']},
  {id:'reorder',name:['會不會再買','Reorders'],five:['有清楚的理由長期配合','A clear reason to stay'],one:['只買一次','One order only'],ask:['問之前最頭痛的事。','Ask what gave them trouble before.']},
  {id:'reach',name:['找得到人嗎','Reachable'],five:['約好日期，也都有回','Dates kept, replies come'],one:['寫了沒有人回','No replies'],ask:['先寫第一封，只問一題。','Write once, with one question.']}]

// Contact actively only when the things that cannot be fixed later are known and good.
export function verdict(score){
  const v=id=>score[id]?.v??null,open=DIMS.filter(d=>v(d.id)===null).map(d=>d.id),low=['fit','volume','pay'].filter(id=>v(id)!==null&&v(id)<=1)
  const have=DIMS.map(d=>v(d.id)).filter(x=>x!==null),mean=have.length?have.reduce((a,b)=>a+b,0)/have.length:0
  if(low.length) return {kind:'hold',low,open,mean}
  if(open.length<=1&&v('fit')>=4&&v('volume')>=3&&v('power')>=3&&mean>=3.5) return {kind:'go',low,open,mean}
  return {kind:'ask',low,open,weak:DIMS.filter(d=>v(d.id)!==null&&v(d.id)<=2).map(d=>d.id),mean}
}
// Replays the choices from the start, so going back and choosing again never leaves old answers behind.
export function play(steps,picks,start={}){
  const s={pieces:200,report:true,...start,score:{},debts:[],causes:[],done:[]}
  for(const [i,step] of steps.entries()){
    const p=step.picks(s).find(x=>x.id===picks[i]);if(!p) break
    const he=step.he?.(s)??null
    Object.assign(s,p.set);Object.assign(s.score,p.score);if(p.debt) s.debts.push(...[].concat(p.debt));if(p.cause) s.causes.push([i,p.cause])
    s.done.push({step,p,he})
  }
  return s
}
export function ending(s){
  // An open account hurts you, not him: it lowers the score but he does not complain about it.
  const broken=s.debts.filter(d=>d!=='pay').length,v=verdict(s.score)
  if(broken>=2||(broken&&!s.report)||(s.score.volume?.v??5)<=1) return 'stop'
  return broken||s.causes.length||v.kind!=='go'?'wait':'up'
}
