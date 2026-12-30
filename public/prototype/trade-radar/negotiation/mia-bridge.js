import {checkedRoom,worksheetTerms} from './deal-ticket.js?v=auto'
import {validScenario} from './terms.js?v=auto'
import {validTerms} from './model.js?v=auto'

const textField=(s,required=true)=>typeof s==='string'&&s.length<=360&&(!required||!!s.trim())

// Only this subset of one rule may leave Radar. Legacy AU rows have no caseId.
export function briefForMia(row){
  if(!row||(row.caseId===undefined?!validTerms(row.cut,row.share):!validScenario(row)))return null
  const {when,check,hold,question,cut,share}=row
  if(![when,check,hold].every(s=>textField(s))||!textField(question,false))return null
  const room=checkedRoom(row.caseId??'au',row.room)
  if(row.room!==undefined&&(!room||Object.entries(worksheetTerms(room.id,room[room.primary])).some(([k,v])=>row[k]!==v)))return null
  return {when,check,hold,question,...(room?{room}:{}),...(row.caseId?{caseId:row.caseId,mode:row.mode,value:row.value}:{cut,share})}
}

export function reviewForMia(data){
  if(data?.type!=='mia:review'||data.v!==1||!textField(data.hold)||!textField(data.question,false))return null
  return {hold:data.hold.trim(),question:data.question.trim()}
}

export function startMia(row,language,onState){
  const brief=briefForMia(row)
  if(!brief){onState('invalid');return}
  const origin=location.origin==='http://127.0.0.1:49741'?'http://127.0.0.1:49742':'https://apchen1978.github.io'
  const url=origin+(origin.startsWith('https:')?'/well-said':'')+'/codex/mia.html?lang='+(language==='en'?'en':'zh')
  const target=url+(brief.caseId?'&buyer='+brief.caseId:'')
  let popup,port,deadline,monitor,done=false
  const stop=()=>{
    if(done)return
    done=true
    window.removeEventListener('message',ready)
    window.removeEventListener('pagehide',cancel)
    clearTimeout(deadline)
    clearInterval(monitor)
    port?.close()
  }
  const cancel=()=>{
    if(done)return
    port?.postMessage({type:'mia:cancel',v:1})
    stop()
    onState('cancel')
  }
  const finish=(state,data)=>{
    if(done)return
    stop()
    onState(state,data)
  }
  function ready(e){
    if(done||port||!popup||e.origin!==origin||e.source!==popup||e.data?.type!=='mia:ready'||e.data.v!==1)return
    window.removeEventListener('message',ready)
    clearTimeout(deadline)
    if(brief.room&&e.data.deal!==1){finish('invalid');return}
    try{
      const channel=new MessageChannel()
      port=channel.port1
      port.onmessage=({data})=>{
        if(done)return
        if(data?.type==='mia:cancel'&&data.v===1){finish('cancel');return}
        const review=reviewForMia(data)
        if(!review)return
        port.postMessage({type:'mia:received',v:1})
        finish('review',review)
      }
      popup.postMessage({type:'mia:start',v:1,brief},origin,[channel.port2])
      onState('connected')
    }catch{finish('timeout')}
  }
  try{
    // The popup needs an opener for this single handshake. The page uses no-referrer.
    popup=window.open(target,'_blank')
    if(!popup){finish('blocked');return}
    window.addEventListener('message',ready)
    window.addEventListener('pagehide',cancel)
    deadline=setTimeout(()=>finish('timeout'),18000)
    monitor=setInterval(()=>{if(popup.closed)finish('cancel')},1200)
    onState('waiting')
    return cancel
  }catch{finish('blocked')}
}
