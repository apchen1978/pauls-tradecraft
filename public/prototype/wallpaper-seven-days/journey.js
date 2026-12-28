// Shared only within this template. Each case supplies its decision schema.
// Never carry a later decision across a change to its assumptions.
export function createJourney(acts){
  const fresh=()=>acts.map(a=>({...a.defaults,choice:null}))
  function canEnter(answers,index){
    return Number.isInteger(index) && index>=0 && index<=acts.length &&
      acts.slice(0,index).every((a,i)=>a.choices.includes(answers[i]?.choice))
  }
  function revise(answers,index,field,value){
    const act=acts[index]
    if(!act || !canEnter(answers,index))throw Error('Step unavailable')
    const allowed=field==='choice' ? act.choices : act.inputs?.[field]
    if(!allowed?.includes(value))throw Error('Invalid input')
    if(answers[index][field]===value)return answers
    const result=fresh()
    for(let i=0;i<index;i++)result[i]=answers[i]
    result[index]={...answers[index],[field]:value}
    for(const key of act.resetOn?.[field]??[])result[index][key]=act.defaults[key]
    return result
  }
  return {fresh,canEnter,revise}
}
