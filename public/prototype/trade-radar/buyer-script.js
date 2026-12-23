// Shared engine for scripted buyer conversations: the buyer opens, the visitor picks a reply twice, and the
// buyer closes. Pure logic, no DOM. A script supplies the lines; this only decides which one comes next.
// script: {opening, first, second, steady, promised, last, follow} (see buyer-dialogue.js for the shapes).
const DOUBT=new Set(['promise','vague','push','insist'])

export const repliesFor=(script,key,picks)=>picks.length===0?script.first[key]
  :picks.length===1?(picks[0]==='promise'?script.promised:script.steady):null

// Unknown picks are ignored, so a stale click can never break the conversation.
export function runScript(script,key,start,picks=[]){
  const valid=[]
  for(const p of picks){const set=repliesFor(script,key,valid);if(!set||!Object.hasOwn(set,p))break;valid.push(p)}
  const promised=valid[0]==='promise'
  const turns=[{who:'buyer',mood:start,text:script.opening[key]}]
  if(valid[0]){
    turns.push({who:'you',text:[script.first[key][valid[0]]]})
    turns.push({who:'buyer',mood:DOUBT.has(valid[0])?'skeptical':'open',text:script.second(key,valid[0])})
  }
  if(valid[1]){
    turns.push({who:'you',text:[(promised?script.promised:script.steady)[valid[1]]]})
    turns.push({who:'buyer',mood:DOUBT.has(valid[1])?'skeptical':'open',text:[script.last(key,promised&&valid[1]==='push'?'pushed':valid[1])]})
  }
  // A promise that was taken back is already corrected, so it is not listed again.
  const follow=valid.filter(p=>script.follow[p]&&!(p==='promise'&&valid[1]==='correct')).map(p=>script.follow[p])
  return {key,picks:valid,turns,mood:turns.at(-1).mood,options:repliesFor(script,key,valid),done:valid.length===2,follow}
}
